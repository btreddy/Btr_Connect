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
## 6. Feature 2: Google Sheets Integration

### Behaviour (F2)
- The RSVP form no longer saves to `localStorage`. It must send a POST request to the Google Apps Script URL.
- **CORS Workaround:** The `fetch` request must use `Content-Type: text/plain;charset=utf-8` to avoid the browser triggering a preflight `OPTIONS` request, which Google Apps Script blocks.
- **Loading State:** While fetching, `btn-submit-rsvp` must be disabled and show "Submitting...".
- **Success:** If the API returns `{"status":"success"}`, hide the form, show `rsvp-success`, and decrement the local capacity UI.
- **Error Handling:** If the API returns `{"status":"error"}` (e.g., duplicate email or sold out) OR if the network fails, show `rsvp-error` with the API's message (or a generic network error).

### Must never happen (F2)
1. Do not save RSVPs to `localStorage` anymore. The Google Sheet is the single source of truth.
2. Do not use `application/json` as the Content-Type header for the fetch request.

## 7. Feature 3: Dynamic Data Loading

### Behaviour (F3)
- On page load, the frontend must call a `GET` request to the Google Apps Script URL.
- Populate the `#speakers` section and `#schedule` section dynamically using this data.
- If the API call fails, fallback to the hardcoded `src/data.json` data so the site never breaks.
### Behaviour (F3 Fix)
- The API returns keys with PascalCase (e.g., `Name`, `Title`, `Bio`, `ImageURL` for speakers, and `Time`, `Title`, `Description` for agenda). The frontend must map these exact keys.
- If `ImageURL` is empty, render a default placeholder image or a styled empty `div` so the card doesn't collapse.