# Restoring online booking

**Status: the site is in PHONE-ONLY booking mode.** Set as of 6 August 2026.

## Why

The client's email is broken on their side. The n8n workflow that receives a
booking and emails it to the restaurant still fires, but the email never
arrives — so a guest would submit the form, see "Thank you, our team will be in
touch", and nobody at the restaurant would ever know. Silent lost bookings.

Rather than accept reservations nobody sees, the booking modal now shows a
"Reserve by Phone" card. Staff answer the phone and take bookings that way.

**The online booking flow was deliberately left intact, not removed.** Every
phone-only behaviour is switched off one constant.

## To turn online booking back on

Set the flag in `src/lib/booking/mode.ts` to `false`:

```ts
export const BOOKINGS_PHONE_ONLY = false;
```

That is the whole revert. Then:

1. Re-enable the n8n workflow (it was switched off while this was in place).
2. Confirm the client's email actually receives a test booking **before**
   announcing it — that's the failure this mode exists to prevent.
3. `npm run build` and deploy.

Optional tidy-up once it's been stable for a while: delete
`src/lib/booking/mode.ts`, `src/components/ui/BookingCallPanel.tsx`, and this
file, then remove the now-dead `BOOKINGS_PHONE_ONLY` branches listed below.
Nothing breaks if you leave them — the flag just sits at `false`.

## What the flag controls

Everything reads from `BOOKINGS_PHONE_ONLY`. Nothing is hardcoded, so there is
no copy to hunt down on revert.

| File | Behaviour when `true` |
| --- | --- |
| `src/lib/booking/mode.ts` | The switch itself, plus the guest-facing notice text (`PHONE_ONLY_NOTICE`). |
| `src/components/ui/BookingModal.tsx` | Renders `<BookingCallPanel>` instead of the 3-step wizard. Also skips the `/api/availability` fetch and focuses the call button instead of the wizard's first control. |
| `src/components/ui/BookingCallPanel.tsx` | The "Reserve by Phone" card — exists only for this mode. |
| `src/app/api/bookings/route.ts` | Returns `503` before validating, so a stale tab or bot can't submit a booking that goes nowhere. |
| `src/lib/data/faq.ts` | The "Do I need to book a table?" answer points at the phone instead of the booking button. This also feeds the `FAQPage` JSON-LD on `/faq`, so Google's rich result shows the phone instruction too — and reverts with the flag. |

## What was deliberately NOT changed

- **The booking wizard.** `Step1When`, `Step2Who`, `Step3You`,
  `TimeSlotPicker` and all their state live untouched in `BookingModal.tsx`.
  They are simply not rendered.
- **`submitBooking`, `validateBooking`, `n8n.ts`, the availability logic.** No
  edits at all. This is what makes the revert a one-line change.
- **The `/admin` dashboard.** Client's request — it works exactly as before.
  ⚠️ Note for whoever supports them: availability rules the client sets in
  `/admin` have no visible effect while the calendar is hidden. The rules are
  still stored and start showing again the moment the flag flips back. If a
  staff member marks a day "fully booked" and sees nothing change on the site,
  this is why.
- **All eight "Book a Table" CTAs** (Navbar ×2, Hero, Footer, MobileBottomNav,
  FloatingBookCTA, HoursLocation, MenuPage, AboutPage). Labels unchanged — they
  open the modal, which explains the situation itself. Changing eight files
  would mean changing eight back.
- **`MobileBottomNav`'s separate "Book" and "Call" tabs.** Both kept. "Book"
  opens the card that explains why, "Call" dials directly.

## Known loose end (not part of this change)

The client's email is a dead end for guests beyond bookings. It is still
published in:

- `src/components/contact/ContactPage.tsx` (mailto link)
- `src/components/sections/HoursLocation.tsx` (mailto link)
- `src/lib/data/faq.ts` — the "how do I contact you" answer
- `src/lib/metadata/jsonLd.ts` (×2) — published to Google via structured data

Anyone emailing the restaurant right now gets silence. This was raised with the
client and left as-is because the request was scoped to bookings only. If the
email outage drags on, routing these to the phone is the obvious follow-up —
same flag, four small edits.
