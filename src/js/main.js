
const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const yearSelect = document.getElementById("global-year");
const exploreBtn = document.getElementById("global-search-btn");

const selectedBox = document.getElementById("selected-destination");
const selectedFlag = document.getElementById("selected-country-flag");
const selectedCountryName = document.getElementById("selected-country-name");
const selectedCityName = document.getElementById("selected-city-name");

const countryInfoSection = document.getElementById("dashboard-country-info");

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const pageTitle = document.getElementById("page-title");
const pageSubtitle = document.getElementById("page-subtitle");
const holidaysContent = document.getElementById("holidays-content");
const holidaysHeader = document.querySelector(".view-header-card");
const TICKETMASTER_KEY = "Lky1veJpc6mCeDDbEFdfRWEYOyjvSA1f";



const amountInput = document.getElementById("currency-amount");
const fromSelect = document.getElementById("currency-from");
const toSelect = document.getElementById("currency-to");
const convertBtn = document.getElementById("convert-btn");
const swapBtn = document.getElementById("swap-currencies-btn");

const resultBox = document.getElementById("currency-result");
const popularContainer = document.getElementById("popular-currencies");

let exchangeRates = {};
let baseCurrency = "USD";
let currencyLoaded = false;



navItems.forEach(item => {
  item.addEventListener("click", e => {
    e.preventDefault();

    const viewName = item.dataset.view;
    if (!viewName) return;

    
    navItems.forEach(i => i.classList.remove("active"));
    views.forEach(v => v.classList.remove("active"));

    
    item.classList.add("active");
    document.getElementById(`${viewName}-view`)?.classList.add("active");

    pageTitle.textContent =
      viewName.charAt(0).toUpperCase() + viewName.slice(1);
    pageSubtitle.textContent = getSubtitle(viewName);

  
    if (viewName === "holidays") {
      initHolidaysView();
    }

  

   if (viewName === "weather") {
  initWeatherView();
}

    if (viewName === "long-weekends") {
  initLongWeekendsView();
}

if (viewName === "events") {
  initEventsView();
}


if (viewName === "currency") {
  initCurrencyView();
}
if (viewName === "sun-times") {
  initSunTimesView();
}


  });
});


function getSubtitle(view) {
  switch (view) {
    case "holidays":
      return "Explore public holidays around the world";
    case "events":
      return "Discover events and activities";
    case "weather":
      return "Check weather forecasts";
    case "dashboard":
      return "Welcome back! Ready to plan your next adventure?";
    default:
      return "";
  }
}


document.addEventListener("DOMContentLoaded", () => {
  localStorage.removeItem("sunCity");
  localStorage.removeItem("weatherCity"); 
localStorage.removeItem("eventsCity");

});


document.addEventListener("DOMContentLoaded", () => {
  
  loadCountries();

  
  selectedBox.classList.add("hidden");
  citySelect.innerHTML = `<option value="">Select a country first</option>`;
  citySelect.disabled = true;

  countryInfoSection.innerHTML = `
    <div class="country-info-placeholder">
      <div class="placeholder-icon">
        <i class="fa-solid fa-globe"></i>
      </div>
      <p>Select a country to view detailed information</p>
    </div>
  `;
});

function updateCurrentDateTime() {
  const el = document.getElementById("current-datetime");
  if (!el) return;

  const now = new Date();

  const formatted = now.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });

  el.textContent = formatted;
}


updateCurrentDateTime();

setInterval(updateCurrentDateTime, 60000);


async function loadCountries() {
  try {
    const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
    const countries = await res.json();

    countrySelect.innerHTML = `<option value="">Select Country</option>`;

    countries.forEach(c => {
      const option = document.createElement("option");
      option.value = c.countryCode;
      option.textContent = c.name;
      countrySelect.appendChild(option);
    });
  } catch (err) {
    console.error("Failed to load countries", err);
  }
}

