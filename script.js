const cityInput = document.getElementById("cityInput");
searchBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if(!city) return alert("Please enter a city name 🌍");

    // Show loading state
    document.getElementById("cityName").innerText = "Loading... ⏳";
    document.getElementById("temperature").innerText = "--°";
    document.getElementById("feelsLike").innerText = "--°C";
    document.getElementById("humidity").innerText = "--%";
    document.getElementById("wind").innerText = "-- km/h";
    document.getElementById("sunrise").innerText = "--";
    document.getElementById("sunset").innerText = "--";

    const coords = await getCoordinates(city);
    if (coords) {
        getWeather(coords.latitude, coords.longitude, coords.name);
    }
});
cityInput.addEventListener("keypress", function(e){
    if(e.key === "Enter"){
        searchBtn.click();
    }
});
const clock = document.getElementById("clock");

function updateClock(){
    clock.innerText = "🕒 " + new Date().toLocaleTimeString();
}
setInterval(updateClock,1000);
async function getCoordinates(city){

    if(!city){
        alert("Please enter a city name 🌍");
        return null;
    }

    const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
    const data = await geo.json();

    if(!data.results || data.results.length === 0){
        alert("City not found 😢 Try another one.");
        return null;
    }

    return data.results[0];
}
async function getWeather(lat, lon, cityName){

   const res = await fetch(
`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
);

    const data = await res.json();

    document.getElementById("cityName").innerText = cityName + " 🌍";
    document.getElementById("temperature").innerText = Math.round(data.current.temperature_2m) + "°C";
    document.getElementById("feelsLike").innerText = data.current.apparent_temperature + "°C";
    document.getElementById("humidity").innerText = data.current.relative_humidity_2m + "%";
    document.getElementById("wind").innerText = data.current.wind_speed_10m + " km/h";
    document.getElementById("sunrise").innerText = new Date(data.daily.sunrise[0]).toLocaleTimeString();
    document.getElementById("sunset").innerText = new Date(data.daily.sunset[0]).toLocaleTimeString();

    createForecast(data.daily);
}

function createForecast(daily){

    const row = document.getElementById("forecastRow");
    row.innerHTML = "";

    function getWeatherEmoji(code){
        if(code === 0) return "☀️";
        if(code <= 3) return "🌤";
        if(code <= 48) return "🌫";
        if(code <= 67) return "🌧";
        if(code <= 77) return "❄️";
        if(code <= 99) return "⛈";
        return "☁️";
    }

    for(let i=0; i<7; i++){

        const div = document.createElement("div");
        div.className = "forecast-item";

        const dayName = new Date(daily.time[i]).toLocaleDateString("en-US", { weekday: "short" });

        div.innerHTML = `
            <div class="forecast-date">📅 ${dayName}</div>
            <div class="forecast-emoji">${getWeatherEmoji(daily.weathercode[i])}</div>
            <div class="forecast-temp">⬆ ${Math.round(daily.temperature_2m_max[i])}°C</div>
            <div class="forecast-temp">⬇ ${Math.round(daily.temperature_2m_min[i])}°C</div>
        `;

        row.appendChild(div);
    }
}
