// Shown when a lot has no photo yet (or the image file is missing)
const PLACEHOLDER_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='360'>" +
  "<rect width='100%' height='100%' fill='#454545'/>" +
  "<text x='50%' y='50%' fill='#ffffff' font-family='Arial' font-size='28' " +
  "text-anchor='middle'>No photo available</text></svg>";
const PLACEHOLDER_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(PLACEHOLDER_SVG);

let sliderLots = [];
let currentIndex = 0;

window.onload = async function () {
    const statusEl = document.getElementById("slider-status");

    document.getElementById("prev-btn").onclick = prevSlide;
    document.getElementById("next-btn").onclick = nextSlide;

    sliderLots = await getParkingLots();
    console.table(sliderLots.map(function (l) {
    return { id: l.id, name: l.name, address: l.address, image: l.image_url };
    }));

    if (sliderLots.length === 0) {
        statusEl.textContent = "No parking lots found.";
        return;
    }

    if (usingFallbackData) {
        statusEl.textContent = "Showing sample data (database unavailable). " + sliderLots.length + " lots.";
    } else {
        statusEl.textContent = "Live data from the database. " + sliderLots.length + " lots.";
    }

    showSlide(0);
};
// Update the picture, the data below it, and the directions link
function showSlide(index) {
    currentIndex = index;
    const lot = sliderLots[currentIndex];

    const imgEl = document.getElementById("slider-image");
    imgEl.onerror = function () {
        imgEl.onerror = null; // avoid an infinite loop if the placeholder fails
        imgEl.src = PLACEHOLDER_IMAGE;
    };
    imgEl.src = lot.image_url ? lot.image_url : PLACEHOLDER_IMAGE;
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

    // This is the line that makes the directions work: it passes the lot id
    // to directions.html, which looks the lot up and draws the route
    document.getElementById("lot-directions-link").href = "directions.html#" + lot.id;
}

function prevSlide() {
    if (sliderLots.length === 0) return;

    let newIndex = currentIndex - 1;
    if (newIndex < 0) {
        newIndex = sliderLots.length - 1;
    }
    showSlide(newIndex);
}

function nextSlide() {
    if (sliderLots.length === 0) return;

    let newIndex = currentIndex + 1;
    if (newIndex >= sliderLots.length) {
        newIndex = 0;
    }
    showSlide(newIndex);
}