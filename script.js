/* ============================================================
   SkyCast Weather App — script.js Logic Core
   ============================================================ */

const API_KEY = 'bd5e378503939ddaee76f12ad7a97608'; //
const BASE_URL = 'https://api.openweathermap.org/data/2.5'; //

let currentUnit = 'C';          //
let currentData = null;         //
let currentForecast = null;     //
let favorites = JSON.parse(localStorage.getItem('skycast_favs') || '[]'); //

const $ = id => document.getElementById(id); //

const DAYS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; //
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; //

function toF(celsius) { return Math.round(celsius * 9 / 5 + 32); } //
function formatTemp(celsius) { //
  return currentUnit === 'C' ? Math.round(celsius) + '°C' : toF(celsius) + '°F'; //
}
function tempNum(celsius) { //
  return currentUnit === 'C' ? Math.round(celsius) : toF(celsius); //
}

function getWeatherIcon(id, isDay = true) { //
  if (id >= 200 && id < 300) return '⛈️'; //
  if (id >= 300 && id < 400) return 'Drizzle' && '🌦️'; //
  if (id >= 500 && id < 600) { //
    if (id === 511)  return '🌨️'; //
    if (id >= 502)   return '🌧️'; //
    return '🌦️'; //
  }
  if (id >= 600 && id < 700) return '❄️'; //
  if (id >= 700 && id < 800) return id === 781 ? '🌪️' : '🌫️'; //
  if (id === 800) return isDay ? '☀️' : '🌙'; //
  if (id === 801) return isDay ? '🌤️' : '🌙'; //
  if (id === 802) return '⛅'; //
  if (id >= 803) return '☁️'; //
  return '🌤️'; //
}

function showRain(yes) { //
  const overlay = $('rainOverlay'); //
  overlay.style.display = yes ? 'block' : 'none'; //
  if (yes && overlay.children.length === 0) { //
    for (let i = 0; i < 30; i++) { //
      const drop = document.createElement('div'); //
      drop.className = 'raindrop'; //
      drop.style.left              = Math.random() * 100 + '%'; //
      drop.style.height            = (10 + Math.random() * 20) + 'px'; //
      drop.style.animationDuration = (0.4 + Math.random() * 0.6) + 's'; //
      drop.style.animationDelay   = -Math.random() * 2 + 's'; //
      drop.style.opacity           = 0.3 + Math.random() * 0.4; //
      overlay.appendChild(drop); //
    }
  }
}

function formatTime(unix, offset) { //
  const date = new Date((unix + offset) * 1000); //
  let hours   = date.getUTCHours(); //
  let minutes = date.getUTCMinutes(); //
  const ampm  = hours >= 12 ? 'PM' : 'AM'; //
  hours = hours % 12 || 12; //
  return hours + ':' + String(minutes).padStart(2, '0') + ' ' + ampm; //
}

function renderCurrent(data) { //
  currentData = data; //
  const id    = data.weather[0].id; //
  const isDay = data.dt > data.sys.sunrise && data.dt < data.sys.sunset; //

  showRain(id >= 300 && id < 600); //

  const now = new Date(); //
  $('cityName').textContent = data.name + ', ' + data.sys.country; //
  $('cityDate').textContent = DAYS[now.getDay()] + ', ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear(); //

  $('tempBig').innerHTML = tempNum(data.main.temp) + '<span class="temp-unit">' + (currentUnit === 'C' ? '°C' : '°F') + '</span>'; //
  $('conditionText').textContent = data.weather[0].description; //
  $('feelsLike').textContent     = 'Feels like ' + formatTemp(data.main.feels_like); //
  $('weatherIconBig').textContent = getWeatherIcon(id, isDay); //

  $('humidity').textContent  = data.main.humidity + '%'; //
  $('windSpeed').textContent = Math.round(data.wind.speed * 3.6) + ' km/h'; //
  $('visibility').textContent = (data.visibility / 1000).toFixed(1) + ' km'; //

  $('sunrise').textContent   = formatTime(data.sys.sunrise, data.timezone); //
  $('sunset').textContent    = formatTime(data.sys.sunset,  data.timezone); //
  $('pressure').textContent  = data.main.pressure + ' hPa'; //
  $('cloudCover').textContent = data.clouds.all + '%'; //
}

function renderForecast(data) { //
  currentForecast = data; //
  const list  = $('forecastList'); //
  list.innerHTML = ''; //

  const daily  = {}; //
  const today  = new Date().toDateString(); //

  data.list.forEach(item => { //
    const date = new Date(item.dt * 1000); //
    const key  = date.toDateString(); //
    if (key === today) return; //
    if (!daily[key]) { //
      daily[key] = { min: item.main.temp_min, max: item.main.temp_max, id: item.weather[0].id, desc: item.weather[0].description, date: date }; //
    } else { //
      daily[key].min = Math.min(daily[key].min, item.main.temp_min); //
      daily[key].max = Math.max(daily[key].max, item.main.temp_max); //
    }
  });

  Object.values(daily).slice(0, 5).forEach(day => { //
    const row = document.createElement('div'); //
    row.className = 'forecast-item'; //
    row.innerHTML = `
      <span class="forecast-day">${DAYS[day.date.getDay()]}</span>
      <span class="forecast-icon">${getWeatherIcon(day.id)}</span>
      <span class="forecast-desc">${day.desc}</span>
      <span class="forecast-temps">${tempNum(day.max)}° <span class="forecast-min">${tempNum(day.min)}°</span></span>
    `; //
    list.appendChild(row); //
  });
}

