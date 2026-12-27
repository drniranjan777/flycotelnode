# My Divine Trip — demo guide

## Start the three apps

| App | Folder | Command | URL |
|---|---|---|---|
| Backend API | `My-Divine-Trip-BE_Node-main` | `npm run dev` | http://localhost:8000/v1 |
| Website | `My-Divine-Trip-FE-React-main` | `npm start` | http://localhost:3000 |
| Admin panel | `My-Divine-Trip-Admin-Vite-React-main` | `npm run dev -- --port 5174` | http://localhost:5174 |

Start the backend first. The website and admin panel both talk to `http://127.0.0.1:8000/v1`.

## Demo mode

`DEMO_MODE=true` in `My-Divine-Trip-BE_Node-main/.env` (the default for this setup):

- **Flights** come from a built-in demo provider instead of the TBO API (see "Live flights"). Every Indian route
  and date returns the same 7 flights each time (IndiGo, Air India, Akasa Air, Air India Express,
  SpiceJet, including one connecting flight), with realistic times, fares, baggage and
  cancellation rules. Booking returns a PNR and ticket numbers. No real ticket is issued.
- **Payments** are simulated: the website shows "Demo mode: payment simulated, no money is
  charged" and continues straight to the booking confirmation.

### Live flights

The live TBO API is switched off and is not called. To turn it on later, set
`LIVE_FLIGHT_API=true` in `My-Divine-Trip-BE_Node-main/.env` and restart the backend.

`DEMO_MODE=false` (with real Razorpay keys) switches on real payments. Do not take real
payments while flights are still demo.

## Demo catalog

Load or refresh the demo packages, hotels, cabs, cities and airports (safe to run again —
records are updated by name, not duplicated):

```
cd My-Divine-Trip-BE_Node-main
npm run seed:demo
```

It creates 14 packages (with flights and by road) covering Tirupati, Srikalahasti, Chennai,
Mahabalipuram, Kanchipuram, Madurai, Rameswaram, Srirangam, Thanjavur, Varanasi, Visakhapatnam,
Araku, Srisailam and Lepakshi, 12 hotels, 3 cabs, and 11 cities with their airports.

Place photos are real photos from Wikimedia Commons; authors and licences are listed on the
website at `/photo-credits.html` (linked in the footer, keep that link). Hotel names, ratings,
reviews and prices are made up for the demo, and hotel photos are samples.

## Accounts (local database only)

| Use | Email | Password |
|---|---|---|
| Admin panel | admin@gmail.com | admin@123 |
| Website customer | demo.customer@example.com | Demo@1234 |

## Suggested demo script

1. **Website → Flights tab:** Hyderabad → Tirupati, any date, 2 adults + 1 child →
   Show Flights → Book Now → fill contact and traveller details → Continue to Payment.
   You land back on the home page with "Flight booked successfully. PNR: …".
2. **Round trip:** choose Round Trip, pick one onward and one return flight, Book Now.
3. **Website → Packages tab:** Hyderabad → Tirupati, With Flight →
   Show Packages → open the package → pick flights, change the hotel or cab to see the
   price update → log in → Book Now → Continue to Payment.
4. **Website → your name → Profile:** the bookings you just made, with PNRs.
5. **Admin panel:** show the new package, hotel and cab data; edit a package and refresh the
   website to see the change.
