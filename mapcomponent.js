import React, { useState } from 'react';

const GoogleMapsHack = () => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  // 1. This function uses the BROWSER'S free GPS, not Google's paid API
  const handlePinLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        setLoading(false);
        alert(`Success! Pinned Location: ${latitude}, ${longitude}`);
      }, () => {
        alert("Could not get location. Ensure GPS is on.");
        setLoading(false);
      });
    }
  };

  return (
    <div style={styles.container}>
      
      {/* 2. THE MAP: Standard Free Embed (No Credit Card Needed) */}
      <div style={styles.mapWrapper}>
        <iframe 
          title="Google Map"
          width="100%" 
          height="100%" 
          frameBorder="0" 
          style={{ border: 0 }}
          // We use the Embed API which is free. 
          // Note: This centers on Hyderabad by default.
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243647.3160407062!2d78.26795855067253!3d17.41229980065647!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb99daeaebd2c7%3A0xae93b78392bafbc2!2sHyderabad%2C%20Telangana!5e0!3m2!1sen!2sin!4v1648032000000!5m2!1sen!2sin" 
          allowFullScreen
        ></iframe>

        {/* 3. THE "PIN" MARKER: A fake pin centered on the screen */}
        <div style={styles.fakePin}>
          📍
        </div>
      </div>

      {/* 4. THE BUTTON: Floating action button to "Capture" the location */}
      <button onClick={handlePinLocation} style={styles.button}>
        {loading ? "Locating..." : "📍 Pin My Current Location"}
      </button>

      {/* 5. DEBUG: Show the coordinates to prove it works */}
      {location && (
        <div style={styles.result}>
          <strong>Captured:</strong> {location.lat}, {location.lng}
        </div>
      )}
    </div>
  );
};

// Simple CSS Styles
const styles = {
  container: {
    position: 'relative',
    height: '400px',
    width: '100%',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  mapWrapper: {
    height: '100%',
    width: '100%',
    position: 'relative',
  },
  fakePin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -100%)', // Centers the tip of the pin
    fontSize: '40px',
    pointerEvents: 'none', // Lets clicks pass through to the map
    zIndex: 10,
  },
  button: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#1a73e8',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '24px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
    zIndex: 20,
  },
  result: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    background: 'white',
    padding: '8px',
    borderRadius: '4px',
    fontSize: '12px',
    zIndex: 20,
  }
};

export default GoogleMapsHack;