let routeMap = null;
let routeLine = null;
let routeMarkers = [];

window.onload = showRoute;
window.addEventListener("hashchange", showRoute);

async function showRoute() {
  const statusEl = document.getElementById("route-status");
  const titleEl = document.getElementById("route-title");
  const summaryEl = document.getElementById("route-summary");
  const stepsEl = document.getElementById("route-steps");

  // The lot id comes from the URL, e.g. directions.html#lot-1b
  const lotId = window.location.hash.replace("#", "");

  const lots = await getParkingLots();
  let lot = null;
  for (let i = 0; i < lots.length; i++) {
    if (lots[i].id === lotId) {
      lot = lots[i];
    }
  }

  if (lot === null) {
    statusEl.innerHTML = 'No lot selected. <a href="home.html" class="text-link">Pick one on the Home page</a>.';
    return;
  }

  titleEl.textContent = "Directions to " + lot.name;
  statusEl.textContent = "Getting your location...";
  stepsEl.innerHTML = "";
  summaryEl.textContent = "";

  getUserLocation(async function (userLat, userLng, isFallback) {
    setupRouteMap(userLat, userLng, lot);

    try {
      // OSRM wants longitude first, then latitude
      const url = "https://router.project-osrm.org/route/v1/driving/" +
        userLng + "," + userLat + ";" + lot.lng + "," + lot.lat +
        "?overview=full&geometries=geojson&steps=true";

      const response = await fetch(url);
      const data = await response.json();

      if (data.code !== "Ok" || data.routes.length === 0) {
        throw new Error("No route found");
      }

      const route = data.routes[0];
      drawRoute(route, userLat, userLng, lot);

      summaryEl.textContent =
        formatMiles(route.distance) + " · " + formatMinutes(route.duration) +
        " · " + lot.available_spots + " / " + lot.total_spots + " spaces open";

      const steps = route.legs[0].steps;
      for (let i = 0; i < steps.length; i++) {
        const li = document.createElement("li");
        li.textContent = stepToText(steps[i], lot.name) +
          (steps[i].distance > 0 ? " (" + formatMiles(steps[i].distance) + ")" : "");
        stepsEl.appendChild(li);
      }

      if (isFallback) {
        statusEl.textContent = "Location unavailable — route starts from the UMD campus center.";
      } else {
        statusEl.textContent = "Route from your current location.";
      }
    } catch (err) {
      console.error("Routing failed:", err);
      statusEl.textContent = "Could not load directions right now. Please try again.";
    }
  });
}

function setupRouteMap(userLat, userLng, lot) {
  if (routeMap === null) {
    routeMap = L.map("route-map").setView([lot.lat, lot.lng], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(routeMap);
  }

  // Clear anything from a previous route
  if (routeLine !== null) {
    routeMap.removeLayer(routeLine);
    routeLine = null;
  }
  for (let i = 0; i < routeMarkers.length; i++) {
    routeMap.removeLayer(routeMarkers[i]);
  }
  routeMarkers = [];
}

function drawRoute(route, userLat, userLng, lot) {
  // GeoJSON is [lng, lat]; Leaflet wants [lat, lng]
  const points = [];
  const coords = route.geometry.coordinates;
  for (let i = 0; i < coords.length; i++) {
    points.push([coords[i][1], coords[i][0]]);
  }

  routeLine = L.polyline(points, { color: "#e21833", weight: 5 }).addTo(routeMap);

  const userIcon = L.divIcon({
    className: "",
    html: '<div class="pin-user"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
  const parkingIcon = L.divIcon({
    className: "",
    html: '<div class="pin-parking">P</div>',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

  routeMarkers.push(L.marker([userLat, userLng], { icon: userIcon }).addTo(routeMap));
  routeMarkers.push(
    L.marker([lot.lat, lot.lng], { icon: parkingIcon })
      .addTo(routeMap)
      .bindPopup("<strong>" + lot.name + "</strong>")
  );

  routeMap.fitBounds(routeLine.getBounds(), { padding: [30, 30] });
}

function compassDirection(bearing) {
  const names = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
  return names[Math.round(bearing / 45) % 8];
}

function stepToText(step, lotName) {
  const type = step.maneuver.type;
  const modifier = step.maneuver.modifier || "";
  const road = step.name ? step.name : "the road";

  if (type === "depart") {
    return "Head " + compassDirection(step.maneuver.bearing_after) + " on " + road;
  }
  if (type === "arrive") {
    return "Arrive at " + lotName + (modifier ? ", on your " + modifier.replace("slight ", "").replace("sharp ", "") : "");
  }
  if (type === "roundabout" || type === "rotary") {
    return "Enter the roundabout and take exit " + (step.maneuver.exit || "") + " onto " + road;
  }
  if (type === "turn" || type === "end of road" || type === "fork" || type === "off ramp" || type === "on ramp") {
    return "Turn " + modifier + " onto " + road;
  }
  if (type === "merge") {
    return "Merge onto " + road;
  }
  return "Continue on " + road;
}