countrySelect.addEventListener("change", async () => {
  const code = countrySelect.value;

  if (!code) {
    selectedBox.classList.add("hidden");
    citySelect.innerHTML = `<option value="">Select a country first</option>`;
    citySelect.disabled = true;
    return;
  }

  try {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const data = await res.json();
    const country = data[0];
    const capital = country.capital?.[0] || "";

  
    citySelect.disabled = false;
    citySelect.innerHTML = `<option value="${capital}" selected>${capital}</option>`;

   
    selectedBox.classList.remove("hidden");
    selectedFlag.src = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
    selectedCountryName.textContent = country.name.common;
    selectedCityName.textContent = `• ${capital}`;
  } catch (err) {
    console.error("Failed to load country capital", err);
  }
});


exploreBtn.addEventListener("click", async () => {
  const countryCode = countrySelect.value;
  const year = yearSelect.value;
  const city = citySelect.value; 

  if (!countryCode) return;

  const res = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
  const data = await res.json();
  const country = data[0];

 
  localStorage.setItem("holidayCountryCode", countryCode);
  localStorage.setItem("holidayCountryName", country.name.common);
  localStorage.setItem("holidayFlag", country.flags.png);
  localStorage.setItem("holidayYear", year);

  if (city) {
    localStorage.setItem("weatherCity", city);
  }

  console.log("SAVED:", {
    countryCode,
    year,
    city,
    name: country.name.common
  });

  loadCountryDetails(countryCode);
  if (city) {
  localStorage.setItem("sunCity", city);
}
if (city) {
  localStorage.setItem("eventsCity", city);
}




});




async function loadCountryDetails(code, city) {
  try {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const data = await res.json();
    const country = data[0];

    countryInfoSection.innerHTML = `
      <div class="dashboard-country-header">
        <img src="https://flagcdn.com/w160/${code.toLowerCase()}.png" class="dashboard-country-flag">
        <div class="dashboard-country-title">
          <h3>${country.name.common}</h3>
          <p class="official-name">${country.name.official}</p>
          <span class="region">
            <i class="fa-solid fa-location-dot"></i>
            ${country.region} • ${country.subregion || ""}
          </span>
        </div>
      </div>

      <div class="dashboard-country-grid">
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-building-columns"></i>
          <span class="label">Capital</span>
          <span class="value">${country.capital?.[0] || "-"}</span>
        </div>

        <div class="dashboard-country-detail">
          <i class="fa-solid fa-users"></i>
          <span class="label">Population</span>
          <span class="value">${country.population.toLocaleString()}</span>
        </div>

        <div class="dashboard-country-detail">
          <i class="fa-solid fa-ruler-combined"></i>
          <span class="label">Area</span>
          <span class="value">${country.area.toLocaleString()} km²</span>
        </div>

        <div class="dashboard-country-detail">
          <i class="fa-solid fa-phone"></i>
          <span class="label">Calling Code</span>
          <span class="value">+${country.idd?.root || ""}${country.idd?.suffixes?.[0] || ""}</span>
        </div>

        <div class="dashboard-country-detail">
          <i class="fa-solid fa-car"></i>
          <span class="label">Driving Side</span>
          <span class="value">${country.car.side}</span>
        </div>

        <div class="dashboard-country-detail">
          <i class="fa-solid fa-calendar-week"></i>
          <span class="label">Week Starts</span>
          <span class="value">${country.startOfWeek}</span>
        </div>
      </div>

      <div class="dashboard-country-extras">
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-coins"></i> Currency</h4>
          <div class="extra-tags">
            ${Object.values(country.currencies || {}).map(
              c => `<span class="extra-tag">${c.name}</span>`
            ).join("")}
          </div>
        </div>

        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-language"></i> Languages</h4>
          <div class="extra-tags">
            ${Object.values(country.languages || {}).map(
              l => `<span class="extra-tag">${l}</span>`
            ).join("")}
          </div>
        </div>

        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
          <div class="extra-tags">
           ${(country.borders || []).map(
  b => `<span class="extra-tag border-tag" data-code="${b}">${b}</span>`
).join("") || "<span>-</span>"}

          </div>
        </div>
      </div>

      <div class="dashboard-country-actions">
        <a href="https://www.google.com/maps/search/${country.name.common}" target="_blank" class="btn-map-link">
          <i class="fa-solid fa-map"></i> View on Google Maps
        </a>
      </div>
    `;
  } catch (err) {
    console.error("Failed to load country details", err);
  }
}



