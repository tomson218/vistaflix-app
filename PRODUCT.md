# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Moviegoers in Poland who book cinema tickets mostly on their phone, often shortly before the screening. They pick a day, choose a film and time, pick seats and pay, then show the tickets at the cinema.

Secondary: cinema staff with the Admin role, who manage films and screenings at a computer.

Also read by recruiters and reviewers, since the project is a portfolio piece as well as a working product.

## Product Purpose

VistaFlix sells tickets for a single cinema: browse the programme by day, open a screening, pick seats on a live seat map, pay with Stripe and get the tickets by e-mail as a PDF with a QR code per seat. Success means a visitor goes from the programme to paid tickets quickly on a phone, without confusion about seats, price or what happens next.

It is a portfolio project now, built to be usable by a real cinema later, so it must hold up both to a reviewer's scrutiny and to real use.

## Positioning

One cinema's own booking app, not an aggregator: the whole flow (programme, seat map, payment, tickets, orders) lives in one place, with seats held for 15 minutes while paying.

## Operating Context

- Booking on a phone, often on the go, sometimes at the cinema itself.
- Tickets arrive by e-mail as a PDF (one page and QR code per seat) and can be downloaded again from My orders.
- Admins work in the admin panel on a desktop.

## Capabilities and Constraints

- Programme with a date picker and screening details.
- Seat selection on a live seat map, up to 10 seats per order.
- Stripe Checkout; seats are held for 15 minutes during payment.
- My tickets, My orders and My account pages; registration, login, logout.
- Roles: User and Admin. Admin panel to add, edit and delete films and screenings.
- Prices in złoty (zł), shown as "58,00 zł".
- The UI is English only; no translation is planned.
- Stack: React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui on a .NET 10 API.

## Brand Commitments

The name is VistaFlix. No other visual commitment is binding; the current fonts and look may change.

## Evidence on Hand

- Screenshots of every step in `docs/screenshots/`.
- Film data and posters come from the admin panel; there are no testimonials, ratings or press, so none should be invented.

## Product Principles

1. Phone first: the booking flow must be fast and clear on a narrow screen.
2. No surprises: seats, price, hold time and next steps are always visible.
3. Finish the job in one place: from programme to tickets without leaving the app, except for Stripe's payment page.
4. Good enough for real use, polished enough for a portfolio review.
