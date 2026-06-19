const API_KEY = "YOUR_API_KEY";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const feelsLike = document.getElementById("feelsLike");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer =
document.getElementById("forecastContainer");

const historyList =
document.getElementById("historyList");

const themeBtn =
document.getElementById("themeBtn");

/* Search */

searchBtn.addEventListener(
    "click",
    () => {

        const city =
        cityInput.value.trim();

        if(city){
            getWeather(city);
            saveHistory(city);
        }
    }
);

/* Enter Key */

cityInput.addEventListener(
    "keypress",
    (e) => {

        if(e.key === "Enter"){

            const city =
            cityInput.value.trim();

            if(city){
                getWeather(city);
                saveHistory(city);
            }
        }
    }
);

/* Main Weather */

async function getWeather(city){

    try{

        const weatherURL =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

        const response =
        await fetch(weatherURL);

        const data =
        await response.json();

        if(data.cod !== 200){

            alert("City not found");
            return;
        }

        updateWeatherUI(data);

        getForecast(city);

    }

    catch(error){

        console.log(error);

        alert(
            "Unable to fetch weather"
        );
    }
}

/* Update UI */

function updateWeatherUI(data){

    cityName.textContent =
    `${data.name}, ${data.sys.country}`;

    temperature.textContent =
    `${Math.round(data.main.temp)}°C`;

    condition.textContent =
    data.weather[0].main;

    humidity.textContent =
    `${data.main.humidity}%`;

    wind.textContent =
    `${data.wind.speed} km/h`;

    pressure.textContent =
    `${data.main.pressure} hPa`;

    feelsLike.textContent =
    `${Math.round(data.main.feels_like)}°C`;

    weatherIcon.src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    sunrise.textContent =
    convertTime(data.sys.sunrise);

    sunset.textContent =
    convertTime(data.sys.sunset);

    changeBackground(
        data.weather[0].main
    );
}

/* Convert Time */

function convertTime(unix){

    const date =
    new Date(unix * 1000);

    return date.toLocaleTimeString(
        [],
        {
            hour:'2-digit',
            minute:'2-digit'
        }
    );
}

/* Forecast */

async function getForecast(city){

    try{

        const forecastURL =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

        const response =
        await fetch(forecastURL);

        const data =
        await response.json();

        forecastContainer.innerHTML = "";

        const forecastDays =
        data.list.filter(
            item =>
            item.dt_txt.includes("12:00:00")
        );

        forecastDays.forEach(day => {

            const card =
            document.createElement("div");

            card.classList.add(
                "forecast-card"
            );

            const date =
            new Date(day.dt_txt);

            card.innerHTML = `
                <h4>
                    ${date.toLocaleDateString(
                        "en-US",
                        { weekday:"short" }
                    )}
                </h4>

                <img src="
                https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png
                ">

                <h3>
                    ${Math.round(day.main.temp)}°C
                </h3>

                <p>
                    ${day.weather[0].main}
                </p>
            `;

            forecastContainer.appendChild(
                card
            );
        });

    }

    catch(error){

        console.log(error);
    }
}

/* Geolocation */

locationBtn.addEventListener(
    "click",
    getCurrentLocation
);

function getCurrentLocation(){

    if(!navigator.geolocation){

        alert(
            "Geolocation not supported"
        );

        return;
    }

    navigator.geolocation.getCurrentPosition(
        async position => {

            const lat =
            position.coords.latitude;

            const lon =
            position.coords.longitude;

            const url =
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

            const response =
            await fetch(url);

            const data =
            await response.json();

            updateWeatherUI(data);

            getForecast(data.name);

        }
    );
}

/* Search History */

function saveHistory(city){

    let history =
    JSON.parse(
        localStorage.getItem(
            "weatherHistory"
        )
    ) || [];

    if(!history.includes(city)){

        history.unshift(city);

        if(history.length > 5){

            history.pop();
        }

        localStorage.setItem(
            "weatherHistory",
            JSON.stringify(history)
        );
    }

    loadHistory();
}

function loadHistory(){

    const history =
    JSON.parse(
        localStorage.getItem(
            "weatherHistory"
        )
    ) || [];

    historyList.innerHTML = "";

    history.forEach(city => {

        const item =
        document.createElement("div");

        item.classList.add(
            "history-item"
        );

        item.textContent = city;

        item.addEventListener(
            "click",
            () => {

                getWeather(city);
            }
        );

        historyList.appendChild(item);
    });
}

/* Theme */

themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );

        if(
            document.body.classList.contains(
                "dark-mode"
            )
        ){
            themeBtn.textContent = "☀️";
        }
        else{
            themeBtn.textContent = "🌙";
        }
    }
);

/* Dynamic Background */

function changeBackground(weather){

    const body =
    document.body;

    switch(weather){

        case "Clear":

            body.style.background =
            "linear-gradient(135deg,#f59e0b,#fbbf24)";
            break;

        case "Clouds":

            body.style.background =
            "linear-gradient(135deg,#64748b,#94a3b8)";
            break;

        case "Rain":

            body.style.background =
            "linear-gradient(135deg,#1e3a8a,#2563eb)";
            break;

        case "Snow":

            body.style.background =
            "linear-gradient(135deg,#cbd5e1,#f8fafc)";
            break;

        default:

            body.style.background =
            "linear-gradient(135deg,#2563eb,#06b6d4)";
    }
}

/* Initial Load */

loadHistory();