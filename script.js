const checkPriceBtn = document.getElementById("checkPriceBtn");
const resultsDiv = document.getElementById("results");
const savedFlightsDiv = document.getElementById("savedFlights");

let savedFlights = JSON.parse(localStorage.getItem("savedFlights")) || [];

function renderSavedFlights() {
  if (savedFlights.length === 0) {
    savedFlightsDiv.innerHTML = "<p>No saved flights yet.</p>";
    return;
  }

  savedFlightsDiv.innerHTML = savedFlights.map((f, index) => `
    <div class="flight">
      <p><strong>Flight:</strong> ${f.airline} (${f.flightNumber})</p>
      <p><strong>From:</strong> ${f.departureAirport} (${f.departureCode})</p>
      <p><strong>To:</strong> ${f.arrivalAirport} (${f.arrivalCode})</p>
      <p><strong>Status:</strong> ${f.status}</p>
      <button onclick="removeSavedFlight(${index})">❌ Remove</button>
    </div>
  `).join("");
}

function saveFlight(flight) {
  savedFlights.push(flight);
  localStorage.setItem("savedFlights", JSON.stringify(savedFlights));
  renderSavedFlights();
}

function removeSavedFlight(index) {
  savedFlights.splice(index, 1);
  localStorage.setItem("savedFlights", JSON.stringify(savedFlights));
  renderSavedFlights();
}

checkPriceBtn.addEventListener("click", async () => {
  const origin = document.getElementById("origin").value.trim();
  const destination = document.getElementById("destination").value.trim();

  if (!origin || !destination) {
    resultsDiv.innerHTML =
      "<p>Please enter both origin and destination airport codes.</p>";
    return;
  }

  const url = `http://api.aviationstack.com/v1/flights?access_key=7932f203aa2dfc6d98bd01614327c3cb&dep_iata=${origin}&arr_iata=${destination}&limit=5`;

  try {
    resultsDiv.innerHTML = "<p>Loading flights...</p>";

    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.data || data.data.length === 0) {
      resultsDiv.innerHTML = "<p>No flights found for this route.</p>";
      return;
    }

    resultsDiv.innerHTML = data.data
      .map(
        (flight) => {
          const flightData = {
            airline: flight.airline?.name || "Unknown",
            flightNumber: flight.flight?.iata || "N/A",
            departureAirport: flight.departure?.airport || "Unknown",
            departureCode: flight.departure?.iata || "N/A",
            arrivalAirport: flight.arrival?.airport || "Unknown",
            arrivalCode: flight.arrival?.iata || "N/A",
            status: flight.flight_status || "Unknown"
          };

          return `
            <div class="flight">
              <p><strong>Flight:</strong> ${flightData.airline} (${flightData.flightNumber})</p>
              <p><strong>From:</strong> ${flightData.departureAirport} (${flightData.departureCode})</p>
              <p><strong>To:</strong> ${flightData.arrivalAirport} (${flightData.arrivalCode})</p>
              <p><strong>Status:</strong> ${flightData.status}</p>
              <button class="save-btn" onclick='saveFlight(${JSON.stringify(flightData)})'>⭐ Save</button>
            </div>
          `;
        }
      )
      .join("");
  } catch (error) {
    console.error(error);
    resultsDiv.innerHTML =
      "<p>Error fetching flights. Try again later.</p>";
  }
});

// Initial render of saved flights
renderSavedFlights();

