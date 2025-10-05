const checkPriceBtn = document.getElementById("checkPriceBtn");
const resultsDiv = document.getElementById("results");
const savedFlightsDiv = document.getElementById("savedFlights");
const originInput = document.getElementById("origin");
const destinationInput = document.getElementById("destination");
const originResults = document.getElementById("originResults");
const destinationResults = document.getElementById("destinationResults");
const passengersInput = document.getElementById("passengers");
const minusPassenger = document.getElementById("minusPassenger");
const plusPassenger = document.getElementById("plusPassenger");

let savedFlights = JSON.parse(localStorage.getItem("savedFlights")) || [];

// Render saved flights
function renderSavedFlights() {
  if (savedFlights.length === 0) { savedFlightsDiv.innerHTML="<p>No saved flights yet.</p>"; return; }
  savedFlightsDiv.innerHTML = savedFlights.map((f,index)=>`
    <div class="flight ${f.status.toLowerCase()}">
      <p><strong>Flight:</strong> ${f.airline} (${f.flightNumber})</p>
      <p><strong>From:</strong> ${f.departureAirport} (${f.departureCode})</p>
      <p><strong>To:</strong> ${f.arrivalAirport} (${f.arrivalCode})</p>
      <p><strong>Status:</strong> ${f.status}</p>
      <button onclick="removeSavedFlight(${index})">❌ Remove</button>
    </div>
  `).join("");
}
function saveFlight(flight) { savedFlights.push(flight); localStorage.setItem("savedFlights", JSON.stringify(savedFlights)); renderSavedFlights(); }
function removeSavedFlight(index) { savedFlights.splice(index,1); localStorage.setItem("savedFlights", JSON.stringify(savedFlights)); renderSavedFlights(); }

renderSavedFlights();

// Passenger selector
minusPassenger.onclick = ()=>{if(passengersInput.value>1) passengersInput.value--;}
plusPassenger.onclick = ()=>{if(passengersInput.value<10) passengersInput.value++;}

// Autocomplete function
function setupAutocomplete(input, resultsDiv){
  input.addEventListener("input", () => {
    const query = input.value.toLowerCase();
    resultsDiv.innerHTML = '';
    if(!query) return;
    const matches = airports.filter(a=>
      a.name.toLowerCase().includes(query)||
      a.city.toLowerCase().includes(query)||
      a.iata.toLowerCase().includes(query)
    ).slice(0,10);
    matches.forEach(a=>{
      const div = document.createElement("div");
      div.textContent = `${a.name} (${a.iata}) - ${a.city}, ${a.country}`;
      div.onclick = ()=>{input.value=a.iata; resultsDiv.innerHTML='';};
      resultsDiv.appendChild(div);
    });
  });
}

setupAutocomplete(originInput, originResults);
setupAutocomplete(destinationInput, destinationResults);

// Check Flights Button
checkPriceBtn.addEventListener("click", async () => {
  const origin = originInput.value.trim();
  const destination = destinationInput.value.trim();
  if(!origin||!destination){resultsDiv.innerHTML="<p>Please enter both origin and destination airport codes.</p>"; return;}
  
  const url = `http://api.aviationstack.com/v1/flights?access_key=7932f203aa2dfc6d98bd01614327c3cb&dep_iata=${origin}&arr_iata=${destination}&limit=5`;

  try {
    resultsDiv.innerHTML="<p>Loading flights...</p>";
    const response = await fetch(url);
    const data = await response.json();
    if(!data||!data.data||data.data.length===0){resultsDiv.innerHTML="<p>No flights found for this route.</p>"; return;}
    
    resultsDiv.innerHTML = data.data.map(f=>{
      const flightData = {
        airline: f.airline?.name||"Unknown",
        flightNumber: f.flight?.iata||"N/A",
        departureAirport: f.departure?.airport||"Unknown",
        departureCode: f.departure?.iata||"N/A",
        arrivalAirport: f.arrival?.airport||"Unknown",
        arrivalCode: f.arrival?.iata||"N/A",
        status: f.flight_status||"Unknown"
      };
      return `<div class="flight ${flightData.status.toLowerCase()}">
        <p><strong>Flight:</strong> ${flightData.airline} (${flightData.flightNumber})</p>
        <p><strong>From:</strong> ${flightData.departureAirport} (${flightData.departureCode})</p>
        <p><strong>To:</strong> ${flightData.arrivalAirport} (${flightData.arrivalCode})</p>
        <p><strong>Status:</strong> ${flightData.status}</p>
        <button class="save-btn" onclick='saveFlight(${JSON.stringify(flightData)})'>⭐ Save</button>
      </div>`;
    }).join("");
  } catch(error){
    console.error(error);
    resultsDiv.innerHTML="<p>Error fetching flights. Try again later.</p>";
  }
});
const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/getPrice", async (req, res) => {
  console.log("Received query:", req.query);

  const { source, destination, date, limit = "20" } = req.query;

  if (!source || !destination) {
    return res
      .status(400)
      .json({ error: "Missing required parameters: source and destination" });
  }

  const url = "http://api.aviationstack.com/v1/flights";

  try {
    const response = await axios.get(url, {
      params: {
        access_key: "7932f203aa2dfc6d98bd01614327c3cb",
        dep_iata: source,
        arr_iata: destination,
        limit,
      },
    });

    const flights = (response.data?.data || []).map((flight) => ({
      airline: flight.airline?.name || "Unknown",
      flightNumber: flight.flight?.iata || "N/A",
      departureAirport: flight.departure?.airport || "Unknown",
      departureCode: flight.departure?.iata || "N/A",
      departureTime:
        flight.departure?.estimated || flight.departure?.scheduled,
      arrivalAirport: flight.arrival?.airport || "Unknown",
      arrivalCode: flight.arrival?.iata || "N/A",
      arrivalTime: flight.arrival?.estimated || flight.arrival?.scheduled,
      status: flight.flight_status || "Unknown",
    }));

    res.json({ flights });
  } catch (err) {
    console.error(
      "Error fetching data from AviationStack API:",
      err.response?.data || err.message
    );
    res
      .status(500)
      .json({ error: "Failed to fetch data from AviationStack API" });
  }
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