document.addEventListener("click", async (e) => {
  const neighbor = e.target.closest(".border-tag");
  if (!neighbor) return;

  const alpha3 = neighbor.dataset.code;
  if (!alpha3) return;

  try {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${alpha3}`);
    const data = await res.json();
    const country = data[0];

    const alpha2 = country.cca2;
    const capital = country.capital?.[0] || "";

    const optionExists = [...countrySelect.options].some(
      opt => opt.value === alpha2
    );

    if (!optionExists) {
      const opt = document.createElement("option");
      opt.value = alpha2;
      opt.textContent = country.name.common;
      countrySelect.appendChild(opt);
    }

    countrySelect.value = alpha2;

    citySelect.disabled = false;
    citySelect.innerHTML = `<option selected>${capital}</option>`;

    selectedBox.classList.remove("hidden");
    selectedFlag.src = `https://flagcdn.com/w80/${alpha2.toLowerCase()}.png`;
    selectedCountryName.textContent = country.name.common;
    selectedCityName.textContent = capital ? `• ${capital}` : "";

    loadCountryDetails(alpha2, capital);

  } catch (err) {
    console.error("Failed to load neighbor country", err);
  }
});



async function handleNeighborSelect(code) {
  try {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const data = await res.json();
    const country = data[0];
    const capital = country.capital?.[0] || "";

    citySelect.disabled = false;
    citySelect.innerHTML = `<option value="${capital}" selected>${capital}</option>`;

  
    selectedBox.classList.remove("hidden");
    selectedFlag.src = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
    selectedCountryName.textContent = country.name.common;
    selectedCityName.textContent = capital ? `• ${capital}` : "";

    
    loadCountryDetails(code, capital);
  } catch (err) {
    console.error("Failed to load neighbor country", err);
  }
}



const clearBtn = document.getElementById("clear-selection-btn");

clearBtn.addEventListener("click", () => {
  countrySelect.value = "";
  citySelect.innerHTML = `<option value="">Select a country first</option>`;
  citySelect.disabled = true;
localStorage.removeItem("weatherCity");
  localStorage.removeItem("sunCity");
  selectedBox.classList.add("hidden");

  countryInfoSection.innerHTML = `
    <div class="country-info-placeholder">
      <div class="placeholder-icon">
        <i class="fa-solid fa-globe"></i>
      </div>
      <p>Select a country to view detailed information</p>
    </div>
  `;

  localStorage.removeItem("holidayCountryCode");
  localStorage.removeItem("holidayCountryName");
  localStorage.removeItem("holidayYear");
  localStorage.removeItem("holidayFlag");

 
  const cards = document.getElementById("holidays-cards");
  const empty = document.getElementById("holidays-empty");
  const selection = document.getElementById("holidays-selection");

  if (cards) cards.classList.add("hidden");
  if (empty) empty.classList.remove("hidden");
  if (selection) selection.innerHTML = "";
});








document.addEventListener("DOMContentLoaded", () => {
  // امسح أي اختيار قديم
  localStorage.removeItem("holidayCountryCode");
  localStorage.removeItem("holidayCountryName");
  localStorage.removeItem("holidayYear");
  localStorage.removeItem("holidayFlag");

  loadCountries();

  selectedBox.classList.add("hidden");
  citySelect.innerHTML = `<option value="">Select a country first</option>`;
  citySelect.disabled = true;

  countryInfoSection.innerHTML = `
    <div class="country-info-placeholder">
      <div class="placeholder-icon">
        <i class="fa-solid fa-globe"></i>
      </div>
      <p>Select a country to view detailed information</p>
    </div>
  `;

  
  initHolidaysView();
});







function initHolidaysView() {
  const code = localStorage.getItem("holidayCountryCode");

  const content = document.getElementById("holidays-content");
  const empty = document.getElementById("holidays-empty");
  const selection = document.getElementById("holidays-selection");


  if (!code) {
    content.innerHTML = "";
    content.classList.add("hidden");

    empty.classList.remove("hidden");
    selection.innerHTML = "";
    return;
  }

 
  empty.classList.add("hidden");
  content.classList.remove("hidden");

  loadHolidays();
}


