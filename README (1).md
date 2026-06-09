# 🌤 SkyCast Weather App

A clean, responsive weather app built with pure HTML, CSS, and JavaScript.

## 📁 File Structure

```
skycast/
├── index.html   → HTML structure (layout, elements)
├── style.css    → All CSS styles and animations
├── script.js    → JavaScript logic (API, rendering, favorites)
└── README.md    → This file
```

## 🚀 How to Run

1. Extract the ZIP file
2. Open `index.html` in any modern browser
3. That's it — no server or install needed!

## ✨ Features

- 🔍 Search any city worldwide
- 📍 Auto-detect your location
- 🌡 Temperature in °C or °F
- 💧 Humidity, wind speed, visibility
- 🌅 Sunrise & sunset times
- ☁️ Cloud cover & pressure
- 📅 5-Day forecast
- ❤️ Save favorite cities (uses localStorage)
- 🎨 Dynamic background based on weather
- 🌧 Rain animation overlay
- 📱 Responsive design

## 🔑 API

Uses **OpenWeatherMap** free API.  
API key is already included — no setup required.

To use your own key, replace `API_KEY` in `script.js` line 14:
```js
const API_KEY = 'your_api_key_here';
```

Get a free key at: https://openweathermap.org/api
