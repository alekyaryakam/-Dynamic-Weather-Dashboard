const API_KEY = "e1c58fb1635424b5396ca1424c58b402"; 
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Weather icon mapping
const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    getCurrentLocation();
});

// Event Listeners
function setupEventListeners() {
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('locationInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('currentLocationBtn').addEventListener('click', getCurrentLocation);
}

// Get user's current location
function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            () => fetchWeatherByCity('London')
        );
    } else {
        fetchWeatherByCity('London');
    }
}

// Handle search
function handleSearch() {
    const city = document.getElementById('locationInput').value.trim();
    if (city) fetchWeatherByCity(city);
}

// Fetch weather by city name
async function fetchWeatherByCity(city) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        if (!response.ok) throw new Error('City not found');
        const data = await response.json();
        await fetchAllWeatherData(data.coord.lat, data.coord.lon, data.name);
    } catch (error) {
        alert('Unable to fetch weather data.');
    }
}
// Fetch weather by coordinates
async function fetchWeatherByCoords(lat, lon) {
    const response = await fetch(
        `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    await fetchAllWeatherData(lat, lon, data.name);
}
// Fetch all weather data
async function fetchAllWeatherData(lat, lon, cityName) {
    const [currentWeather, forecast] = await Promise.all([
        fetch(`${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json()),
        fetch(`${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json())
    ]);

    updateCurrentWeather(currentWeather);
    updateHourlyForecast(forecast);
    updateDailyForecast(forecast);
    updateLastUpdated();
}
// Update current weather
function updateCurrentWeather(data) {
    document.getElementById('locationName').textContent = data.name;
    document.getElementById('weatherIcon').textContent = weatherIcons[data.weather[0].icon] || '☀️';
    document.getElementById('mainTemp').textContent = `${Math.round(data.main.temp)}°`;
    document.getElementById('weatherDescription').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise);
    document.getElementById('sunset').textContent = formatTime(data.sys.sunset);
}

// Update hourly forecast
function updateHourlyForecast(data) {
    const container = document.getElementById('hourlyContainer');
    container.innerHTML = '';
    data.list.slice(0, 10).forEach((item, index) => {
        const hourDiv = document.createElement('div');
        hourDiv.className = `hourly-item ${index === 0 ? 'current' : ''}`;
        const time = new Date(item.dt * 1000);
        const timeStr = index === 0 ? 'Now' : time.toLocaleTimeString('en-US', { hour: 'numeric' });
        hourDiv.innerHTML = `
            <div class="hourly-time">${timeStr}</div>
            <div class="hourly-icon">${weatherIcons[item.weather[0].icon] || '☀️'}</div>
            <div class="hourly-temp">${Math.round(item.main.temp)}°</div>
        `;
        container.appendChild(hourDiv);
    });
}

// ✅ Update daily forecast with Min/Max labels
function updateDailyForecast(data) {
    const container = document.getElementById('dailyContainer');
    container.innerHTML = '';
    const dailyData = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!dailyData[date]) {
            dailyData[date] = { temps: [], icon: item.weather[0].icon, date: new Date(item.dt * 1000) };
        }
        dailyData[date].temps.push(item.main.temp);
    });
    Object.values(dailyData).slice(0, 5).forEach((day, index) => {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'daily-item';
        const dayName = index === 0 ? 'Today' : day.date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const high = Math.round(Math.max(...day.temps));
        const low = Math.round(Math.min(...day.temps));
        dayDiv.innerHTML = `
            <div class="daily-day">
                <div class="daily-day-name">${dayName}</div>
                <div class="daily-date">${dateStr}</div>
            </div>
            <div class="daily-icon">${weatherIcons[day.icon] || '☀️'}</div>
            <div class="daily-temp">
                <span class="daily-high">Max: ${high}°</span>
                <span class="daily-low">Min: ${low}°</span>
            </div>
        `;
        container.appendChild(dayDiv);
    });
}

// Helpers
function formatTime(timestamp) {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
function updateLastUpdated() {
    document.getElementById('lastUpdated').textContent = new Date().toLocaleString();
}
