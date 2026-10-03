const packageType = ["Deluxe", "Primium", "Super Deluxe"]
const status = ["Accept", "Reject", "Pending"]
// Helper function to format time as HH:mm
function formatTime(dateTimeString) {
    const date = new Date(dateTimeString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Helper function to capitalize city names (e.g., "new delhi" to "New Delhi")
function capitalizeCity(cityName) {
    return cityName
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

module.exports = { packageType, formatTime, capitalizeCity, status };