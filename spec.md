# BTR Connect — Spec

## 0. One line
A vibrant, responsive one-page event site for a corporate networking event in India, featuring a countdown, schedule, speakers, and an RSVP system.

## 1. Product rules
- **Aesthetic:** Vibrant Corporate. Deep Navy background (`#0f172a`), Saffron accents (`#f97316`), clean typography.
- **Responsiveness:** Mobile-first. Sticky navigation must work on all screens.
- **No Backend:** All RSVPs are stored in `localStorage`.
- **Single Page:** Smooth scrolling to sections.

## 2. Feature Map (F1)
- **Header & Sticky Nav:** Links to `#schedule`, `#speakers`, `#venue`, `#rsvp`.
- **Hero:** Event title, date, location, and live countdown timer.
- **Schedule:** Timeline of events.
- **Speakers:** Grid of speaker cards.
- **Venue:** Map placeholder and address.
- **Tickets/Capacity:** Visual progress bar of spots remaining.
- **RSVP Form:** Name, Email, Tier selection. Validates input. Saves to localStorage. Shows success state and updates capacity.

## 3. Data Model (`src/data.json`)
```json
{
  "event": {
    "name": "BTR Connect India",
    "date": "2026-11-15T10:00:00Z",
    "location": "The Grand Hyatt, Mumbai",
    "maxCapacity": 100,
    "tickets": ["General Admission", "VIP Business"]
  },
  "speakers": [
    { "name": "Ananya Sharma", "title": "CEO, TechGrowth", "image": "https://via.placeholder.com/150" }
  ],
  "schedule": [
    { "time": "10:00 AM", "title": "Opening Keynote" }
  ]
}