import "./style.css";
import data from "./data.json";

interface Speaker {
  name: string;
  title: string;
  image: string;
}

interface ScheduleItem {
  time: string;
  title: string;
}

interface Rsvp {
  name: string;
  email: string;
  tier: string;
  createdAt: string;
}

const STORAGE_KEY = "btr_connect_rsvps";
const event = data.event;
const speakers = data.speakers as Speaker[];
const schedule = data.schedule as ScheduleItem[];

function getRsvps(): Rsvp[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Rsvp[]) : [];
  } catch {
    return [];
  }
}

function saveRsvps(rsvps: Rsvp[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps));
}

function renderSchedule(): void {
  const list = document.getElementById("schedule-list");
  if (!list) return;
  list.replaceChildren();
  for (const item of schedule) {
    const li = document.createElement("li");
    li.className = "timeline__item";
    li.dataset.testid = "schedule-item";

    const time = document.createElement("span");
    time.className = "timeline__time";
    time.textContent = item.time;

    const title = document.createElement("span");
    title.className = "timeline__title";
    title.textContent = item.title;

    li.append(time, title);
    list.appendChild(li);
  }
}

function renderSpeakers(): void {
  const grid = document.getElementById("speakers-grid");
  if (!grid) return;
  grid.replaceChildren();
  for (const speaker of speakers) {
    const card = document.createElement("article");
    card.className = "speaker-card";
    card.dataset.testid = "speaker-card";

    const img = document.createElement("img");
    img.className = "speaker-card__img";
    img.src = speaker.image;
    img.alt = speaker.name;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      img.style.visibility = "hidden";
    });

    const body = document.createElement("div");
    body.className = "speaker-card__body";

    const name = document.createElement("h3");
    name.className = "speaker-card__name";
    name.textContent = speaker.name;

    const title = document.createElement("p");
    title.className = "speaker-card__title";
    title.textContent = speaker.title;

    body.append(name, title);
    card.append(img, body);
    grid.appendChild(card);
  }
}

function startCountdown(): void {
  const el = document.querySelector<HTMLElement>('[data-testid="countdown-timer"]');
  if (!el) return;
  const target = new Date(event.date).getTime();

  const pad = (n: number): string => String(n).padStart(2, "0");

  const tick = (): void => {
    const diff = target - Date.now();

    if (diff <= 0) {
      el.textContent = "The event has started!";
      return;
    }

    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1000);
    el.textContent = `${pad(days)}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  };

  tick();
  window.setInterval(tick, 1000);
}

function updateCapacity(): void {
  const max = event.maxCapacity;
  const taken = getRsvps().length;
  const remaining = Math.max(0, max - taken);

  const text = document.querySelector<HTMLElement>('[data-testid="ticket-capacity-text"]');
  if (text) {
    text.textContent = `${remaining} of ${max} spots remaining`;
  }

  const fill = document.getElementById("capacity-fill");
  if (fill) {
    const pct = max > 0 ? (remaining / max) * 100 : 0;
    fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }
}

function showError(message: string): void {
  const error = document.getElementById("rsvp-error") as HTMLElement | null;
  if (!error) return;
  error.textContent = message;
  error.hidden = false;
}

function clearError(): void {
  const error = document.getElementById("rsvp-error") as HTMLElement | null;
  if (!error) return;
  error.textContent = "";
  error.hidden = true;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setupRsvpForm(): void {
  const form = document.getElementById("rsvp-form") as HTMLFormElement | null;
  const success = document.getElementById("rsvp-success") as HTMLElement | null;
  const successMessage = document.getElementById("rsvp-success-message");
  if (!form) return;

  const reject = (message: string): void => {
    showError(message);
    if (success) success.hidden = true;
    form.hidden = false;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const nameInput = document.getElementById("rsvp-name") as HTMLInputElement | null;
    const emailInput = document.getElementById("rsvp-email") as HTMLInputElement | null;
    const tierInput = document.getElementById("rsvp-tier") as HTMLSelectElement | null;

    const name = (nameInput?.value ?? "").trim();
    const email = (emailInput?.value ?? "").trim().toLowerCase();
    const tier = tierInput?.value ?? "";

    if (name === "") {
      reject("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      reject("Please enter a valid email address.");
      return;
    }

    const rsvps = getRsvps();

    if (rsvps.some((r) => r.email.toLowerCase() === email)) {
      reject("This email has already been registered.");
      return;
    }

    if (rsvps.length >= event.maxCapacity) {
      reject("Sorry, the event is at full capacity.");
      return;
    }

    rsvps.push({ name, email, tier, createdAt: new Date().toISOString() });
    saveRsvps(rsvps);

    updateCapacity();

    form.hidden = true;
    if (successMessage) {
      successMessage.textContent = `Thanks, ${name}! Your ${tier} seat has been reserved. See you in Mumbai.`;
    }
    if (success) {
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

function init(): void {
  const eventName = document.querySelector<HTMLElement>('[data-testid="event-name"]');
  if (eventName) eventName.textContent = event.name;

  renderSchedule();
  renderSpeakers();
  startCountdown();
  updateCapacity();
  setupRsvpForm();
}

document.addEventListener("DOMContentLoaded", init);
