# ✈️ AltitudeAlerts (Flight-Tracker)

A web app for searching flights and tracking their live status by origin and destination airport codes.

## Features

- **Airport autocomplete** — type a city, airport name, or IATA code and get matching suggestions for both origin and destination.
- **Flight search** — enter origin, destination, travel dates, passenger count, and class to look up flights.
- **Live flight status** — fetches real-time flight data (airline, flight number, route, status) from the AviationStack API.
- **Save flights** — bookmark flights of interest; saved flights persist in the browser via `localStorage`.
- **Manage saved flights** — view and remove saved flights from a dedicated section.

## Tech Stack

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Node.js, Express
- **HTTP client:** Axios
- **Data source:** [AviationStack API](https://aviationstack.com/)

## Project Structure

```
Flight-Tracker/
├── index.html      # App markup and layout
├── style.css       # Styling
├── script.js       # Client-side logic: autocomplete, search, save/remove flights
├── server.js       # Express server + /getPrice API proxy route
├── package.json    # Dependencies (express, axios, node-fetch, unirest)
└── logo.png        # App logo
```

## How It Works

1. The user enters an origin and destination airport code (with autocomplete assistance) along with trip details.
2. On clicking **Check Flights**, the app queries the AviationStack API for matching flights.
3. Results are rendered as flight cards showing airline, flight number, route, and status.
4. Users can save any result; saved flights are stored locally and persist across sessions.

## Getting Started

```bash
# Clone the repo
git clone https://github.com/AryanMoorthy/Flight-Tracker.git
cd Flight-Tracker

# Install dependencies
npm install

# Start the server
node server.js
```

Then open `http://localhost:3000` in your browser.

## Setup Notes

This project requires an [AviationStack API](https://aviationstack.com/) access key. Store it as an environment variable (e.g. `AVIATIONSTACK_KEY`) rather than hardcoding it in the source, and load it via `process.env` on the server side.

## License

ISC
