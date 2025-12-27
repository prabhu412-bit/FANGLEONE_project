// Submit Grievance Page Logic

let map;
let marker;
let currentPosition = null;
let geocoder;

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    checkAuthState();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    await initializeMap();
    setupForm();
    setupLocationSearch();
    setupCurrentLocationButton();
});

// Check authentication state
function checkAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
        // Redirect to login page if not authenticated
        window.location.href = 'login.html';
    }
}

// Handle logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear authentication data
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userData');
        
        // Sign out from Firebase if available
        if (window.auth && window.signOut) {
            window.signOut(window.auth).then(() => {
                console.log('✅ Signed out from Firebase');
                window.location.href = 'login.html';
            }).catch((error) => {
                console.error('❌ Firebase sign out error:', error);
                // Redirect anyway
                window.location.href = 'login.html';
            });
        } else {
            // Redirect to login page
            console.log('✅ Logged out successfully');
            window.location.href = 'login.html';
        }
    }
}

// Initialize Google Maps
function initializeMap() {
    return new Promise((resolve) => {
        // Default location: Hyderabad, India
        const hyderabad = { lat: 17.3850, lng: 78.4867 };
        
        geocoder = new google.maps.Geocoder();
        
        map = new google.maps.Map(document.getElementById('locationMap'), {
            center: hyderabad,
            zoom: 13,
            styles: [
                {
                    elementType: 'geometry',
                    stylers: [{ color: '#1e293b' }]
                },
                {
                    elementType: 'labels.text.stroke',
                    stylers: [{ color: '#0f172a' }]
                },
                {
                    elementType: 'labels.text.fill',
                    stylers: [{ color: '#94a3b8' }]
                },
                {
                    featureType: 'road',
                    elementType: 'geometry',
                    stylers: [{ color: '#334155' }]
                },
                {
                    featureType: 'water',
                    elementType: 'geometry',
                    stylers: [{ color: '#0c4a6e' }]
                }
            ]
        });

        // Add marker on map click
        map.addListener('click', (event) => {
            setMarkerPosition(event.latLng);
            updateLocationFields(event.latLng);
            geocodeLatLng(event.latLng);
        });

        // Initialize with default marker
        marker = new google.maps.Marker({
            position: hyderabad,
            map: map,
            draggable: true,
            title: 'Drag to set location'
        });

        marker.addListener('dragend', (event) => {
            updateLocationFields(event.latLng);
            geocodeLatLng(event.latLng);
        });

        currentPosition = hyderabad;
        updateLocationFields(hyderabad);
        geocodeLatLng(hyderabad);

        resolve();
    });
}

// Set marker position (accepts both Google Maps LatLng and plain {lat, lng} object)
function setMarkerPosition(latLng) {
    let position;
    if (typeof latLng.lat === 'function') {
        // Google Maps LatLng object
        position = { lat: latLng.lat(), lng: latLng.lng() };
    } else {
        // Plain object with lat/lng properties
        position = { lat: latLng.lat, lng: latLng.lng };
    }
    
    currentPosition = position;
    const googleLatLng = new google.maps.LatLng(position.lat, position.lng);
    marker.setPosition(googleLatLng);
    map.setCenter(googleLatLng);
}

// Update location input fields (accepts both Google Maps LatLng and plain {lat, lng} object)
function updateLocationFields(latLng) {
    let lat, lng;
    if (typeof latLng.lat === 'function') {
        // Google Maps LatLng object
        lat = latLng.lat();
        lng = latLng.lng();
    } else {
        // Plain object with lat/lng properties
        lat = latLng.lat;
        lng = latLng.lng;
    }
    document.getElementById('latitude').value = lat;
    document.getElementById('longitude').value = lng;
}

// Geocode latitude/longitude to address (accepts both Google Maps LatLng and plain {lat, lng} object)
function geocodeLatLng(latLng) {
    let location;
    if (typeof latLng.lat === 'function') {
        // Google Maps LatLng object
        location = latLng;
    } else {
        // Plain object with lat/lng properties - convert to Google Maps LatLng
        location = new google.maps.LatLng(latLng.lat, latLng.lng);
    }
    
    geocoder.geocode({ location: location }, (results, status) => {
        if (status === 'OK' && results[0]) {
            document.getElementById('address').value = results[0].formatted_address;
            document.getElementById('locationSearch').value = results[0].formatted_address;
            console.log('✅ Address geocoded:', results[0].formatted_address);
        } else {
            console.warn('⚠️ Geocoding failed:', status);
        }
    });
}

// Setup location search autocomplete
function setupLocationSearch() {
    const input = document.getElementById('locationSearch');
    const autocomplete = new google.maps.places.Autocomplete(input, {
        componentRestrictions: { country: 'in' },
        fields: ['geometry', 'formatted_address']
    });

    autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place.geometry) {
            setMarkerPosition(place.geometry.location);
            updateLocationFields(place.geometry.location);
            document.getElementById('address').value = place.formatted_address;
        }
    });
}

