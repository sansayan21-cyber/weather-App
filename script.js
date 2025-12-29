
const input = document.querySelector(".search-box input");
const button = document.querySelector(".search-box button");
const cityName = document.querySelector(".weather-card h2");
const temp = document.querySelector(".temp");
const feels = document.querySelector(".feels-like");
const condition = document.querySelector(".condition");
const humidity = document.querySelector(".humidity");
const wind = document.querySelector(".wind");
const icon = document.querySelector(".weather-icon");
const forecastContainer = document.querySelector(".forecast-cards");
const historyContainer = document.querySelector(".history-list");
const modeBtn = document.getElementById("mode-btn");

const API_KEY = "10cd8f32312d007b61a85006d87bdf35";

// Page load animation
window.addEventListener("load", ()=>document.querySelector(".app").classList.add("show"));

// Mode toggle
modeBtn.addEventListener("click", ()=>{
  document.body.classList.toggle("dark-mode");
  modeBtn.textContent = document.body.classList.contains("dark-mode") ? "Light Mode" : "Dark Mode";
});

// Button click
button.addEventListener("click", ()=>{ const city=input.value.trim(); if(!city) return alert("Enter a city name"); fetchWeather(city); });

// Enter key
input.addEventListener("keypress", e=>{ if(e.key==="Enter") button.click(); });

// Fetch weather
function fetchWeather(city){
  const url=`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
  fetch(url).then(res=>res.json()).then(data=>{
    if(data.cod==="404") return alert("City not found");

    cityName.textContent=data.name;

    temp.textContent=`${Math.round(data.main.temp)} °C`;
    temp.classList.remove("show");
    setTimeout(()=>temp.classList.add("show"),10);

    feels.textContent=`Feels like: ${Math.round(data.main.feels_like)} °C`;
    condition.textContent=data.weather[0].main;
    humidity.textContent=`Humidity: ${data.main.humidity}%`;
    wind.textContent=`Wind: ${data.wind.speed} m/s`;

    // Icon
    icon.src=`http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    icon.classList.remove("show");
    setTimeout(()=>icon.classList.add("show"),10);

    // Dynamic background
    changeBackground(data.weather[0].main);

    // Save history
    saveHistory(data.name);

    // Fetch forecast
    fetchForecast(data.name);
  }).catch(err=>console.log(err));
}

// Dynamic background
function changeBackground(weather){
  switch(weather){
    case "Clear": document.body.style.background="#fcd440"; break;
    case "Clouds": document.body.style.background="#b0c4de"; break;
    case "Rain": document.body.style.background="#74ebd5"; break;
    case "Snow": document.body.style.background="#a0e7ff"; break;
    default: document.body.style.background="linear-gradient(-45deg,#74ebd5,#acb6e5,#4a90e2,#89f7fe)";
  }
}

// Search history
function saveHistory(city){
  let history=JSON.parse(localStorage.getItem("weatherHistory"))||[];
  if(!history.includes(city)) history.unshift(city);
  if(history.length>5) history.pop();
  localStorage.setItem("weatherHistory",JSON.stringify(history));
  renderHistory();
}

function renderHistory(){
  const history=JSON.parse(localStorage.getItem("weatherHistory"))||[];
  historyContainer.innerHTML="";
  history.forEach(city=>{
    const div=document.createElement("div");
    div.classList.add("history-item");
    div.textContent=city;
    div.addEventListener("click", ()=> fetchWeather(city));
    historyContainer.appendChild(div);
  });
}
renderHistory();

// Fetch 5-day forecast
function fetchForecast(city){
  const url=`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;
  fetch(url).then(res=>res.json()).then(data=>{
    forecastContainer.innerHTML="";
    for(let i=0;i<data.list.length;i+=8){
      const day=data.list[i];
      const card=document.createElement("div");
      card.classList.add("card");
      card.innerHTML=`
        <p>${day.dt_txt.split(" ")[0]}</p>
        <img src="http://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png"/>
        <p>${Math.round(day.main.temp)}°C</p>
      `;
      forecastContainer.appendChild(card);
      setTimeout(()=>card.classList.add("show"), i*100);
    }
  });
}

// Geolocation
if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(pos=>{
    const lat=pos.coords.latitude;
    const lon=pos.coords.longitude;
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
      .then(res=>res.json())
      .then(data=> fetchWeather(data.name));
  });
}