async function loadHolidays() {
  const code = localStorage.getItem("holidayCountryCode");
  const year = localStorage.getItem("holidayYear");
  const name = localStorage.getItem("holidayCountryName");
  const flag = localStorage.getItem("holidayFlag");

  const selection = document.getElementById("holidays-selection");
  const container = document.getElementById("holidays-content");

  selection.innerHTML = `
    <div class="current-selection-badge">
      <img src="${flag}" class="selection-flag">
      <span>${name}</span>
      <span class="selection-year">${year}</span>
    </div>
  `;

  container.innerHTML = "";

  const res = await fetch(
    `https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`
  );
  const holidays = await res.json();

  holidays.forEach(h => {
    const d = new Date(h.date);
    const id = `${code}-${h.date}`;
    const saved = isPlanSaved(id);
     syncHolidayHearts();

    container.innerHTML += `
      <div class="holiday-card" data-id="${id}">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${d.getDate()}</span>
            <span class="month">${d.toLocaleString("en", { month: "short" })}</span>
          </div>

          <button class="holiday-action-btn save-holiday-btn ${saved ? "saved" : ""}">
            <i class="fa-${saved ? "solid" : "regular"} fa-heart"></i>
          </button>
        </div>

        <h3>${h.localName}</h3>
        <p class="holiday-name">${h.name}</p>

        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i>
            ${d.toLocaleString("en", { weekday: "long" })}
          </span>
          <span class="holiday-type-badge">Public</span>
        </div>
      </div>
    `;
  })
  ;
}


function syncHolidayHearts() {
  document.querySelectorAll(".holiday-card").forEach(card => {
    const id = card.dataset.id;
    const btn = card.querySelector(".save-holiday-btn");

    if (!btn) return;

    if (isPlanSaved(id)) {
      btn.classList.add("saved");
      btn.innerHTML = `<i class="fa-solid fa-heart"></i>`;
    } else {
      btn.classList.remove("saved");
      btn.innerHTML = `<i class="fa-regular fa-heart"></i>`;
    }
  });
}






function getSavedPlans() {
  return JSON.parse(localStorage.getItem("savedPlans")) || [];
}

function savePlan(plan) {
  const plans = getSavedPlans();

  
  if (plans.some(p => p.id === plan.id)) return;

  plans.push(plan);
  localStorage.setItem("savedPlans", JSON.stringify(plans));
}

function removePlan(id) {
  const plans = getSavedPlans().filter(p => p.id !== id);
  localStorage.setItem("savedPlans", JSON.stringify(plans));
}

function clearAllPlans() {
  localStorage.removeItem("savedPlans");
}

function isPlanSaved(id) {
  return getSavedPlans().some(p => p.id === id);
}

document.addEventListener("click", e => {
  const btn = e.target.closest(".save-holiday-btn");
  if (!btn) return;

  const card = btn.closest(".holiday-card");
  const id = card.dataset.id;


  if (isPlanSaved(id)) return;

  const plan = {
    id,
    type: "holiday",
    title: card.querySelector("h3").textContent,
    subtitle: card.querySelector(".holiday-name").textContent,
    meta: card.querySelector(".holiday-day-badge").textContent.trim()
  };

  savePlan(plan);

  btn.classList.add("saved");
  btn.innerHTML = `<i class="fa-solid fa-heart"></i>`;

  updateSavedUI();
});





function updateSavedUI() {
  const plans = getSavedPlans();

  document.getElementById("stat-saved").textContent = plans.length;

  const badge = document.getElementById("plans-count");
  badge.textContent = plans.length;
  badge.classList.toggle("hidden", plans.length === 0);
 updatePlanFilters();   
 
  renderMyPlans();
}


function updatePlanFilters() {
  const plans = getSavedPlans();

  const all = plans.length;
  const holidays = plans.filter(p => p.type === "holiday").length;
  const events = plans.filter(p => p.type === "event").length;
  const longWeekends = plans.filter(p => p.type === "long-weekend").length;

  document.getElementById("filter-all-count").textContent = all;
  document.getElementById("filter-holiday-count").textContent = holidays;
  document.getElementById("filter-event-count").textContent = events;
  document.getElementById("filter-lw-count").textContent = longWeekends;
}




