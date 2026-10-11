---
title: Weather Dashboard
difficulty: Intermediate
time: 8–12 hours
summary: Search any city and show current weather plus a 7-day forecast from a real API, with loading and error states, saved favorites and a modular codebase.
---

Build a weather dashboard that uses the free [Open-Meteo API](https://open-meteo.com), which needs **no API key**. It pulls together async/await, fetch, DOM rendering, modules, error handling and localStorage.

## The APIs

**1. Geocoding:** turn a city name into coordinates:

```text
https://geocoding-api.open-meteo.com/v1/search?name=Paris&count=5
```

**2. Forecast:** get the weather for those coordinates:

```text
https://api.open-meteo.com/v1/forecast?latitude=48.85&longitude=2.35&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto
```

Open both URLs in your browser first to see the JSON shape. Weather codes are listed in the Open-Meteo docs (0 = clear, 1–3 = partly cloudy, 61 = rain, and so on).

## Requirements

### Features
- [ ] A search form for a city name
- [ ] If several cities match, the user can pick one (for example "Paris, France" vs "Paris, Texas")
- [ ] Current weather: temperature, a description and icon for the weather code, humidity and wind
- [ ] A 7-day forecast row with the day name, an icon and the high/low temperatures
- [ ] A loading indicator while requests run
- [ ] Friendly errors for "city not found" and for network failures
- [ ] A °C / °F toggle
- [ ] Favorite cities saved in localStorage and shown as quick-access buttons
- [ ] The last searched city loads automatically on the next visit

### Code
- [ ] ES modules: for example `api.js` (fetch functions), `ui.js` (rendering), `storage.js` and `main.js`
- [ ] `async`/`await` with `try`/`catch`, and `res.ok` checked on every response
- [ ] A `weatherCodes.js` lookup object mapping codes to descriptions and emoji
- [ ] Responsive layout: the forecast row scrolls or wraps on mobile

## Hints

:::tip Formatting dates
```js
new Date('2025-03-14').toLocaleDateString('en-US', { weekday: 'short' }); // 'Fri'
```
:::

:::tip Let users try the geolocation
`navigator.geolocation.getCurrentPosition(pos => …)` gives you the user's coordinates (with permission). Add a "Use my location" button.
:::

:::tip Avoid race conditions
If the user searches twice quickly, the slower first response might arrive last and overwrite the newer one. Keep track of the latest request and ignore stale responses, or use an `AbortController`.
:::

## Stretch goals

- [ ] An hourly temperature chart for today (try drawing it with `<canvas>`, or use [Chart.js](https://www.chartjs.org))
- [ ] Change the background according to the weather and time of day
- [ ] Debounced autocomplete suggestions as the user types
- [ ] Deploy it to GitHub Pages (next module!)
