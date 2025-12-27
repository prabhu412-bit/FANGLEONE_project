# How to Run the Hyderabad Civic Grievance Tracker

## Quick Start (3 Steps)

### Step 1: Add Google Maps API Key (Required)

1. Open these files in a text editor:
   - `index.html`
   - `submit-grievance.html`
   - `grievance-detail.html`

2. Find this line in each file (around line 11):
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places,geometry"></script>
   ```

3. Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyYourActualKeyHere&libraries=places,geometry"></script>
   ```

**How to get Google Maps API Key:**
- Go to: https://console.cloud.google.com/
- Create a new project
- Enable "Maps JavaScript API" and "Places API"
- Go to "Credentials" → "Create Credentials" → "API Key"
- Copy your key

---

### Step 2: Choose a Method to Run

#### Method 1: Simple File Open (Quick Test)
1. Double-click `index.html` file
2. It will open in your default browser
3. **Note**: Some features may not work perfectly this way

#### Method 2: Using Python (Recommended)
1. Open Terminal
2. Navigate to the project folder:
   ```bash
   cd "/Users/y.prabhukiran/Desktop/untitled folder"
   ```
3. Run the server:
   ```bash
   # For Python 3
   python3 -m http.server 8000
   
   # OR for Python 2
   python -m SimpleHTTPServer 8000
   ```
4. Open your browser and go to:
   ```
   http://localhost:8000
   ```

#### Method 3: Using Node.js (If you have Node.js installed)
1. Open Terminal
2. Navigate to the project folder:
   ```bash
   cd "/Users/y.prabhukiran/Desktop/untitled folder"
   ```
3. Run:
   ```bash
   npx http-server -p 8000
   ```
4. Open browser: `http://localhost:8000`

#### Method 4: Using PHP (If you have PHP installed)
1. Open Terminal
2. Navigate to the project folder:
   ```bash
   cd "/Users/y.prabhukiran/Desktop/untitled folder"
   ```
3. Run:
   ```bash
   php -S localhost:8000
   ```
4. Open browser: `http://localhost:8000`

---

### Step 3: Use the Application

1. **Dashboard** (`index.html`) - View all grievances, statistics, and map
2. **Report Issue** - Click "Report New Issue" button or go to `submit-grievance.html`
3. **View Details** - Click on any grievance card to see details

---

## Firebase Setup (Optional)

The app works without Firebase using localStorage, but for full features:

1. Go to: https://console.firebase.google.com/
2. Create a new project
3. Enable Firestore Database
4. Go to Project Settings → General → Your apps → Web app
5. Copy the config
6. Open `firebase-config.js` and replace the config object

---

## Troubleshooting

### Maps not showing?
- Check if API key is correctly added
- Verify Maps JavaScript API is enabled in Google Cloud Console
- Check browser console (F12) for errors

### Can't submit grievances?
- The app uses localStorage if Firebase is not configured
- Check browser console for errors
- Make sure all required fields are filled

### Server won't start?
- Make sure you're in the correct folder
- Try a different port number: `python3 -m http.server 8001`
- Check if another application is using port 8000

---

## Quick Commands Reference

```bash
# Navigate to project
cd "/Users/y.prabhukiran/Desktop/untitled folder"

# Run with Python 3 (easiest)
python3 -m http.server 8000

# Run with Node.js
npx http-server -p 8000

# Run with PHP
php -S localhost:8000
```

**Stop the server:** Press `Ctrl + C` in the terminal

---

## What You'll See

1. **Dashboard Page**: Statistics, map, and list of grievances
2. **Submit Page**: Form to report new civic issues
3. **Detail Page**: Full information about a specific grievance

All pages are responsive and work on mobile, tablet, and desktop!

---

**Need Help?** Check `README.md` for detailed documentation.

