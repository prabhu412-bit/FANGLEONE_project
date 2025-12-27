# Hyderabad Civic Grievance Tracking Dashboard

A futuristic, unified dashboard for lodging and tracking civic grievances across Hyderabad. Built with modern web technologies including Google Maps API and Firebase integration.

## 🎯 Project Overview

This project addresses the problem of delayed resolution of civic issues (potholes, street lights, sanitation) by providing a transparent, trackable system for citizens and students to report and monitor grievances.

### Key Features

- 📍 **Interactive Map**: Google Maps integration with geo-tagging for precise issue location
- 📊 **Real-time Dashboard**: Statistics and tracking of all grievances
- 📝 **Easy Submission**: User-friendly form for reporting new issues
- 🔍 **Smart Filtering**: Filter by status and category
- 📱 **Responsive Design**: Works seamlessly on all devices
- 🎨 **Modern UI**: Futuristic design with glassmorphism effects
- ☁️ **Firebase Integration**: Cloud storage for grievances
- 📈 **Analytics Ready**: Structure supports BigQuery integration

## 🚀 Quick Start

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Google Maps API Key
- Firebase Project (optional, has localStorage fallback)

### Setup Instructions

1. **Get Google Maps API Key**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable "Maps JavaScript API" and "Places API"
   - Create an API key
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` in:
     - `index.html` (line 10)
     - `submit-grievance.html` (line 10)

2. **Configure Firebase (Optional)**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Firestore Database
   - Copy your Firebase config
   - Replace the config in `firebase-config.js`:
     ```javascript
     const firebaseConfig = {
         apiKey: "YOUR_API_KEY",
         authDomain: "YOUR_AUTH_DOMAIN",
         projectId: "YOUR_PROJECT_ID",
         storageBucket: "YOUR_STORAGE_BUCKET",
         messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
         appId: "YOUR_APP_ID"
     };
     ```
   - Note: The app will work with localStorage fallback if Firebase is not configured

3. **Install Firebase SDK (for ES modules)**
   - The app uses CDN-based Firebase SDK (v10.7.1)
   - No npm installation required
   - Alternatively, you can use npm:
     ```bash
     npm install firebase
     ```
     Then update the import statements accordingly

4. **Run the Application**
   - Simply open `index.html` in your browser
   - Or use a local server:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js (http-server)
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```
   - Navigate to `http://localhost:8000`

## 📁 Project Structure

```
.
├── index.html              # Main dashboard page
├── submit-grievance.html   # Grievance submission form
├── styles.css              # All styling (futuristic theme)
├── app.js                  # Dashboard logic
├── submit-grievance.js     # Form submission logic
├── firebase-config.js      # Firebase configuration
└── README.md              # This file
```

## 🎨 Features in Detail

### Dashboard (`index.html`)
- **Statistics Cards**: Total, resolved, pending grievances, and average resolution time
- **Interactive Map**: All grievances displayed as markers with color coding
- **Grievances Grid**: Card-based view of all reported issues
- **Filtering**: Filter by status and category
- **Real-time Updates**: Automatically refreshes data from Firebase

### Submit Grievance (`submit-grievance.html`)
- **Category Selection**: Potholes, street lights, sanitation, drainage, etc.
- **Location Picker**: Interactive map with click-to-place marker
- **Address Search**: Google Places Autocomplete integration
- **Current Location**: One-click current location detection
- **Contact Form**: Name, email, phone for follow-up
- **Priority Selection**: Low, medium, high, urgent

### Technical Highlights
- **Modern CSS**: Glassmorphism, gradients, smooth animations
- **Responsive Design**: Mobile-first approach
- **Error Handling**: Graceful fallbacks if services unavailable
- **Local Storage**: Works offline with localStorage backup
- **Security**: Input validation and sanitization

## 🔧 Configuration

### Google Maps API
Required APIs:
- Maps JavaScript API
- Places API
- Geocoding API (optional, for reverse geocoding)

API Restrictions (recommended):
- Restrict by HTTP referrer (your domain)
- Restrict by IP (for development)

### Firebase Setup
1. Create Firestore database in test mode (or configure security rules)
2. Create collection: `grievances`
3. Recommended security rules (Firestore):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /grievances/{grievanceId} {
         allow read: if true;
         allow create: if request.auth != null || request.resource.data.reporterEmail != null;
         allow update: if request.auth != null;
       }
     }
   }
   ```

## 📊 Data Structure

### Grievance Document
```javascript
{
  category: string,           // e.g., "potholes", "street-lights"
  title: string,              // Brief description
  description: string,        // Detailed description
  latitude: number,           // GPS latitude
  longitude: number,          // GPS longitude
  address: string,            // Formatted address
  reporterName: string,       // Reporter's name
  reporterEmail: string,      // Reporter's email
  reporterPhone: string,      // Reporter's phone
  priority: string,           // "low", "medium", "high", "urgent"
  status: string,             // "pending", "in-progress", "resolved"
  timestamp: Timestamp,       // Submission time
  createdAt: string,          // ISO timestamp
  resolvedAt?: Timestamp      // Resolution time (if resolved)
}
```

## 🚀 Future Enhancements

- [ ] User authentication (Firebase Auth)
- [ ] Push notifications for status updates
- [ ] Photo upload for evidence
- [ ] Admin dashboard for GHMC
- [ ] BigQuery integration for analytics
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Rating system for resolved issues
- [ ] Comments/discussion thread
- [ ] Export reports
- [ ] Mobile app (React Native/Flutter)

## 📈 Impact Metrics

- **Grievances Tracked**: All issues logged and tracked
- **Resolution Time**: Measured and displayed
- **User Satisfaction**: Can be added with rating system
- **Transparency**: Public dashboard for all users

## 🛠️ Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with animations
- **JavaScript (ES6+)**: Vanilla JS for logic
- **Google Maps API**: Maps, Places, Geocoding
- **Firebase Firestore**: Database
- **Firebase SDK v10**: Cloud integration

## 👥 Target Users

- **Primary**: Citizens and students in Hyderabad
- **Secondary**: GHMC and municipal bodies

## 📝 License

This project is created for hackathon purposes. Feel free to use and modify as needed.

## 🤝 Contributing

This is a hackathon project. Contributions and improvements are welcome!

## 📞 Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Built with ❤️ for Hyderabad Citizens and Students**
