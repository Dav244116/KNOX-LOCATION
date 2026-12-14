
const shareBtn = document.getElementById("shareBtn");
const stopBtn = document.getElementById("stopBtn");
const copyBtn = document.getElementById("copyBtn");

const statusText = document.getElementById("status");
const latitudeText = document.getElementById("latitude");
const longitudeText = document.getElementById("longitude");
const accuracyText = document.getElementById("accuracy");
const sharingText = document.getElementById("sharing");

let watchId = null;
let currentLocation = null;

// Create map
const map = L.map("map").setView([9.0820, 8.6753], 6);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let marker = null;
let accuracyCircle = null;

// Start location sharing
shareBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        statusText.textContent =
            "Your browser does not support GPS.";
        return;
    }

    if (watchId !== null) return;

    statusText.textContent =
        "Requesting your location permission...";

    watchId = navigator.geolocation.watchPosition(

        (position) => {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const accuracy = position.coords.accuracy;

            currentLocation = { lat, lon };

            latitudeText.textContent = lat.toFixed(6);
            longitudeText.textContent = lon.toFixed(6);
            accuracyText.textContent =
                Math.round(accuracy) + " metres";

            sharingText.textContent = "ON";
            sharingText.style.color = "#00e676";

            statusText.textContent =
                "Your location is being updated.";

            shareBtn.disabled = true;
            stopBtn.disabled = false;
            copyBtn.disabled = false;

            // Update map
            if (!marker) {

                marker = L.marker([lat, lon])
                    .addTo(map)
                    .bindPopup("Your current location");

                accuracyCircle = L.circle([lat, lon], {
                    radius: accuracy,
                    color: "#00d4ff"
                }).addTo(map);

            } else {

                marker.setLatLng([lat, lon]);

                accuracyCircle.setLatLng([lat, lon]);
                accuracyCircle.setRadius(accuracy);

            }

            map.setView([lat, lon], 16);

        },

        (error) => {

            const messages = {
                1: "Location permission denied.",
                2: "Your location is unavailable.",
                3: "Location request timed out."
            };

            statusText.textContent =
                messages[error.code] || "GPS error.";

            stopSharing();

        },

        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 20000
        }

    );

});

// Stop location sharing
function stopSharing() {

    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }

    sharingText.textContent = "OFF";
    sharingText.style.color = "#ff4545";

    statusText.textContent =
        "Location sharing stopped.";

    shareBtn.disabled = false;
    stopBtn.disabled = true;

}

stopBtn.addEventListener("click", stopSharing);

// Copy Google Maps location link
copyBtn.addEventListener("click", async () => {

    if (!currentLocation) return;

    const link =
        `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lon}`;

    try {

        await navigator.clipboard.writeText(link);

        statusText.textContent =
            "Location link copied successfully.";

    } catch (error) {

        statusText.textContent =
            "Could not copy. Open the map link manually.";

    }

});

// Stop GPS updates when leaving the page
window.addEventListener("pagehide", stopSharing);
