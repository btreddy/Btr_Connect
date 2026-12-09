import "./style.css";
import data from "./data.json";

interface Speaker {
  Name?: string;
  Title?: string;
  Bio?: string;
  ImageURL?: string;
  name?: string;
  title?: string;
  bio?: string;
  image?: string;
}

interface ScheduleItem {
  Time?: string;
  Title?: string;
  Description?: string;
  time?: string;
  title?: string;
  description?: string;
}

interface DynamicDataResponse {
  speakers?: Speaker[];
  agenda?: ScheduleItem[];
  schedule?: ScheduleItem[];
}

interface RsvpResponse {
  status?: string;
  message?: string;
}

const API_URL =
  "https://script.google.com/macros/s/AKfycbyAEe2sY3UdN7ivSQN8_3H2rzq8S21KWUGN8OCaG9euvHOY93IT5f0Wc0hodV683Bcl/exec";
const event = data.event;
const defaultSpeakers = data.speakers as Speaker[];
const defaultSchedule = data.schedule as ScheduleItem[];
let remainingCapacity = event.maxCapacity;

function createImagePlaceholder(speakerName: string): HTMLDivElement {
  const placeholder = document.createElement("div");
  placeholder.className = "speaker-card__img speaker-card__img--placeholder";
  placeholder.setAttribute("aria-hidden", "true");

  const avatar = document.createElement("div");
  avatar.className = "speaker-card__avatar";
  avatar.textContent = speakerName.trim().charAt(0).toUpperCase() || "?";

  placeholder.append(avatar);
  return placeholder;
}

function renderSchedule(items: ScheduleItem[]): void {
  const list = document.getElementById("schedule-list");
  if (!list) return;
  list.replaceChildren();
  for (const item of items) {
    const itemTime = (item.Time ?? item.time ?? "").trim();
    const itemTitle = (item.Title ?? item.title ?? "").trim();
    const itemDescription = (item.Description ?? item.description ?? "").trim();
    if (!itemTime && !itemTitle && !itemDescription) continue;

    const li = document.createElement("li");
    li.className = "timeline__item";
    li.dataset.testid = "schedule-item";

    const time = document.createElement("span");
    time.className = "timeline__time";
    time.textContent = itemTime;

    const titleBox = document.createElement("div");
    titleBox.className = "timeline__title";

    const titleText = document.createElement("span");
    titleText.textContent = itemTitle;
    titleBox.append(titleText);

    if (itemDescription) {
      const desc = document.createElement("p");
      desc.className = "timeline__desc";
      desc.textContent = itemDescription;
      titleBox.append(desc);
    }

    li.append(time, titleBox);
    list.appendChild(li);
  }
}

function renderSpeakers(items: Speaker[]): void {
  const grid = document.getElementById("speakers-grid");
  if (!grid) return;
  grid.replaceChildren();
  for (const item of items) {
    const speakerName = (item.Name ?? item.name ?? "").trim();
    const speakerTitle = (item.Title ?? item.title ?? "").trim();
    const speakerBio = (item.Bio ?? item.bio ?? "").trim();
    const speakerImage = (item.ImageURL ?? item.image ?? "").trim();
    if (!speakerName && !speakerTitle && !speakerBio) continue;

    const card = document.createElement("article");
    card.className = "speaker-card";
    card.dataset.testid = "speaker-card";

    if (speakerImage) {
      const img = document.createElement("img");
      img.className = "speaker-card__img";
      img.src = speakerImage;
      img.alt = speakerName;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.replaceWith(createImagePlaceholder(speakerName));
      });
      card.append(img);
    } else {
      card.append(createImagePlaceholder(speakerName));
    }

    const body = document.createElement("div");
    body.className = "speaker-card__body";

    const name = document.createElement("h3");
    name.className = "speaker-card__name";
    name.textContent = speakerName;

    const title = document.createElement("p");
    title.className = "speaker-card__title";
    title.textContent = speakerTitle;

    body.append(name, title);

    if (speakerBio) {
      const bio = document.createElement("p");
      bio.className = "speaker-card__bio";
      bio.textContent = speakerBio;
      body.append(bio);
    }

    card.append(body);
    grid.appendChild(card);
  }
}

async function loadDynamicData(): Promise<void> {
  try {
    const response = await fetch(API_URL, { method: "GET" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as DynamicDataResponse;
    const agendaItems = Array.isArray(payload.agenda) ? payload.agenda : payload.schedule;

    if (!Array.isArray(payload.speakers) || !Array.isArray(agendaItems)) {
      throw new Error("Invalid dynamic data payload");
    }

    renderSpeakers(payload.speakers);
    renderSchedule(agendaItems);
  } catch {
    renderSpeakers(defaultSpeakers);
    renderSchedule(defaultSchedule);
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
  const remaining = Math.max(0, remainingCapacity);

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

  const submitButton = form.querySelector<HTMLButtonElement>('[data-testid="btn-submit-rsvp"]');

  const reject = (message: string): void => {
    showError(message);
    if (success) success.hidden = true;
    form.hidden = false;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const nameInput = document.getElementById("rsvp-name") as HTMLInputElement | null;
    const emailInput = document.getElementById("rsvp-email") as HTMLInputElement | null;
    const tierInput = document.getElementById("rsvp-tier") as HTMLSelectElement | null;

    const name = (nameInput?.value ?? "").trim();
    const email = (emailInput?.value ?? "").trim().toLowerCase();
    const tier = tierInput?.value ?? "";

    if (name === "") {
      reject("Name is required");
      return;
    }
    if (!isValidEmail(email)) {
      reject("Invalid email");
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name, email, tier }),
      });

      const data = (await response.json()) as RsvpResponse;

      if (data.status === "success") {
        remainingCapacity = Math.max(0, remainingCapacity - 1);
        updateCapacity();

        form.hidden = true;
        if (successMessage) {
          successMessage.textContent = `Thanks, ${name}! Your ${tier} seat has been reserved. See you in Mumbai.`;
        }
        if (success) {
          success.hidden = false;
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } else {
        reject(data.message ?? "Unable to submit RSVP. Please try again.");
      }
    } catch {
      reject("Network error. Please try again.");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "RSVP Now";
      }
    }
  });
}

function init(): void {
  const eventName = document.querySelector<HTMLElement>('[data-testid="event-name"]');
  if (eventName) eventName.textContent = event.name;

  void loadDynamicData();
  startCountdown();
  updateCapacity();
  setupRsvpForm();
}

document.addEventListener("DOMContentLoaded", init);
