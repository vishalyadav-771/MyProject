const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city');
const unitInput = document.getElementById('unit');
const submitButton = document.getElementById('get-weather');
const statusElement = document.getElementById('status');
const resultElement = document.getElementById('weather-result');
let lastCity = '';

const weatherDescriptions = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
};

function formatNumber(value, maximumFractionDigits) {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits }).format(value);
}

function getLocationName(location) {
    return [location.name, location.admin1, location.country].filter(Boolean).join(', ');
}

async function fetchJson(url, signal) {
    const response = await fetch(url, { signal });
    if (!response.ok) {
        throw new Error('The weather service could not complete the request. Please try again.');
    }
    return response.json();
}

function renderWeather(location, current, unit) {
    const unitSymbol = unit === 'fahrenheit' ? '°F' : '°C';
    const weatherCode = current.weather_code;

    document.getElementById('location').textContent = getLocationName(location);
    document.getElementById('condition').textContent = weatherDescriptions[weatherCode] || 'Current conditions';
    document.getElementById('temperature').textContent = `${formatNumber(current.temperature_2m, 1)} ${unitSymbol}`;
    document.getElementById('feels-like').textContent = `${formatNumber(current.apparent_temperature, 1)} ${unitSymbol}`;
    document.getElementById('humidity').textContent = `${formatNumber(current.relative_humidity_2m, 0)}%`;
    document.getElementById('wind').textContent = `${formatNumber(current.wind_speed_10m, 1)} km/h`;
    resultElement.hidden = false;
}

async function loadWeather(city) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const unit = unitInput.value;

    submitButton.disabled = true;
    unitInput.disabled = true;
    statusElement.textContent = 'Finding the city and loading current conditions…';
    resultElement.hidden = true;

    try {
        const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
        geocodingUrl.search = new URLSearchParams({
            name: city,
            count: '1',
            language: 'en',
            format: 'json'
        });
        const geocoding = await fetchJson(geocodingUrl, controller.signal);
        const location = geocoding.results && geocoding.results[0];
        if (!location) {
            throw new Error(`No matching city found for "${city}". Check the spelling and try again.`);
        }

        const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
        weatherUrl.search = new URLSearchParams({
            latitude: String(location.latitude),
            longitude: String(location.longitude),
            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
            temperature_unit: unit,
            wind_speed_unit: 'kmh',
            timezone: 'auto'
        });
        const weather = await fetchJson(weatherUrl, controller.signal);
        const current = weather.current;
        if (!current || !Number.isFinite(current.temperature_2m)
            || !Number.isFinite(current.apparent_temperature)
            || !Number.isFinite(current.relative_humidity_2m)
            || !Number.isFinite(current.wind_speed_10m)) {
            throw new Error('The weather service returned incomplete current conditions. Please try again.');
        }

        renderWeather(location, current, unit);
        statusElement.textContent = '';
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            statusElement.textContent = 'The request took too long. Check your connection and try again.';
        } else {
            statusElement.textContent = error instanceof Error
                ? error.message
                : 'Unable to load weather. Check your connection and try again.';
        }
    } finally {
        clearTimeout(timeoutId);
        submitButton.disabled = false;
        unitInput.disabled = false;
    }
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (!city) {
        cityInput.setCustomValidity('Enter a city name.');
        cityInput.reportValidity();
        return;
    }

    cityInput.setCustomValidity('');
    lastCity = city;
    void loadWeather(city);
});

cityInput.addEventListener('input', () => {
    cityInput.setCustomValidity('');
});

unitInput.addEventListener('change', () => {
    if (lastCity) {
        void loadWeather(lastCity);
    }
});
