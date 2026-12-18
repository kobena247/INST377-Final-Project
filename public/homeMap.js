let map = null;
let userMarker = null;
let lotMarkers = [];
let allLots = [];

window.onload = async function () {
  map = L.map("campus-map").setView([38.9897, -76.9426], 15);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  allLots = await getParkingLots();
  addParkingPins(allLots);

  // Show the list right away using the default campus location,
  // then re-rank once we know where the user actually is
  renderLotList(allLots, DEFAULT_LAT, DEFAULT_LNG);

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
      '<a href="directions.html#' + lot.id + '">Get directions</a>'
    );

    lotMarkers.push(marker);
  }
}

// Straight-line distance in miles between two coordinates
function distanceMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const toRad = function (deg) { return deg * Math.PI / 180; };
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderLotList(lots, userLat, userLng) {
  const listEl = document.getElementById("lot-list");
  if (!listEl) {
    return;
  }

  // Only lots with open spots, each tagged with its distance from the user
  const ranked = [];
  for (let i = 0; i < lots.length; i++) {
    if (lots[i].available_spots > 0) {
      ranked.push({
        lot: lots[i],
        miles: distanceMiles(userLat, userLng, lots[i].lat, lots[i].lng)
      });
    }
  }

  ranked.sort(function (a, b) { return a.miles - b.miles; });
  const closest = ranked.slice(0, 3);

  listEl.innerHTML = "";

  if (closest.length === 0) {
    listEl.innerHTML = "<p>No lots with open spaces right now.</p>";
    return;
  }

  for (let i = 0; i < closest.length; i++) {
    const lot = closest[i].lot;
    // Estimate: walking about 3 mph = 20 minutes per mile
    let walkMinutes = Math.round(closest[i].miles * 20);
    if (walkMinutes < 1) {
      walkMinutes = 1;
    }

    const item = document.createElement("div");
    item.className = "lot-item";
    item.innerHTML =
      '<div class="lot-header">' +
        '<span><span class="rank-badge">' + (i + 1) + '</span><strong>' + lot.name + '</strong></span>' +
        '<span class="walk-time">~' + walkMinutes + ' min walk</span>' +
      '</div>' +
      '<p>' + lot.address + ' - ' + lot.access_label + '</p>' +
      '<p><strong>' + lot.available_spots + ' spaces available</strong></p>' +
      '<a href="directions.html#' + lot.id + '" class="text-link">View directions</a>';

    listEl.appendChild(item);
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

    // Re-rank the sidebar based on where the user actually is
    renderLotList(allLots, lat, lng);
  });
}