// Setup current location button
function setupCurrentLocationButton() {
    console.log('🔧 Setting up current location button...');
    const button = document.getElementById('getCurrentLocation');
    if (!button) {
        console.error('❌ getCurrentLocation button not found!');
        return;
    }
    console.log('✅ Button found:', button);
    
    button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('📍 Use Current Location button clicked');
        
        if (!map || !marker) {
            console.error('❌ Map or marker not initialized yet');
            alert('Map is still loading. Please wait a moment and try again.');
            return;
        }
        
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser. Please select a location manually on the map.');
            return;
        }
        
        // Disable button and show loading state
        button.disabled = true;
        button.style.opacity = '0.7';
        button.innerHTML = '<div class="spinner" style="width: 18px; height: 18px; border-width: 2px; border-color: currentColor; border-top-color: transparent; border-radius: 50%; display: inline-block; animation: spin 1s linear infinite;"></div> Getting location...';
        
        // Request current location with options for better accuracy
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('✅ Location retrieved:', position.coords);
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                
                // Update map marker and fields
                setMarkerPosition(pos);
                updateLocationFields(pos);
                geocodeLatLng(pos);
                // Zoom in closer for current location (setMarkerPosition already centers the map)
                map.setZoom(16);
                
                // Restore button
                button.disabled = false;
                button.style.opacity = '1';
                button.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    Use Current Location
                `;
                
                console.log('✅ Current location set successfully');
            },
            (error) => {
                console.error('❌ Error getting location:', error);
                let errorMessage = 'Unable to get your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Location access denied. Please enable location permissions in your browser settings.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out.';
                        break;
                    default:
                        errorMessage += 'Please select a location manually on the map.';
                        break;
                }
                
                alert(errorMessage);
                
                // Restore button
                button.disabled = false;
                button.style.opacity = '1';
                button.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    Use Current Location
                `;
            },
            {
                enableHighAccuracy: true, // Request high accuracy
                timeout: 10000, // 10 second timeout
                maximumAge: 0 // Don't use cached position
            }
        );
    });
    
    console.log('✅ Current location button setup complete');
}

// Setup form submission
function setupForm() {
    const form = document.getElementById('grievanceForm');
    form.addEventListener('submit', handleFormSubmit);
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    // Validate location
    const lat = document.getElementById('latitude').value;
    const lng = document.getElementById('longitude').value;
    
    if (!lat || !lng) {
        alert('Please select a location on the map');
        return;
    }

    // Show loading
    document.getElementById('loadingOverlay').style.display = 'flex';

    try {
        const formData = {
            category: document.getElementById('category').value,
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
            address: document.getElementById('address').value || 'Hyderabad, India',
            reporterName: document.getElementById('reporterName').value,
            reporterEmail: document.getElementById('reporterEmail').value,
            reporterPhone: document.getElementById('reporterPhone').value,
            priority: document.getElementById('priority').value,
            status: 'pending',
            timestamp: window.Timestamp ? window.Timestamp.now() : new Date(),
            createdAt: new Date().toISOString()
        };

        // Save to Firebase
        let docId;
        if (window.db) {
            try {
                const docRef = await window.addDoc(window.collection(window.db, 'grievances'), formData);
                docId = docRef.id;
            } catch (error) {
                console.error('Firebase error:', error);
                // Continue with local storage fallback
                docId = 'local_' + Date.now();
                saveToLocalStorage(docId, formData);
            }
        } else {
            // Fallback to localStorage
            docId = 'local_' + Date.now();
            saveToLocalStorage(docId, formData);
        }

        console.log('✅ Grievance saved successfully with ID:', docId);
        console.log('📝 Grievance data:', formData);
        
        // Trigger storage event for cross-tab sync and custom event for same-tab refresh
        dispatchStorageEvent();
        console.log('🔄 Triggered refresh event - dashboard will update automatically');
        
        // Hide loading
        document.getElementById('loadingOverlay').style.display = 'none';

        // Show success modal
        document.getElementById('referenceId').textContent = docId.substring(0, 8).toUpperCase();
        document.getElementById('successModal').style.display = 'flex';
        console.log('✅ Success modal displayed - user can now view dashboard');

    } catch (error) {
        console.error('Error submitting form:', error);
        document.getElementById('loadingOverlay').style.display = 'none';
        alert('Error submitting grievance. Please try again.');
    }
}

// Save to localStorage as fallback
function saveToLocalStorage(id, data) {
    console.log('💾 Saving to localStorage...');
    const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
    console.log(`📦 Current grievances in storage: ${saved.length}`);
    
    // Ensure timestamp is properly formatted for localStorage
    const dataToSave = {
        ...data,
        timestamp: data.timestamp instanceof Date ? data.timestamp.toISOString() : (data.timestamp || new Date().toISOString())
    };
    saved.push({ id, ...dataToSave });
    localStorage.setItem('grievances', JSON.stringify(saved));
    console.log(`✅ Saved new grievance. Total grievances in storage: ${saved.length}`);
    console.log('📋 New grievance details:', { id, title: data.title, category: data.category });
}

// Dispatch storage event to trigger refresh in other tabs/windows
function dispatchStorageEvent() {
    console.log('📡 Dispatching custom event: grievanceAdded');
    // Create a custom event for same-tab communication
    window.dispatchEvent(new CustomEvent('grievanceAdded', {
        detail: { timestamp: Date.now() }
    }));
    
    // Also trigger a storage event manually (though it won't fire in same tab, 
    // this ensures the data is saved correctly)
    try {
        localStorage.setItem('grievance_update_trigger', Date.now().toString());
        localStorage.removeItem('grievance_update_trigger');
        console.log('💾 Storage event triggered for cross-tab sync');
    } catch (e) {
        console.warn('⚠️ Could not trigger storage event:', e);
    }
}
