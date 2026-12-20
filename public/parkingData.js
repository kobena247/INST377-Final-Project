/*Sharing Location & Parking Data (SupaBase) */
const DEFAULT_LAT = 38.9869;
const DEFAULT_LNG = -76.9426;

/* Test until Supabase backend is setup */
/* Replacing later with Supabase calling for Parking Lot Information */
const FALLBACK_PARKING_LOTS = [
    {
        id: "lot-1b",
        name: "Lot 1B",
        address: "7751 Alumni Dr",
        type: "student",
        access_label: "Student / Permit parking",
        lat: 38.9862,
        lng: -76.9494,
        available_spots: 23,
        total_spots: 120
    },
    {
        id: "lot-9b",
        name: "Lot 9B",
        address: "8500 Paint Branch Dr",
        type: "student",
        access_label: "Student / Permit parking",
        lat: 38.9943,
        lng: -76.9392,
        available_spots: 11,
        total_spots: 85
    },
    {
        id: "terrapin-trail-garage",
        name: "Terrapin Trail Garage",
        address: "4155 Terrapin Trail",
        type: "visitor",
        access_label: "Student & Visitor garage",
        lat: 38.9950,
        lng: -76.9434,
        available_spots: 42,
        total_spots: 250
    },
    {
        id: "mowatt-lane-garage",
        name: "Mowatt Lane Garage",
        address: "7591 Mowatt Ln",
        type: "visitor",
        access_label: "Visitor & Permit garage",
        lat: 38.9818,
        lng: -76.9456,
        available_spots: 64,
        total_spots: 1628
    },
    {
        id: "lot-4b",
        name: "Lot 4B",
        address: "4252 Terrapin Trail",
        type: "student",
        access_label: "Student / Permit parking",
        lat: 38.9970,
        lng: -76.9411,
        available_spots: 18,
        total_spots: 140
    },
    {
        id: "lot-11b",
        name: "Lot 11B",
        address: "8483 Paint Branch Dr",
        type: "student",
        access_label: "Student / Permit parking",
        lat: 38.9938,
        lng: -76.9362,
        available_spots: 15,
        total_spots: 110
    },
    {
        id: "lot-l",
        name: "Lot L (Regents Dr)",
        address: "7805 Regents Dr",
        type: "visitor",
        access_label: "Permit & Visitor area",
        lat: 38.9856,
        lng: -76.9391,
        available_spots: 9,
        total_spots: 60
    }
];

let usingFallbackData = false;

async function getParkingLots() {
    try {
        const response = await fetch("/api/parking-lots");
        if (!response.ok) {
            throw new Error("API returned " + response.status);
        }
        const lots = await response.json();
        if (lots.length === 0) {
            usingFallbackData = true;
            return FALLBACK_PARKING_LOTS;
        }
        usingFallbackData = false;
        return lots;
    } catch (err) {
        console.error("Could not load parking lots, using fallback:", err);
        usingFallbackData = true;
        return FALLBACK_PARKING_LOTS;
    }
}

function getUserLocation(done) {
    if (!navigator.geolocation) {
        done(DEFAULT_LAT, DEFAULT_LNG, true);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            done(position.coords.latitude, position.coords.longitude, false);
        },
    function () {
        done(DEFAULT_LAT, DEFAULT_LNG, true);
    }
  );
}

function formatMiles(meters) {
    const miles = meters * 0.000621371;
    return miles.toFixed(2) + " mi";
}

function formatMinutes(seconds) {
    let minutes = Math.round(seconds / 60);
    if (minutes < 1) {
        minutes = 1;
    }
    return minutes + " min drive";
}