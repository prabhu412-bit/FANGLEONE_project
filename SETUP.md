# Quick Setup Guide

## Step 1: Get Google Maps API Key

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API (optional but recommended)
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy your API key

## Step 2: Add API Key to Project

Replace `YOUR_GOOGLE_MAPS_API_KEY` in these files:
- `index.html` (line 10)
- `submit-grievance.html` (line 10)

Example:
```html
<script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyYourActualAPIKeyHere&libraries=places,geometry"></script>
```

## Step 3: Configure Firebase (Optional but Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Go to Project Settings → General → Your apps → Web app
5. Copy the config object
6. Replace the config in `firebase-config.js`

**Note**: The app works with localStorage fallback if Firebase is not configured.

## Step 4: Run the Application

### Option 1: Simple File Open
- Just open `index.html` in your browser (some features may be limited)

### Option 2: Local Server (Recommended)
```bash
# Python 3
python3 -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

Then open: `http://localhost:8000`

## Step 5: Test the Application

1. Open the dashboard
2. Click "Report New Issue"
3. Fill in the form and select a location on the map
4. Submit and verify it appears on the dashboard

## Troubleshooting

### Maps not showing?
- Check if API key is correctly added
- Verify Maps JavaScript API is enabled
- Check browser console for errors

### Firebase errors?
- Check if Firestore is enabled
- Verify config is correct
- App will use localStorage as fallback

### Location not working?
- Ensure browser has location permissions
- HTTPS is required for geolocation (or localhost)
- Check browser console for errors

## Security Notes

- **Never commit API keys to version control**
- Restrict Google Maps API key to your domain
- Configure Firebase security rules properly
- Use environment variables for production

## Next Steps

- Customize colors and branding in `styles.css`
- Add authentication for user-specific features
- Set up BigQuery for analytics
- Deploy to Firebase Hosting or similar platform
