let map = null;
let userMarker = null;
let lotMarkers = [];
let allLots = [];
let currentLat = DEFAULT_LAT;
let currentLng = DEFAULT_LNG;

window.onload = async function () {
  map = L.map("campus-map").setView([38.9897, -76.9426], 15);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  allLots = await getParkingLots();

  setupSearch();
  refreshList();

  askForUserLocation();
};

function setupSearch() {
  const form = document.getElementById("search-form");
  const input = document.getElementById("lot-search");

  if (!form || !input) {
    return;
  }

  // Pressing Enter or clicking Search filters without leaving the page
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    refreshList();
  });

  // Also filter live as the user types
  input.addEventListener("input", refreshList);
}

// Re-draws the sidebar list and the map pins for the current search text
function refreshList() {
  const input = document.getElementById("lot-search");
  const query = input ? input.value.trim().toLowerCase() : "";

  const results = getResults(allLots, currentLat, currentLng, query);

  renderLotList(results, query);

  // With a search, show only matching pins; otherwise show every lot
  if (query === "") {
    addParkingPins(allLots);
  } else {
    const matchedLots = [];
    for (let i = 0; i < results.length; i++) {
      matchedLots.push(results[i].lot);
    }
    addParkingPins(matchedLots);
    fitMapToLots(matchedLots);
  }
}

// Returns [{ lot, miles }] sorted by distance from the user
function getResults(lots, userLat, userLng, query) {
  const results = [];

  for (let i = 0; i < lots.length; i++) {
    const lot = lots[i];

    if (query === "") {
      // No search: only lots that currently have open spaces
      if (lot.available_spots <= 0) {
        continue;
      }
    } else {
      // Search: match against name, address, type and permit label
      const searchable = (
        lot.name + " " + lot.address + " " + lot.type + " " + lot.access_label
      ).toLowerCase();

      if (searchable.indexOf(query) === -1) {
        continue;
      }
    }

    results.push({
      lot: lot,
      miles: distanceMiles(userLat, userLng, lot.lat, lot.lng)
    });
  }

  results.sort(function (a, b) { return a.miles - b.miles; });

  if (query === "") {
    return results.slice(0, 3);
  }
  return results;
}

function renderLotList(results, query) {
  const listEl = document.getElementById("lot-list");
  const headingEl = document.getElementById("list-heading");
  if (!listEl) {
    return;
  }

  if (headingEl) {
    headingEl.textContent = query === ""
      ? "Nearby Parking"
      : "Search Results (" + results.length + ")";
  }

  listEl.innerHTML = "";

  if (results.length === 0) {
    const message = document.createElement("p");
    if (query === "") {
      message.textContent = "No lots with open spaces right now.";
    } else {
      message.textContent = 'No parking lots match "' + query + '". Try a lot name, street, or "garage".';
    }
    listEl.appendChild(message);
    return;
  }

  for (let i = 0; i < results.length; i++) {
    const lot = results[i].lot;

    // Estimate: walking about 3 mph = 20 minutes per mile
    let walkMinutes = Math.round(results[i].miles * 20);
    if (walkMinutes < 1) {
      walkMinutes = 1;
    }

    const spaces = lot.available_spots > 0
      ? lot.available_spots + " spaces available"
      : "Lot full right now";

    const item = document.createElement("div");
    item.className = "lot-item";
    item.innerHTML =
      '<div class="lot-header">' +
        '<span><span class="rank-badge">' + (i + 1) + '</span><strong>' + lot.name + '</strong></span>' +
        '<span class="walk-time">~' + walkMinutes + ' min walk</span>' +
      '</div>' +
      '<p>' + lot.address + ' - ' + lot.access_label + '</p>' +
      '<p><strong>' + spaces + '</strong></p>' +
      '<a href="directions.html#' + lot.id + '" class="text-link">Get directions</a>';

    listEl.appendChild(item);
  }
}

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

// Zooms the map so every matching lot is visible
function fitMapToLots(lots) {
  if (lots.length === 0) {
    return;
  }

  if (lots.length === 1) {
    map.setView([lots[0].lat, lots[0].lng], 17);
    return;
  }

  const points = [];
  for (let i = 0; i < lots.length; i++) {
    points.push([lots[i].lat, lots[i].lng]);
  }
  map.fitBounds(points, { padding: [40, 40] });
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

function askForUserLocation() {
  const statusEl = document.getElementById("location-status");
  if (statusEl) {
    statusEl.textContent = "Please allow location access in your browser...";
  }

  getUserLocation(function (lat, lng, isFallback) {
    if (userMarker !== null) {
      map.removeLayer(userMarker);
    }

    currentLat = lat;
    currentLng = lng;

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

    // Re-rank results based on where the user actually is
    refreshList();
  });
}