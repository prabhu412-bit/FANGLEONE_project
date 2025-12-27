# Login System Guide

## Overview

The Hyderabad Civic Grievance Tracker now includes a comprehensive authentication system that protects all pages and provides a seamless login experience.

## Features

### 🔐 Authentication Methods

1. **Google Sign-In**
   - Sign in using your Google account
   - Powered by Firebase Authentication
   - Secure OAuth 2.0 flow

2. **Guest Login**
   - Quick access without creating an account
   - Anonymous authentication
   - Full functionality available

### 🛡️ Protected Routes

All application pages now require authentication:
- **Dashboard** (`index.html`)
- **Submit Grievance** (`submit-grievance.html`)
- **Grievance Details** (`grievance-detail.html`)

Users not logged in will be automatically redirected to the login page.

## File Structure

### New Files
- `login.html` - Dedicated login page with authentication UI

### Modified Files
- `index.html` - Added logout button and auth check
- `submit-grievance.html` - Added logout button and auth check
- `grievance-detail.html` - Added logout button and auth check
- `app.js` - Added authentication logic and logout handler
- `submit-grievance.js` - Added auth check and logout handler
- `grievance-detail.js` - Added auth check and logout handler
- `styles.css` - Added logout button styles

## How It Works

### Login Flow

1. **User visits any page**
   - App checks if user is logged in via `localStorage.getItem('isLoggedIn')`
   
2. **If not logged in**
   - User is redirected to `login.html`
   
3. **User chooses authentication method**
   - Google Sign-In: OAuth popup window
   - Guest Login: Anonymous authentication
   
4. **Authentication successful**
   - User data stored in `localStorage`
   - User redirected to dashboard (`index.html`)

### Logout Flow

1. **User clicks logout button** (in navigation bar)
   
2. **Confirmation dialog appears**
   - "Are you sure you want to logout?"
   
3. **User confirms**
   - Authentication data cleared from `localStorage`
   - Firebase sign-out (if connected)
   - Redirect to `login.html`

## Usage

### For Users

1. **First Visit**
   ```
   Open any page → Redirected to login.html → Choose login method → Redirected to dashboard
   ```

2. **Returning Visitor**
   ```
   Open any page → Already logged in → Page loads normally
   ```

3. **Logout**
   ```
   Click "Logout" button → Confirm → Redirected to login page
   ```

### For Developers

#### Authentication Check
Every protected page includes this code:
```javascript
function checkAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
}
```

#### Logout Handler
```javascript
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userData');
        
        if (window.auth && window.signOut) {
            window.signOut(window.auth).then(() => {
                window.location.href = 'login.html';
            });
        } else {
            window.location.href = 'login.html';
        }
    }
}
```

## User Data Structure

```javascript
{
    uid: string,           // Unique user ID
    email: string | null,  // Email (null for guest users)
    displayName: string,   // Display name
    photoURL: string | null, // Profile photo URL (null for guest)
    provider: 'google' | 'anonymous' // Authentication provider
}
```

## Storage

User authentication state is stored in `localStorage`:
- `isLoggedIn`: 'true' | 'false'
- `userData`: JSON string of user object

## Fallback Behavior

### Firebase Not Configured
If Firebase is not configured, the app uses mock authentication:
```javascript
function mockLogin(provider) {
    const userData = {
        uid: provider === 'google' ? 'mock_google_' + Date.now() : 'mock_guest_' + Date.now(),
        email: provider === 'google' ? 'user@example.com' : null,
        displayName: provider === 'google' ? 'Google User' : 'Guest User',
        photoURL: provider === 'google' ? 'https://via.placeholder.com/150' : null,
        provider: provider
    };
    
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userData', JSON.stringify(userData));
    window.location.href = 'index.html';
}
```

## Security Considerations

1. **Client-Side Only**
   - This is a client-side authentication implementation
   - For production, implement server-side validation

2. **Firebase Security Rules**
   - Configure Firestore rules to validate authentication
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /grievances/{grievance} {
         allow read: if true;
         allow write: if request.auth != null;
       }
     }
   }
   ```

3. **HTTPS Required**
   - Use HTTPS in production for secure authentication
   - Firebase Auth requires HTTPS (localhost is allowed)

## Customization

### Change Login Page Design
Edit `login.html` and the login styles in `styles.css` (lines 1708-1960)

### Add More Auth Providers
Firebase supports multiple providers:
- Email/Password
- Facebook
- Twitter
- GitHub
- Phone

Add them in `firebase-config.js` and `login.html`

### Modify User Permissions
Update the `checkAuthState()` function to check user roles or permissions

## Testing

### Test Google Login
1. Configure Firebase Authentication
2. Enable Google Sign-In
3. Open `login.html`
4. Click "Continue with Google"
5. Sign in with your Google account

### Test Guest Login
1. Open `login.html`
2. Click "Continue as Guest"
3. Check that you can access all features

### Test Logout
1. Log in using any method
2. Click "Logout" button in navigation
3. Confirm logout
4. Verify redirect to login page

### Test Protected Routes
1. Clear browser storage (logout)
2. Try to access `index.html` directly
3. Verify automatic redirect to `login.html`

## Troubleshooting

### Issue: Infinite Redirect Loop
**Solution**: Clear browser localStorage
```javascript
localStorage.clear();
```

### Issue: Firebase Auth Error
**Solution**: Check Firebase configuration in `firebase-config.js`

### Issue: Google Sign-In Popup Blocked
**Solution**: Allow popups for your domain in browser settings

### Issue: Logout Not Working
**Solution**: Check browser console for errors, verify localStorage is cleared

## Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ⚠️ IE11 (not supported, requires polyfills)

## Future Enhancements

- [ ] Email/Password authentication
- [ ] Remember me option
- [ ] Password reset flow
- [ ] Profile page
- [ ] Role-based access control
- [ ] Two-factor authentication
- [ ] Social login (Facebook, Twitter)
- [ ] Session timeout
- [ ] Refresh token handling

---

**Implementation Date**: December 2024
**Last Updated**: December 2024
