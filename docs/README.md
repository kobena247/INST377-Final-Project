# TestuPark - University of Maryland Campus Parking Helper

## Project Description

**TestuPark** is a web-based campus parking helper built for students, faculty, staff, and visitors at the University of Maryland, College Park. Finding available parking on campus—especially during peak class hours during the semester often requires checking multiple lots for availability and guessing which garage/lot is closest to where you want to go. TestuPark is a web application with no user profiles or account setup required in order to help solve this issue.

### Key Features & Files
* **Interactive Campus Map (`home.html`):** Renders UMD parking lots and garages on an OpenStreetMap layer using Leaflet. This also marks the user's live location and supports real-time search. 
* **Closest-Drive Directions (`directions.html`):** Uses the OSRM API to rank campus parking lots by shortest distance time from the user's current location, display a route preview on the map, and generate turn-by-turn driving instructions.
* **Campus Lot Gallery (`about.html`):** Includes a PictureSlider that cycles through campus parking lot photographs alongside live lot details (address, permit access, and open spot counts) pulled from Supabase. This also gives information about our TestuPark's purpose.


## Target browsers
TestuPark is built with HTML5, standard CSS3, and JavaSCript designed to run on both mobile and desktop browsers.
* **iOS** - Safari and Chrome for iOS.
* **Android** - Google Chrome, Samsung Internet, and Firefox for Android.
* **Desktop** - Google Chrome, Firefox, Microsoft Edge, Apple Safari.


# Developer Manual
This manual is intended for future **TestuPark** developers which explains the local setup, server setup, backend and external APIs, and expectations for future work.

## 1. System Architecture 
TestuPark uses a  **Node.js & Express** backend (`index.js`) that keeps Supabase credentials secure on the server while serving static HTML, CSS, client-side JavaScript, and images from the `public/` directory.

1. The browser loads static pages from the 'public' folder via Express (app.use(express.static(path.join(__dirname, 'public')));)
2. Scripts ('homeMap.js', 'directions.js', 'slider.js', 'about.js') call the 'getParkingLots()' in parkingData.js.
3. 'index.js' queries the Supabase parking_lots table and returns the JSON.
4. The client reders OpenStreetMap tiles through Leaflet and queries the OSRM directly for driving time, distances, and turn-by-turn directions.

## 2. Installation & Local Setup

### Prerequisites
* **Node.js**
* **Git**
* A **Supabase** project containg the public.parking_lots table

### Step 1: Clone the Repository
git clone <https://github.com/kobena247/INST377-Final-Project/blob/main/public/parkingData.js>

### Step 2: Install the Dependencies
Run this command to install the dependencies including express and supabase-js:
npm install


### Step 3: Configure the Supabase Database
Ensure the project has a table named parking_lots with the following schema:
- id (text)
- name (text)
- address (text)
- type (text)
- access_label (text)
- lat (float8)
- lng (float8)
- available_spots (int4)
- total_spots (int4)
- notes (text)
- image_url (text)

## 3. Running on a Server

### Local Development
Start the Express server from the project root:
node index.js

Once running, open your browser and visit:
http://localhost:3000

## 4. Current Tests
There are no automated tests for TestuPark, but these are a few manual verifications you can use to ensure everything is working.
1. **Home Map** 
    * Ensure the OpenStreetMap tiles load cleanly
    * Confirm the red 'P' pins appear for every lot.
    * Allow GPS access and confirm that the user pin appears
2. **Directions Page**
    * Confirm driving directions are shown after clicking a lot's 'Show directions' from the home page.
3. **About Page PictureSlider**
    * Ensure the image loads without a broken icon.
    * Ensure the **Previous** / **Next** buttons cycle through images and table data from the Supabase


## 5. Server API Reference
### External APIs Used
* **OpenStreetMap Tile API** - https://tile.openstreetmap.org/{z}/{x}/{y}.png
    * Used to render the maps in home.html and directions.html
* **OSRM Route API** - https://router.project-osrm.org/route/v1/driving/"
    * Used to return the turn-by-turn directions for the selected lots

### API Endpoints Used
**index.js**
'app.get('/api/parking-lots', async (req, res) => {
    const { data, error } = await supabase
        .from('parking_lots')
        .select('*')
        .order('name');

    if (error) {
        console.error('Supabase error:', error);
        return res.status(500).json({ error: error.message });
    }

    res.json(data);
});'
* This GET Method queries the Supabase 'parking_lots', selects all rows, orders them alphabetically by 'name', and returns all lot records as JSON.


## 6. Roadmap for Future Development
- Importing the full UMD campus parking directory (100+ lots) into the Supabase, along with adding a column for time-base restrictions.
- A way to update UMD lot availability with upcoming events at UMD (football games, basketball games, etc.)
- Testing should be developed to test the APIs