function renderMyPlans() {
  const container = document.getElementById("plans-content");
  if (!container) return;

  const plans = getSavedPlans();

  if (plans.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>No Saved Plans Yet</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";

  plans.forEach(plan => {
    container.innerHTML += `
      <div class="myplan-card">

        <span class="myplan-badge ${plan.type}">
          ${plan.type.toUpperCase()}
        </span>

        <h3 class="myplan-title">${plan.title}</h3>

        <div class="myplan-meta">
          <i class="fa-regular fa-calendar"></i>
          <span>${plan.meta || plan.subtitle}</span>
        </div>

        <div class="myplan-subtitle">
          ${plan.subtitle}
        </div>

        <button class="myplan-remove-btn remove-plan-btn" data-id="${plan.id}">
          <i class="fa-solid fa-trash"></i>
          Remove
        </button>

      </div>
    `;
  });
}






document.addEventListener("click", e => {
  const btn = e.target.closest(".remove-plan-btn");
  if (!btn) return;

  const id = btn.dataset.id;

  Swal.fire({
    icon: "warning",
    title: "Remove Plan?",
    text: "Are you sure you want to remove this plan?",
    showCancelButton: true,
    confirmButtonText: "Yes, remove it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#6b7280"
  }).then(result => {
    if (result.isConfirmed) {
      removePlan(id);
      updateSavedUI();
      syncHolidayHearts();
    }
  });
});




document.getElementById("clear-all-plans-btn").addEventListener("click", () => {
  Swal.fire({
    icon: "warning",
    title: "Clear All Plans?",
    text: "This will permanently delete all your saved plans. This action cannot be undone!",
    showCancelButton: true,
    confirmButtonText: "Yes, clear all!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#ef4444"
  }).then(result => {
    if (result.isConfirmed) {
      localStorage.removeItem("savedPlans");
      updateSavedUI();
    }
  });
});


document.querySelectorAll(".plan-filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".plan-filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    renderMyPlans(btn.dataset.filter);
  });
});








async function loadEvents(city) {
  const content = document.getElementById("events-content");
  const empty = document.getElementById("events-empty");

  content.innerHTML = "";

  try {
    const res = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TICKETMASTER_KEY}&city=${city}&size=12`
    );
    const data = await res.json();

 
    if (!data._embedded || !data._embedded.events?.length) {
      empty.classList.remove("hidden");
      content.classList.add("hidden");
      return;
    }

  
    empty.classList.add("hidden");
    content.classList.remove("hidden");

    data._embedded.events.forEach(event => {
      content.innerHTML += `
        <div class="event-card">
          <div class="event-card-image">
            <img src="${event.images[0].url}">
            <span class="event-card-category">
              ${event.classifications?.[0]?.segment?.name || "Event"}
            </span>
          </div>

          <div class="event-card-body">
            <h3>${event.name}</h3>
            <div class="event-card-info">
              <div>
                <i class="fa-regular fa-calendar"></i>
                ${event.dates.start.localDate}
              </div>
              <div>
                <i class="fa-solid fa-location-dot"></i>
                ${event._embedded.venues[0].name}
              </div>
            </div>
          </div>
        </div>
      `;
    });

  } catch (err) {
    console.error(err);
    empty.classList.remove("hidden");
    content.classList.add("hidden");
  }
}




function initEventsView() {
  const city = localStorage.getItem("eventsCity");
  const content = document.getElementById("events-content");
  const empty = document.getElementById("events-empty");

  if (!city) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
  } else {
    loadEvents(city);
  }
}





document.addEventListener("click", e => {
  const btn = e.target.closest(".save-event-btn, .event-card-save");
  if (!btn) return;

  const card = btn.closest(".event-card");
  const id = btn.dataset.id;

  if (isPlanSaved(id)) return;

  const plan = {
    id,
    type: "event",
    title: card.querySelector("h3").textContent,
    subtitle: card.querySelector(".event-card-category").textContent,
    meta: card.querySelector(".event-card-info").textContent.trim()
  };

  savePlan(plan);
  updateSavedUI();
  syncEventHearts();
});


function syncEventHearts() {
  document.querySelectorAll(".event-card-save").forEach(btn => {
    const id = btn.dataset.id;
    btn.innerHTML = isPlanSaved(id)
      ? `<i class="fa-solid fa-heart"></i>`
      : `<i class="fa-regular fa-heart"></i>`;
  });
}







function initWeatherView() {
  const empty = document.getElementById("weather-empty");
  const content = document.getElementById("weather-content");

  const city = localStorage.getItem("weatherCity");

  if (!city) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
  } else {
    loadWeather(city);
  }
}

exploreBtn.addEventListener("click", async () => {
  const city = citySelect.value;

  if (!city) return;

  localStorage.setItem("weatherCity", city);

  loadWeather(city);
});


async function getCoordinates(city) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
  );
  const data = await res.json();
  return data.results?.[0];
}


async function loadWeather(city) {
  const empty = document.getElementById("weather-empty");
  const content = document.getElementById("weather-content");

  try {
    const location = await getCoordinates(city);
    if (!location) throw "City not found";

    const { latitude, longitude, timezone, name } = location;

   const res = await fetch(
  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,precipitation&daily=temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max&timezone=${encodeURIComponent(timezone)}`
);

