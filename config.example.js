// Configuration Example File
// Copy this file to config.js and fill in your actual values
// DO NOT commit config.js to version control

const CONFIG = {
    // Google Maps API Key
    GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
    
    // Firebase Configuration
    FIREBASE: {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_AUTH_DOMAIN",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_STORAGE_BUCKET",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_APP_ID"
    },
    
    // Default location (Hyderabad, India)
    DEFAULT_LOCATION: {
        lat: 17.3850,
        lng: 78.4867
    },
    
    // App settings
    MAP_ZOOM: 12,
    MAP_STYLE: 'dark', // 'light' or 'dark'
    
    // Feature flags
    ENABLE_ANALYTICS: false,
    ENABLE_NOTIFICATIONS: false
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}
