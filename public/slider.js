const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";


/* update with supabase later */
const FALLBACK_SLIDER_LOTS = [
    {
        id: "lot-1b",
        name: "Lot 1B",
        address: "7751 Alumni Dr",
        access_label: "Student / Permit parking",
        available_spots: 23,
        total_spots: 120,
        notes: "Unrestricted after 4:00 PM on weekdays and on weekends.",
        image_url: "images/lot-1b.png"
    },
    {
        id: "lot-9b",
        name: "Lot 9B",
        address: "8500 Paint Branch Dr",
        access_label: "Student / Permit parking",
        available_spots: 11,
        total_spots: 85,
        notes: "Located near Paint Branch Drive and Regents Drive Garage.",
        image_url: "images/lot-9b.png"
    },
    {
        id: "terrapin-trail-garage",
        name: "Terrapin Trail Garage",
        address: "4155 Terrapin Trail",
        access_label: "Student & Visitor garage",
        available_spots: 42,
        total_spots: 250,
        notes: "Covered parking close to XFINITY Center and Campus Recreation.",
        image_url: "images/terrapin-trail-garage.png"
    },
    {
        id: "mowatt-lane-garage",
        name: "Mowatt Lane Garage",
        address: "7591 Mowatt Ln",
        access_label: "Visitor & Permit garage",
        available_spots: 64,
        total_spots: 1628,
        notes: "Hourly visitor pay stations available on south campus.",
        image_url: "images/mowatt-lane-garage.png"
    }
];

let sliderLots = [];
let currentIndex = 0;

window.onload = async function () {
    document.getElementById("prev-btn").onclick = prevSlide;
    document.getElementById("next-btn").onclick = nextSlide;

    sliderLots = await loadLotsFromSupabase();

    if (sliderLots.length > 0) {
        showSlide(0);
    }
};

// Fetch parking lot pictures and details from Supabase
async function loadLotsFromSupabase() {
    const statusEl = document.getElementById("slider-status");

    if (
        // UPDATE LATER
        SUPABASE_URL === "" ||
        SUPABASE_ANON_KEY === "" ||
        typeof window.supabase === "undefined"
    ) {
        statusEl.textContent = "Showing sample lot data (add your Supabase URL and key in js/aboutSlider.js for live data).";
        return FALLBACK_SLIDER_LOTS;
    }

    try {
        const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
        );

        const result = await supabaseClient
        .from("parking_lots")
        .select("id, name, address, access_label, available_spots, total_spots, notes, image_url")
        .order("name", { ascending: true });

        if (result.error || !result.data || result.data.length === 0) {
        statusEl.textContent = "Could not load Supabase records — showing sample lot data.";
        return FALLBACK_SLIDER_LOTS;
        }

        statusEl.textContent = "Live parking lot data loaded from Supabase.";
        return result.data;
    } catch (err) {
        statusEl.textContent = "Unable to connect to Supabase — showing sample lot data.";
        return FALLBACK_SLIDER_LOTS;
    }
}

// Update the picture and the Supabase data below it
function showSlide(index) {
    currentIndex = index;
    const lot = sliderLots[currentIndex];

    const imgEl = document.getElementById("slider-image");
    imgEl.src = lot.image_url;
    imgEl.alt = lot.name + " at University of Maryland";

    document.getElementById("slider-counter").textContent =
        (currentIndex + 1) + " / " + sliderLots.length;

    document.getElementById("lot-name").textContent = lot.name;
    document.getElementById("lot-spots").textContent = lot.available_spots + " open";
    document.getElementById("lot-address").textContent = lot.address;
    document.getElementById("lot-access").textContent = lot.access_label;
    document.getElementById("lot-availability").textContent =
        lot.available_spots + " of " + lot.total_spots + " spaces available";
    document.getElementById("lot-notes").textContent = lot.notes || "No additional notes.";
    document.getElementById("lot-directions-link").href = "directions.html#" + lot.id;
}

// Move to the previous parking lot picture
function prevSlide() {
    if (sliderLots.length === 0) return;

    let newIndex = currentIndex - 1;
    if (newIndex < 0) {
        newIndex = sliderLots.length - 1;
    }
    showSlide(newIndex);
}

// Move to the next parking lot picture
function nextSlide() {
    if (sliderLots.length === 0) return;

    let newIndex = currentIndex + 1;
    if (newIndex >= sliderLots.length) {
        newIndex = 0;
    }
    showSlide(newIndex);
}