if (!res.ok) throw new Error("Weather API failed");



    const data = await res.json();

    empty.classList.add("hidden");
    content.classList.remove("hidden");

    renderWeather(data, name);

  } catch (err) {
    console.error(err);
    empty.classList.remove("hidden");
    content.classList.add("hidden");
  }
}


function renderWeather(data, city) {
  const current = data.current_weather;
  const daily = data.daily;

  document.querySelector(".weather-location span").textContent = city;
  document.querySelector(".weather-time").textContent =
    new Date().toDateString();

  document.querySelector(".temp-value").textContent =
    Math.round(current.temperature);

  document.querySelector(".high").innerHTML =
    `<i class="fa-solid fa-arrow-up"></i> ${Math.round(daily.temperature_2m_max[0])}°`;

  document.querySelector(".low").innerHTML =
    `<i class="fa-solid fa-arrow-down"></i> ${Math.round(daily.temperature_2m_min[0])}°`;

  document.querySelector(".weather-condition").textContent = "Current weather";
  document.querySelector(".detail-icon.humidity")
  .nextElementSibling
  .querySelector(".detail-value")
  .textContent = `${data.hourly.relative_humidity_2m[0]}%`;

  document.querySelector(".detail-icon.wind")
  .nextElementSibling
  .querySelector(".detail-value")
  .textContent = `${current.windspeed} km/h`;

  document.querySelector(".detail-icon.uv")
  .nextElementSibling
  .querySelector(".detail-value")
  .textContent = data.daily.uv_index_max[0];

  document.querySelector(".detail-icon.precip")
  .nextElementSibling
  .querySelector(".detail-value")
  .textContent = `${data.daily.precipitation_probability_max[0]}%`;


const hourlyContainer = document.querySelector(".hourly-scroll");
hourlyContainer.innerHTML = "";

for (let i = 0; i < 8; i++) {
  const temp = Math.round(data.hourly.temperature_2m[i]);
  const time = new Date(data.hourly.time[i]).toLocaleTimeString("en", {
    hour: "numeric"
  });

  hourlyContainer.innerHTML += `
    <div class="hourly-item ${i === 0 ? "now" : ""}">
      <span class="hourly-time">${i === 0 ? "Now" : time}</span>
      <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
      <span class="hourly-temp">${temp}°</span>
    </div>
  `;
}


const forecastContainer = document.querySelector(".forecast-list");
forecastContainer.innerHTML = "";

data.daily.time.forEach((day, i) => {
  const date = new Date(day);
  const max = Math.round(data.daily.temperature_2m_max[i]);
  const min = Math.round(data.daily.temperature_2m_min[i]);

  forecastContainer.innerHTML += `
    <div class="forecast-day ${i === 0 ? "today" : ""}">
      <div class="forecast-day-name">
        <span class="day-label">
          ${i === 0 ? "Today" : date.toLocaleDateString("en", { weekday: "short" })}
        </span>
        <span class="day-date">
          ${date.getDate()} ${date.toLocaleString("en", { month: "short" })}
        </span>
      </div>

      <div class="forecast-icon">
        <i class="fa-solid fa-sun"></i>
      </div>

      <div class="forecast-temps">
        <span class="temp-max">${max}°</span>
        <span class="temp-min">${min}°</span>
      </div>
    </div>
  `;
});


}










