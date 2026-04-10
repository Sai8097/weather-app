document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('search-form');
    const cityInput = document.getElementById('city-input');
    const loadingState = document.getElementById('loading');
    const weatherResult = document.getElementById('weather-result');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    // DOM Elements for updating
    const cityNameEl = document.getElementById('city-name');
    const countryNameEl = document.getElementById('country-name');
    const tempEl = document.getElementById('temperature');
    const descEl = document.getElementById('weather-description');
    const iconEl = document.getElementById('main-weather-icon');
    const windSpeedEl = document.getElementById('wind-speed');
    const tempHighEl = document.getElementById('temp-high');
    const tempLowEl = document.getElementById('temp-low');

    // WMO Weather interpretation codes
    const weatherCodes = {
        0: { desc: 'Clear sky', icon: 'fa-sun', color: ['#fde047', '#fb923c'] }, // Yellow/Orange
        1: { desc: 'Mainly clear', icon: 'fa-cloud-sun', color: ['#fef08a', '#94a3b8'] },
        2: { desc: 'Partly cloudy', icon: 'fa-cloud-sun', color: ['#fef08a', '#94a3b8'] },
        3: { desc: 'Overcast', icon: 'fa-cloud', color: ['#94a3b8', '#64748b'] }, // Grays
        45: { desc: 'Fog', icon: 'fa-smog', color: ['#cbd5e1', '#94a3b8'] },
        48: { desc: 'Depositing rime fog', icon: 'fa-smog', color: ['#cbd5e1', '#94a3b8'] },
        51: { desc: 'Light drizzle', icon: 'fa-cloud-rain', color: ['#7dd3fc', '#38bdf8'] }, // Light Blue
        53: { desc: 'Moderate drizzle', icon: 'fa-cloud-rain', color: ['#7dd3fc', '#38bdf8'] },
        55: { desc: 'Dense drizzle', icon: 'fa-cloud-rain', color: ['#7dd3fc', '#38bdf8'] },
        56: { desc: 'Light freezing drizzle', icon: 'fa-icicles', color: ['#bae6fd', '#38bdf8'] },
        57: { desc: 'Dense freezing drizzle', icon: 'fa-icicles', color: ['#bae6fd', '#38bdf8'] },
        61: { desc: 'Slight rain', icon: 'fa-cloud-showers-heavy', color: ['#38bdf8', '#0284c7'] }, // Blue
        63: { desc: 'Moderate rain', icon: 'fa-cloud-showers-heavy', color: ['#38bdf8', '#0284c7'] },
        65: { desc: 'Heavy rain', icon: 'fa-cloud-showers-heavy', color: ['#0284c7', '#0369a1'] }, // Dark Blue
        66: { desc: 'Light freezing rain', icon: 'fa-cloud-meatball', color: ['#7dd3fc', '#0284c7'] },
        67: { desc: 'Heavy freezing rain', icon: 'fa-cloud-meatball', color: ['#0284c7', '#0369a1'] },
        71: { desc: 'Slight snow fall', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] }, // White/Ice
        73: { desc: 'Moderate snow fall', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] },
        75: { desc: 'Heavy snow fall', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] },
        77: { desc: 'Snow grains', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] },
        80: { desc: 'Slight rain showers', icon: 'fa-cloud-sun-rain', color: ['#38bdf8', '#0284c7'] },
        81: { desc: 'Moderate rain showers', icon: 'fa-cloud-sun-rain', color: ['#38bdf8', '#0284c7'] },
        82: { desc: 'Violent rain showers', icon: 'fa-cloud-showers-heavy', color: ['#0284c7', '#0369a1'] },
        85: { desc: 'Slight snow showers', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] },
        86: { desc: 'Heavy snow showers', icon: 'fa-snowflake', color: ['#e0f2fe', '#bae6fd'] },
        95: { desc: 'Thunderstorm', icon: 'fa-bolt', color: ['#fcd34d', '#b45309'] }, // Yellow/Dark
        96: { desc: 'Thunderstorm with slight hail', icon: 'fa-cloud-bolt', color: ['#fcd34d', '#b45309'] },
        99: { desc: 'Thunderstorm with heavy hail', icon: 'fa-cloud-bolt', color: ['#fcd34d', '#b45309'] }
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const city = cityInput.value.trim();
        
        if (!city) return;

        // Reset UI states
        hideAll();
        showLoading();

        try {
            // 1. Geocoding API to get coordinates
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error('City not found');
            }

            const location = geoData.results[0];
            const lat = location.latitude;
            const lon = location.longitude;
            const resCityName = location.name;
            const resCountry = location.country || location.admin1 || '';

            // 2. Weather API
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
            const weatherRes = await fetch(weatherUrl);
            const weatherData = await weatherRes.json();

            // Extract data
            const currentTemp = Math.round(weatherData.current.temperature_2m);
            const windSpeed = Math.round(weatherData.current.wind_speed_10m);
            const code = weatherData.current.weather_code;
            const tempHigh = Math.round(weatherData.daily.temperature_2m_max[0]);
            const tempLow = Math.round(weatherData.daily.temperature_2m_min[0]);
            
            // Map weather code
            const weatherInfo = weatherCodes[code] || { desc: 'Unknown', icon: 'fa-cloud', color: ['#94a3b8', '#64748b'] };

            // 3. Update DOM
            cityNameEl.textContent = resCityName;
            countryNameEl.textContent = resCountry;
            tempEl.textContent = currentTemp;
            descEl.textContent = weatherInfo.desc;
            windSpeedEl.textContent = `${windSpeed} km/h`;
            tempHighEl.textContent = `${tempHigh}°`;
            tempLowEl.textContent = `${tempLow}°`;

            // Update Icon and Colors
            iconEl.innerHTML = `<i class="fa-solid ${weatherInfo.icon}"></i>`;
            iconEl.style.background = `linear-gradient(to bottom, ${weatherInfo.color[0]}, ${weatherInfo.color[1]})`;
            iconEl.style.webkitBackgroundClip = 'text';
            iconEl.style.webkitTextFillColor = 'transparent';

            // Change background dynamically
            updateBackground(code);

            // Show Result
            hideLoading();
            showResult();

        } catch (error) {
            console.error(error);
            hideLoading();
            showError(error.message === 'City not found' ? 'City not found. Please try again.' : 'Failed to fetch weather data.');
        }
    });

    function updateBackground(code) {
        let primaryStr, secondaryStr;
        
        // Dynamic background colors based on weather
        if (code === 0 || code === 1) { // Sunny
            primaryStr = '#fbbf24';  // Amber
            secondaryStr = '#f97316'; // Orange
        } else if (code === 2 || code === 3 || code === 45 || code === 48) { // Cloudy/Fog
            primaryStr = '#94a3b8'; // Slate
            secondaryStr = '#475569';
        } else if (code >= 51 && code <= 67) { // Rain
            primaryStr = '#38bdf8'; // Sky
            secondaryStr = '#0284c7';
        } else if (code >= 71 && code <= 86) { // Snow
            primaryStr = '#e0f2fe';
            secondaryStr = '#bae6fd';
        } else if (code >= 95) { // Thunderstorm
            primaryStr = '#8b5cf6'; // Violet
            secondaryStr = '#1e1b4b'; // Deep Purple
        } else {
            primaryStr = '#4f46e5'; 
            secondaryStr = '#0ea5e9';
        }

        document.documentElement.style.setProperty('--primary-color', primaryStr);
        document.documentElement.style.setProperty('--secondary-color', secondaryStr);
    }

    function showLoading() {
        loadingState.classList.remove('hidden');
    }

    function hideLoading() {
        loadingState.classList.add('hidden');
    }

    function showResult() {
        weatherResult.classList.remove('hidden');
    }

    function hideAll() {
        weatherResult.classList.add('hidden');
        errorMessage.classList.add('hidden');
    }

    function showError(msg) {
        errorText.textContent = msg;
        errorMessage.classList.remove('hidden');
    }
});
