let map = null;
let userMarker = null;
let lotMarkers = [];

window.onload = async function () {
  // Create the map centered on UMD College Park so the lots are always in view
  map = L.map("campus-map").setView([38.9897, -76.9426], 15);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  // Load and draw the red UMD parking lot pins right away
  const lots = await getParkingLots();
  addParkingPins(lots);

  // Ask for the user's location and drop the user pin
  askForUserLocation();
};

function addParkingPins(lots) {
  for (let i = 0; i < lotMarkers.length; i++) {
    map.removeLayer(lotMarkers[i]);
  }
  lotMarkers = [];

  const parkingIcon = L.divIcon({
    className: "",
    html: '<div class="pin-parking">P</div>',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

  for (let i = 0; i < lots.length; i++) {
    const lot = lots[i];

    const marker = L.marker([lot.lat, lot.lng], { icon: parkingIcon }).addTo(map);
    marker.bindPopup(
      "<strong>" + lot.name + "</strong><br>" +
      lot.address + "<br>" +
      lot.available_spots + " / " + lot.total_spots + " spaces open<br>" +
      '<a href="directions.html#' + lot.id + '">Get driving directions</a>'
    );

    lotMarkers.push(marker);
  }
}

function askForUserLocation() {
  const statusEl = document.getElementById("location-status");
  if (statusEl) {
    statusEl.textContent = "Please allow location access in your browser...";
  }

  getUserLocation(function (lat, lng, isFallback) {
    if (userMarker !== null) {
      map.removeLayer(userMarker);
    }

    const userIcon = L.divIcon({
      className: "",
      html: '<div class="pin-user"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map);

    if (isFallback) {
      if (statusEl) {
        statusEl.textContent = "Location unavailable — showing UMD Campus.";
      }
      userMarker.bindPopup("<strong>UMD Campus</strong>");
    } else {
      if (statusEl) {
        statusEl.textContent = "Showing your location pin and UMD parking lots.";
      }
      userMarker.bindPopup("<strong>You are here</strong>");
    }
  });
}