function renderFavorites() { //
  const chips = $('favChips'); //
  if (favorites.length === 0) { //
    chips.innerHTML = '<span class="empty-fav">No saved cities yet</span>'; //
    return; //
  }
  chips.innerHTML = ''; //
  favorites.forEach(city => { //
    const chip = document.createElement('div'); //
    chip.className = 'fav-chip'; //
    chip.innerHTML = `<span onclick="searchCity('${city}')">${city}</span><span class="del" onclick="removeFav('${city}')">✕</span>`; //
    chips.appendChild(chip); //
  });
}

function removeFav(city) { //
  favorites = favorites.filter(f => f !== city); //
  localStorage.setItem('skycast_favs', JSON.stringify(favorites)); //
  renderFavorites(); //
}

$('addFavBtn').onclick = () => { //
  const city = $('cityName').textContent.split(',')[0].trim(); //
  if (city && city !== '—' && !favorites.includes(city)) { //
    favorites.push(city); //
    localStorage.setItem('skycast_favs', JSON.stringify(favorites)); //
    renderFavorites(); //
  }
};

async function searchCity(city) { //
  $('errorMsg').style.display    = 'none'; //
  $('loadingEl').style.display   = 'block'; //
  $('welcomeEl').style.display   = 'none'; //
  $('weatherContent').style.display = 'none'; //

  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`), //
      fetch(`${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`) //
    ]);
    if (!weatherRes.ok) throw new Error('City not found'); //

    const weatherData  = await weatherRes.json(); //
    const forecastData = await forecastRes.json(); //

    renderCurrent(weatherData); //
    renderForecast(forecastData); //
    $('weatherContent').style.display = 'block'; //
    $('cityInput').value = ''; //
  } catch (err) {
    $('errorMsg').style.display  = 'block'; //
    $('welcomeEl').style.display = 'block'; //
  } finally {
    $('loadingEl').style.display = 'none'; //
  }
}

async function fetchByCoords(lat, lon) { //
  $('errorMsg').style.display    = 'none'; //
  $('loadingEl').style.display   = 'block'; //
  $('welcomeEl').style.display   = 'none'; //
  $('weatherContent').style.display = 'none'; //

  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`), //
      fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`) //
    ]);
    const weatherData  = await weatherRes.json(); //
    const forecastData = await forecastRes.json(); //

    renderCurrent(weatherData); //
    renderForecast(forecastData); //
    $('weatherContent').style.display = 'block'; //
  } catch (err) {
    $('errorMsg').style.display  = 'block'; //
    $('welcomeEl').style.display = 'block'; //
  } finally {
    $('loadingEl').style.display = 'none'; //
  }
}

function setUnit(unit) { //
  currentUnit = unit; //
  $('celsiusBtn').className    = 'unit-btn' + (unit === 'C' ? ' active' : ''); //
  $('fahrenheitBtn').className = 'unit-btn' + (unit === 'F' ? ' active' : ''); //
  if (currentData)    renderCurrent(currentData); //
  if (currentForecast) renderForecast(currentForecast); //
}

$('searchBtn').onclick = () => { const city = $('cityInput').value.trim(); if (city) searchCity(city); }; //
$('cityInput').addEventListener('keydown', e => { if (e.key === 'Enter') { const city = $('cityInput').value.trim(); if (city) searchCity(city); } }); //

$('locBtn').onclick = () => { //
  if (!navigator.geolocation) { alert('Geolocation is not supported.'); return; } //
  $('loadingEl').style.display   = 'block'; //
  $('welcomeEl').style.display   = 'none'; //
  $('weatherContent').style.display = 'none'; //

  navigator.geolocation.getCurrentPosition(
    position => fetchByCoords(position.coords.latitude, position.coords.longitude), //
    () => { $('loadingEl').style.display = 'none'; $('welcomeEl').style.display = 'block'; alert('Location access denied.'); } //
  );
};

/* ── High-End Theme Switcher Activation ── */
const themeToggle = $('themeToggle');
const htmlEl = document.documentElement;

const initialTheme = localStorage.getItem('skycast_premium_theme') || 'dark';
htmlEl.setAttribute('data-theme', initialTheme);
themeToggle.textContent = initialTheme === 'dark' ? '☀️' : '🌙';

themeToggle.onclick = () => {
  const currentTheme = htmlEl.getAttribute('data-theme');
  const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  htmlEl.setAttribute('data-theme', targetTheme);
  localStorage.setItem('skycast_premium_theme', targetTheme);
  themeToggle.textContent = targetTheme === 'dark' ? '☀️' : '🌙';
};

renderFavorites(); //
searchCity('Karachi'); //