function initLongWeekendsView() {
  const code = localStorage.getItem("holidayCountryCode");
  const year = localStorage.getItem("holidayYear");

  const content = document.getElementById("lw-content");

  if (!code || !year) {
    content.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-calendar-xmark"></i></div>
        <h3>No Long Weekends</h3>
        <p>Select a country and year first</p>
      </div>
    `;
    return;
  }

  loadLongWeekends(code, year);
}


async function loadLongWeekends(countryCode, year) {
  const container = document.getElementById("lw-content");
  container.innerHTML = "";

  const res = await fetch(
    `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`
  );

  const weekends = await res.json();

  if (!weekends.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No long weekends found</h3>
      </div>
    `;
    return;
  }

  weekends.forEach((lw, index) => {
    const id = `lw-${countryCode}-${lw.startDate}`;
    const saved = isPlanSaved(id);

    const start = new Date(lw.startDate);
    const end = new Date(lw.endDate);

    container.innerHTML += `
      <div class="lw-card" data-id="${id}">
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i> ${lw.dayCount} Days
          </span>

          <button class="holiday-action-btn save-lw-btn ${saved ? "saved" : ""}">
            <i class="fa-${saved ? "solid" : "regular"} fa-heart"></i>
          </button>
        </div>

        <h3>Long Weekend #${index + 1}</h3>

        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i>
          ${start.toDateString()} - ${end.toDateString()}
        </div>

        <div class="lw-info-box ${lw.needBridgeDay ? "warning" : "success"}">
          <i class="fa-solid ${
            lw.needBridgeDay ? "fa-info-circle" : "fa-check-circle"
          }"></i>
          ${lw.needBridgeDay
            ? "Requires taking a bridge day off"
            : "No extra days off needed"}
        </div>
      </div>
    `;
  });

  syncLongWeekendHearts();
}



document.addEventListener("click", e => {
  const btn = e.target.closest(".save-lw-btn");
  if (!btn) return;

  const card = btn.closest(".lw-card");
  const id = card.dataset.id;

  if (isPlanSaved(id)) return;

  const plan = {
    id,
    type: "long-weekend",
    title: card.querySelector("h3").textContent,
    subtitle: "Long Weekend",
    meta: card.querySelector(".lw-dates").textContent.trim()
  };

  savePlan(plan);

  btn.classList.add("saved");
  btn.innerHTML = `<i class="fa-solid fa-heart"></i>`;

  updateSavedUI();
});



function syncLongWeekendHearts() {
  document.querySelectorAll(".lw-card").forEach(card => {
    const id = card.dataset.id;
    const btn = card.querySelector(".save-lw-btn");

    if (!btn) return;

    if (isPlanSaved(id)) {
      btn.classList.add("saved");
      btn.innerHTML = `<i class="fa-solid fa-heart"></i>`;
    } else {
      btn.classList.remove("saved");
      btn.innerHTML = `<i class="fa-regular fa-heart"></i>`;
    }
  });
}





function initCurrencyView() {
  if (currencyLoaded) return;

  currencyLoaded = true;
  loadExchangeRates();
}




const API_KEY = "c3ae5459d6673d99e02a8e72";


