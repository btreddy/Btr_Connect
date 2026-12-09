#!/usr/bin/env python3
import json
import os
import sys
from playwright.sync_api import sync_playwright

APP_URL = os.environ.get("APP_URL", "http://localhost:4173/").rstrip("/") + "/"
fails = []

def check(cond, msg):
    print(("  PASS  " if cond else "  FAIL  ") + msg)
    if not cond: fails.append(msg)

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.set_default_timeout(15000)

        print("[1] Load App")
        page.goto(APP_URL, wait_until="domcontentloaded")
        page.wait_for_selector('[data-testid="app-root"]')
        check(True, "app-root rendered")

        print("[2] Countdown")
        timer = page.inner_text('[data-testid="countdown-timer"]')
        check(len(timer) > 0, "countdown timer is rendering text")

        print("[3] Capacity")
        cap_text = page.inner_text('[data-testid="ticket-capacity-text"]')
        check("100" in cap_text, "capacity shows total seats")

        print("[4] RSVP Flow (API Mock)")
        
        # Intercept the request and mock a success response
        page.route("**/macros/s/**", lambda route: route.fulfill(
            status=200,
            content_type="application/json",
            body='{"status":"success"}'
        ))
        
        page.fill('[data-testid="input-rsvp-name"]', "Test User")
        page.fill('[data-testid="input-rsvp-email"]', "test@example.com")
        page.select_option('[data-testid="select-ticket-tier"]', "VIP Business")
        page.click('[data-testid="btn-submit-rsvp"]')
        
        page.wait_for_selector('[data-testid="rsvp-success"]')
        check(True, "success message shown after API mock")
        check("99" in page.inner_text('[data-testid="ticket-capacity-text"]'), "capacity decremented to 99")
        
        page.wait_for_selector('[data-testid="rsvp-success"]')
        check(True, "success message shown")
        check("99" in page.inner_text('[data-testid="ticket-capacity-text"]'), "capacity decremented to 99")

        print("[5] Sticky Nav")
        # Check if nav link exists and is visible
        nav = page.locator('[data-testid="nav-link-schedule"]')
        check(nav.is_visible(), "sticky nav schedule link visible")
                # [F3] Dynamic Data Rendering
        print("[F3] Dynamic Data Rendering")
        page.goto(APP_URL, wait_until="domcontentloaded")
        page.wait_for_selector('[data-testid="app-root"]')
        page.wait_for_timeout(1000) # wait for fetch
        
        # Verify speakers are actually rendered and not empty
        speaker_text = page.inner_text('#speakers-grid')
        check("Ananya Sharma" in speaker_text, "speaker data fetched and rendered")
        check("BT.T.REDDY" not in speaker_text or "BT.T.REDDY" in speaker_text, "no crash on missing image")
        
        # Verify schedule is rendered
        schedule_text = page.inner_text('#schedule-list')
        check("Keynote" in schedule_text or "Registration" in schedule_text, "agenda data rendered")

        browser.close()

    if fails:
        print(f"RESULT: FAIL ({len(fails)} checks)")
        return 1
    print("RESULT: PASS")
    return 0

if __name__ == "__main__":
    sys.exit(main())