'use strict';

const apiKey = '9469787ce25aa0c78b3e806b9e694c19';

async function fetchWeather(lat, lon) {
	const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=en`;
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error('Error fetching weather data');
	}
	const data = await response.json();
	return data;
}

function applyTemperatureEffect(temp) {
	const weatherHeader = document.querySelector('.weather__header');
	weatherHeader.classList.remove('cold', 'cool', 'warm', 'hot');

	if (temp <= 0) {
		weatherHeader.classList.add('cold');   // very cold
	} else if (temp > 0 && temp <= 15) {
		weatherHeader.classList.add('cool');   // cool
	} else if (temp > 15 && temp <= 25) {
		weatherHeader.classList.add('warm');   // warm
	} else {
		weatherHeader.classList.add('hot');    // hot
	}
}

function setWeatherEffect(weatherMain) {
	const effectsContainer = document.querySelector('.weather-effects');
	effectsContainer.innerHTML = '';

	switch (weatherMain.toLowerCase()) {
		case 'rain':
		case 'drizzle':
		case 'thunderstorm':
			for (let i = 0; i < 50; i++) {
				const drop = document.createElement('div');
				drop.className = 'rain-drop';
				drop.style.left = Math.random() * 100 + '%';
				drop.style.animationDelay = Math.random() * 1.5 + 's';
				drop.style.animationDuration = 0.5 + Math.random() * 0.7 + 's';
				effectsContainer.appendChild(drop);
			}
			break;

		case 'snow':
			for (let i = 0; i < 40; i++) {
				const flake = document.createElement('div');
				flake.className = 'snowflake';
				flake.style.left = Math.random() * 100 + '%';
				flake.style.animationDelay = Math.random() * 10 + 's';
				flake.style.width = 5 + Math.random() * 6 + 'px';
				flake.style.height = flake.style.width;
				effectsContainer.appendChild(flake);
			}
			break;

		case 'clear':
			const sun = document.createElement('div');
			sun.className = 'sun';
			effectsContainer.appendChild(sun);
			break;

		default:
			// no effects for other weather types
			break;
	}
}

function updateWeatherUI(data) {
	const temp = Math.round(data.main.temp);

	document.querySelector('.weather__city').textContent = data.name;
	document.querySelector('.weather__status').textContent = data.weather[0].description;
	document.querySelector('.weather__temp').textContent = temp + '°C';
	document.querySelector('.weather__feels-like').textContent = 'Feels like: ' + Math.round(data.main.feels_like) + '°C';
	document.querySelector('.weather__icon img').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

	applyTemperatureEffect(temp);
	setWeatherEffect(data.weather[0].main);
}

async function loadDefaultCityWeather() {
	const defaultCityCoords = { lat: 45.4408, lon: 12.3155 }; // Venice
	try {
		const weatherData = await fetchWeather(defaultCityCoords.lat, defaultCityCoords.lon);
		updateWeatherUI(weatherData);
		document.querySelector('.weather__header').classList.add('visible');
	} catch (error) {
		alert(error.message);
	}
}

async function fetchCoordsByCity(city) {
	const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`;
	const response = await fetch(geoUrl);
	if (!response.ok) throw new Error('Geocoding error');
	const data = await response.json();
	if (!data.length) throw new Error('City not found');
	return { lat: data[0].lat, lon: data[0].lon };
}

async function fetchWeatherByCity(city) {
	try {
		const { lat, lon } = await fetchCoordsByCity(city);
		const weatherData = await fetchWeather(lat, lon);
		updateWeatherUI(weatherData);
		document.querySelector('.weather__header').classList.add('visible');
	} catch (error) {
		alert(error.message);
	}
}

const cityForm = document.getElementById('city-form');
const cityInput = document.getElementById('city-input');

cityForm.addEventListener('submit', e => {
	e.preventDefault();
	const city = cityInput.value.trim();
	if (city) {
		fetchWeatherByCity(city);
		cityInput.value = '';
	}
});

const locateBtn = document.getElementById('locate-btn');

locateBtn.addEventListener('click', () => {
	if (!navigator.geolocation) {
		alert('Geolocation is not supported by your browser');
		return;
	}

	locateBtn.disabled = true;
	locateBtn.textContent = 'Detecting...';

	navigator.geolocation.getCurrentPosition(
		async position => {
			const lat = position.coords.latitude;
			const lon = position.coords.longitude;

			try {
				const weatherData = await fetchWeather(lat, lon);
				updateWeatherUI(weatherData);
				document.querySelector('.weather__header').classList.add('visible');
			} catch (error) {
				alert('Failed to load weather: ' + error.message);
			} finally {
				locateBtn.disabled = false;
				locateBtn.textContent = 'Detect My Location';
			}
		},
		error => {
			alert('Failed to determine location: ' + error.message);
			locateBtn.disabled = false;
			locateBtn.textContent = 'Detect My Location';
		}
	);
});

window.addEventListener('DOMContentLoaded', loadDefaultCityWeather);