async function loadExchangeRates() {
  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`
    );
    const data = await res.json();

    if (data.result !== "success") throw "API Error";

    exchangeRates = data.conversion_rates;

    populateCurrencySelects();
    renderQuickConvert();
    convertCurrency();

  } catch (err) {
    console.error("Currency error", err);
  }
}

function populateCurrencySelects() {
  const currencies = Object.keys(exchangeRates);

  fromSelect.innerHTML = "";
  toSelect.innerHTML = "";

  currencies.forEach(code => {
    const opt1 = document.createElement("option");
    opt1.value = code;
    opt1.textContent = code;
    fromSelect.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = code;
    opt2.textContent = code;
    toSelect.appendChild(opt2);
  });

  fromSelect.value = "USD";
  toSelect.value = "EGP";
}



function convertCurrency() {
  if (!exchangeRates || Object.keys(exchangeRates).length === 0) {
    console.warn("Rates not loaded yet");
    return;
  }

  const amount = parseFloat(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (!amount || !exchangeRates[from] || !exchangeRates[to]) return;

  const result = (amount / exchangeRates[from]) * exchangeRates[to];

  resultBox.querySelector(".conversion-from .amount").textContent =
    amount.toFixed(2);
  resultBox.querySelector(".conversion-from .currency-code").textContent = from;

  resultBox.querySelector(".conversion-to .amount").textContent =
    result.toLocaleString(undefined, { minimumFractionDigits: 2 });
  resultBox.querySelector(".conversion-to .currency-code").textContent = to;

  resultBox.querySelector(".exchange-rate-info p").textContent =
    `1 ${from} = ${(exchangeRates[to] / exchangeRates[from]).toFixed(4)} ${to}`;

  resultBox.querySelector(".exchange-rate-info small").textContent =
    `Last updated: ${new Date().toDateString()}`;
}



convertBtn.addEventListener("click", convertCurrency);


swapBtn.addEventListener("click", () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
  convertCurrency();
});


function renderQuickConvert() {
  const popular = ["EUR", "GBP", "EGP", "AED", "SAR", "JPY", "CAD", "INR"];
  const base = fromSelect.value;
  const amount = parseFloat(amountInput.value) || 1;

  popularContainer.innerHTML = "";

  popular.forEach(code => {
    if (!exchangeRates[code] || !exchangeRates[base]) return;

    const rate = (exchangeRates[code] / exchangeRates[base]) * amount;

    popularContainer.innerHTML += `
      <div class="popular-currency-card">
        <div class="info">
          <div class="code">${code}</div>
          <div class="name">${code}</div>
        </div>
        <div class="rate">${rate.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}</div>
      </div>
    `;
  });
}



fromSelect.addEventListener("change", () => {
  convertCurrency();
  renderQuickConvert();
});


amountInput.addEventListener("input", () => {
  convertCurrency();
  renderQuickConvert();
});

function initSunTimesView() {
  const empty = document.getElementById("sun-times-empty");
  const content = document.getElementById("sun-times-content");
  const selection = document.getElementById("sun-times-selection");

  const city = localStorage.getItem("sunCity");

  if (!city) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
    selection.classList.add("hidden");
    return;
  }

  empty.classList.add("hidden");
  content.classList.remove("hidden");
  selection.classList.remove("hidden");

  loadSunTimes(city);
}




async function loadSunTimes(city) {
  try {
    const location = await getCoordinates(city);
    if (!location) throw "Location not found";

    const { latitude, longitude, name, country_code } = location;

    const res = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&formatted=0`
    );
    const data = await res.json();

    if (data.status !== "OK") throw "Sun API Error";

    renderSunTimes(data.results, name, country_code);
  } catch (err) {
    console.error("Sun Times Error:", err);
  }
}

function formatTime(time) {
  return new Date(time).toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function renderSunTimes(sun, city, countryCode) {
 
  document.querySelector(".sun-location h2").innerHTML =
    `<i class="fa-solid fa-location-dot"></i> ${city}`;

  document.querySelector(".selection-city").textContent = `• ${city}`;
  document.querySelector(".selection-flag").src =
    `https://flagcdn.com/w40/${countryCode}.png`;

  document.getElementById("sun-times-selection")
    .classList.remove("hidden")

 
  document.querySelector(".sun-time-card.dawn .time").textContent =
    formatTime(sun.civil_twilight_begin);

  document.querySelector(".sun-time-card.sunrise .time").textContent =
    formatTime(sun.sunrise);

  document.querySelector(".sun-time-card.noon .time").textContent =
    formatTime(sun.solar_noon);

  document.querySelector(".sun-time-card.sunset .time").textContent =
    formatTime(sun.sunset);

  document.querySelector(".sun-time-card.dusk .time").textContent =
    formatTime(sun.civil_twilight_end);

  
  const totalSeconds = sun.day_length;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  document.querySelector(".sun-time-card.daylight .time").textContent =
    `${hours}h ${minutes}m`;


  const percent = ((totalSeconds / 86400) * 100).toFixed(1);
  document.querySelector(".day-progress-fill").style.width = `${percent}%`;

  const stats = document.querySelectorAll(".day-stat .value");
  stats[0].textContent = `${hours}h ${minutes}m`;
  stats[1].textContent = `${percent}%`;
  stats[2].textContent =
    `${24 - hours - (minutes > 0 ? 1 : 0)}h ${60 - minutes}m`;
}



