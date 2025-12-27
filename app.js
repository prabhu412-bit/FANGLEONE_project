// Main Dashboard Application Logic

let map;
let markers = [];
let grievances = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication state first
    checkAuthState();
    
    // Setup login buttons
    setupLoginButtons();
    
    // Check for refresh parameter
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('refresh') === 'true') {
        console.log('🔄 Refresh parameter detected - removing from URL and reloading page...');
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
        window.location.reload();
        return;
    }
});

// Check authentication state
function checkAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userData = JSON.parse(localStorage.getItem('userData') || 'null');
    
    if (isLoggedIn && userData) {
        // User is logged in, hide login modal and show dashboard
        hideLoginModal();
        initializeDashboard();
    } else {
        // User is not logged in, redirect to login page
        window.location.href = 'login.html';
    }
}

// Show login modal
function showLoginModal() {
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

// Hide login modal
function hideLoginModal() {
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// Setup login buttons
function setupLoginButtons() {
    const googleSignInBtn = document.getElementById('googleSignInBtn');
    const guestSignInBtn = document.getElementById('guestSignInBtn');
    
    if (googleSignInBtn) {
        googleSignInBtn.addEventListener('click', handleGoogleSignIn);
    }
    
    if (guestSignInBtn) {
        guestSignInBtn.addEventListener('click', handleGuestSignIn);
    }
}

// Handle Google Sign-In
async function handleGoogleSignIn() {
    try {
        if (!window.auth || !window.signInWithPopup || !window.googleProvider) {
            // Firebase auth not available, use mock login
            console.log('⚠️ Firebase auth not available, using mock login');
            mockLogin('google');
            return;
        }
        
        const result = await window.signInWithPopup(window.auth, window.googleProvider);
        const user = result.user;
        
        const userData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            provider: 'google'
        };
        
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userData', JSON.stringify(userData));
        
        console.log('✅ Signed in with Google:', userData);
        hideLoginModal();
        initializeDashboard();
    } catch (error) {
        console.error('❌ Google Sign-In Error:', error);
        alert('Failed to sign in with Google. Please try again or continue as guest.');
    }
}

// Handle Guest Sign-In
async function handleGuestSignIn() {
    try {
        if (!window.auth || !window.signInAnonymously) {
            // Firebase auth not available, use mock login
            console.log('⚠️ Firebase auth not available, using mock login');
            mockLogin('guest');
            return;
        }
        
        const result = await window.signInAnonymously(window.auth);
        const user = result.user;
        
        const userData = {
            uid: user.uid,
            email: null,
            displayName: 'Guest User',
            photoURL: null,
            provider: 'anonymous'
        };
        
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userData', JSON.stringify(userData));
        
        console.log('✅ Signed in as guest');
        hideLoginModal();
        initializeDashboard();
    } catch (error) {
        console.error('❌ Guest Sign-In Error:', error);
        // Fallback to mock login
        mockLogin('guest');
    }
}

// Mock login (for when Firebase is not configured)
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
    
    console.log('✅ Mock login successful:', userData);
    hideLoginModal();
    initializeDashboard();
}

// Initialize dashboard (called after login)
async function initializeDashboard() {
    showLoading();
    await initializeMap();
    await loadGrievances();
    updateStatistics();
    setupFilters();
    hideLoading();
    
    // Setup other event listeners
    setupEventListeners();
}

// Setup event listeners (moved from DOMContentLoaded)
function setupEventListeners() {
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Setup scroll to top button
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        // Show/hide scroll to top button based on scroll position
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });
        
        // Scroll to top when clicked
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // Refresh data when page becomes visible (e.g., when navigating back from detail page)
    document.addEventListener('visibilitychange', async () => {
        if (!document.hidden) {
            await loadGrievances();
            updateStatistics();
        }
    });
    
    // Listen for storage events to sync across tabs
    window.addEventListener('storage', async (e) => {
        if (e.key === 'grievances') {
            await loadGrievances();
            updateStatistics();
        }
    });
    
    // Listen for custom event when grievance is added (same-tab communication)
    window.addEventListener('grievanceAdded', async (event) => {
        console.log('🔔 Received grievanceAdded event - refreshing dashboard...');
        console.log('📊 Event details:', event.detail);
        await loadGrievances();
        updateStatistics();
        console.log('✅ Dashboard refreshed with new grievance!');
    });
}

// Initialize Google Maps
function initializeMap() {
    return new Promise((resolve) => {
        // Default location: Hyderabad, India
        const hyderabad = { lat: 17.3850, lng: 78.4867 };
        
        map = new google.maps.Map(document.getElementById('map'), {
            center: hyderabad,
            zoom: 12,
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

        // Add click listener to map for future features
        map.addListener('click', (event) => {
            // Could open a quick report dialog here
        });

        resolve();
    });
}

// Load grievances from Firebase
async function loadGrievances() {
    console.log('📥 Loading grievances...');
    try {
        if (!window.db) {
            console.log('⚠️ Firebase not initialized - loading from localStorage');
            // Load from localStorage first, then merge with mock data
            grievances = loadGrievancesFromStorage();
            console.log(`✅ Loaded ${grievances.length} grievances from localStorage`);
            renderGrievances();
            renderMapMarkers();
            return;
        }

        const grievancesRef = window.collection(window.db, 'grievances');
        const q = window.query(grievancesRef, window.orderBy('timestamp', 'desc'));
        const querySnapshot = await window.getDocs(q);
        
        grievances = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            grievances.push({
                id: doc.id,
                ...data,
                timestamp: data.timestamp?.toDate() || new Date()
            });
        });

        console.log(`✅ Loaded ${grievances.length} grievances from Firebase`);
        
        // Merge with localStorage data to get any local updates
        mergeWithLocalStorage();
        console.log(`✅ After merge: ${grievances.length} total grievances`);

        renderGrievances();
        renderMapMarkers();
        console.log('🎨 Rendered grievances and map markers');
    } catch (error) {
        console.error('Error loading grievances:', error);
        // Fallback to localStorage + mock data
        grievances = loadGrievancesFromStorage();
        renderGrievances();
        renderMapMarkers();
    }
}

// Load grievances from localStorage, merging with mock data
function loadGrievancesFromStorage() {
    const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
    console.log(`📦 Found ${saved.length} grievances in localStorage`);
    
    // Start with ALL saved grievances from localStorage (including new ones you submitted)
    let allGrievances = saved.map(savedG => {
        // Ensure timestamp is a Date object (handle ISO string format)
        const timestamp = savedG.timestamp ? 
            (savedG.timestamp instanceof Date ? savedG.timestamp : 
             (typeof savedG.timestamp === 'string' ? new Date(savedG.timestamp) : 
              new Date(savedG.timestamp))) : new Date();
        
        return {
            ...savedG,
            timestamp
        };
    });
    
    console.log(`✅ Loaded ${allGrievances.length} grievances from localStorage`);
    
    // Always add mock grievances for demo (they have IDs '1', '2', '3', '4')
    // But only if they don't already exist in saved data
    const mockGrievances = getMockGrievances();
    const savedIds = new Set(allGrievances.map(g => g.id));
    
    mockGrievances.forEach(mock => {
        // Check if mock grievance already exists (by ID '1', '2', '3', '4' or 'local_1', etc)
        const exists = savedIds.has(mock.id) || 
                       savedIds.has(`local_${mock.id}`) ||
                       Array.from(savedIds).some(id => id.replace('local_', '') === mock.id);
        
        if (!exists) {
            console.log(`➕ Adding mock grievance: ${mock.title} (ID: ${mock.id})`);
            allGrievances.push(mock);
        }
    });
    
    // Sort by timestamp (newest first) - YOUR NEW GRIEVANCE SHOULD BE AT THE TOP!
    allGrievances.sort((a, b) => {
        const dateA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
        const dateB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
        return dateB - dateA; // Newest first
    });
    
    console.log(`✅ Total ${allGrievances.length} grievances (sorted by newest first)`);
    if (allGrievances.length > 0) {
        console.log('🆕 TOP GRIEVANCE (newest):', allGrievances[0].title, '| ID:', allGrievances[0].id);
        console.log('📋 All grievance titles:', allGrievances.map(g => g.title));
    }
    
    return allGrievances;
}

// Merge Firebase data with localStorage updates
function mergeWithLocalStorage() {
    const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
    console.log(`🔍 Checking ${saved.length} grievances in localStorage for merge...`);
    const savedMap = new Map();
    
    saved.forEach(g => {
        const id = g.id;
        savedMap.set(id, g);
        if (id.startsWith('local_')) {
            savedMap.set(id.substring(6), g);
        }
    });
    
    // Add new grievances from localStorage that aren't in Firebase
    saved.forEach(savedG => {
        const savedId = savedG.id;
        const existsInFirebase = grievances.some(g => 
            g.id === savedId || 
            (savedId.startsWith('local_') && g.id === savedId.substring(6)) ||
            (!savedId.startsWith('local_') && g.id === `local_${savedId}`)
        );
        
        if (!existsInFirebase) {
            console.log('➕ Adding new grievance from localStorage to Firebase list:', savedG.title || savedG.id);
            grievances.push({
                ...savedG,
                timestamp: savedG.timestamp ? 
                    (savedG.timestamp instanceof Date ? savedG.timestamp : 
                     (typeof savedG.timestamp === 'string' ? new Date(savedG.timestamp) : 
                      new Date(savedG.timestamp))) : new Date()
            });
        }
    });
    
    // Update grievances with localStorage data if it exists
    grievances = grievances.map(g => {
        const savedId = savedMap.get(g.id) || savedMap.get(`local_${g.id}`);
        if (savedId && savedId.updatedAt) {
            // Use saved version if it has more recent updates
            return {
                ...g,
                ...savedId,
                timestamp: g.timestamp // Keep original timestamp from Firebase
            };
        }
        return g;
    });
    
    // Sort by timestamp (newest first)
    grievances.sort((a, b) => {
        const dateA = a.timestamp instanceof Date ? a.timestamp : (a.timestamp?.toDate ? a.timestamp.toDate() : new Date(a.timestamp));
        const dateB = b.timestamp instanceof Date ? b.timestamp : (b.timestamp?.toDate ? b.timestamp.toDate() : new Date(b.timestamp));
        return dateB - dateA;
    });
}

// Render grievances list
function renderGrievances() {
    const container = document.getElementById('grievancesList');
    if (!container) {
        console.error('❌ Grievances container not found!');
        return;
    }
    
    container.innerHTML = '';

    if (grievances.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1 / -1; padding: 3rem;">No grievances found. Be the first to report an issue!</p>';
        console.log('📭 No grievances to display');
        return;
    }

    console.log(`🎴 Rendering ${grievances.length} grievance cards...`);
    console.log('📋 Grievances to render:', grievances.map(g => ({ id: g.id, title: g.title, date: g.timestamp })));
    
    grievances.forEach((grievance, index) => {
        try {
            const card = createGrievanceCard(grievance);
            container.appendChild(card);
            if (index === 0) {
                console.log('🆕 First grievance (newest):', grievance.title, '| ID:', grievance.id);
            }
        } catch (error) {
            console.error('❌ Error rendering grievance card:', error, grievance);
        }
    });
    console.log(`✅ All ${grievances.length} grievance cards rendered and visible on page`);
    
    // Verify cards are actually in the DOM
    const renderedCards = container.querySelectorAll('.grievance-card');
    console.log(`🔍 Verification: ${renderedCards.length} cards found in DOM`);
}

// Create grievance card element
function createGrievanceCard(grievance) {
    const card = document.createElement('div');
    card.className = 'grievance-card';
    card.onclick = () => {
        window.location.href = `grievance-detail.html?id=${grievance.id}`;
    };

    const statusClass = `status-${grievance.status || 'pending'}`;
    const categoryClass = `category-${grievance.category || 'other'}`;
    const categoryLabel = formatCategory(grievance.category);
    const statusLabel = formatStatus(grievance.status || 'pending');
    const date = formatDate(grievance.timestamp);

    card.innerHTML = `
        <div class="grievance-header">
            <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
                <span class="grievance-category ${categoryClass}">${categoryLabel}</span>
                <span class="grievance-status ${statusClass}">${statusLabel}</span>
            </div>
            <button class="delete-grievance-btn" title="Delete grievance" data-grievance-id="${grievance.id}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
        </div>
        <h3 class="grievance-title">${grievance.title}</h3>
        <p class="grievance-description">${grievance.description || 'No description provided'}</p>
        <div class="grievance-meta">
            <div class="grievance-date">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                ${date}
            </div>
            <div class="grievance-location">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                ${grievance.address || 'Hyderabad'}
            </div>
        </div>
    `;

    // Add delete button event listener (stop propagation so card click doesn't fire)
    const deleteBtn = card.querySelector('.delete-grievance-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click
            e.preventDefault();
            deleteGrievance(grievance.id);
        });
    }

    return card;
}

// Render map markers
function renderMapMarkers() {
    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    markers = [];

    grievances.forEach(grievance => {
        const marker = new google.maps.Marker({
            position: { lat: grievance.latitude, lng: grievance.longitude },
            map: map,
            title: grievance.title,
            icon: getMarkerIcon(grievance.category, grievance.status)
        });

        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="color: #fff; padding: 0.5rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; font-weight: 600;">${grievance.title}</h3>
                    <p style="margin: 0 0 0.5rem 0; font-size: 0.875rem; color: #94a3b8;">${grievance.description?.substring(0, 100)}...</p>
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        <span style="background: rgba(59, 130, 246, 0.2); color: #60a5fa; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">
                            ${formatCategory(grievance.category)}
                        </span>
                        <span style="background: rgba(16, 185, 129, 0.2); color: #10b981; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">
                            ${formatStatus(grievance.status || 'pending')}
                        </span>
                    </div>
                </div>
            `
        });

        marker.addListener('click', () => {
            infoWindow.open(map, marker);
        });

        markers.push(marker);
    });
}

// Get marker icon based on category and status
function getMarkerIcon(category, status) {
    const colors = {
        'potholes': '#f59e0b',
        'street-lights': '#fbbf24',
        'sanitation': '#ef4444',
        'drainage': '#3b82f6',
        'other': '#a78bfa'
    };

    const statusColors = {
        'pending': '#f59e0b',
        'in-progress': '#3b82f6',
        'resolved': '#10b981'
    };

    const color = statusColors[status] || colors[category] || '#a78bfa';

    return {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 2,
        scale: 8
    };
}

// Update statistics
function updateStatistics() {
    const total = grievances.length;
    const resolved = grievances.filter(g => g.status === 'resolved').length;
    const pending = grievances.filter(g => g.status === 'pending' || g.status === 'in-progress').length;
    
    // Calculate average resolution time (mock calculation)
    const avgResolutionTime = calculateAvgResolutionTime();

    document.getElementById('totalGrievances').textContent = total;
    document.getElementById('resolvedGrievances').textContent = resolved;
    document.getElementById('pendingGrievances').textContent = pending;
    document.getElementById('avgResolutionTime').textContent = avgResolutionTime;
    
    console.log('📊 Statistics updated:', { total, resolved, pending, avgResolutionTime });
}

// Calculate average resolution time (simplified)
function calculateAvgResolutionTime() {
    const resolvedGrievances = grievances.filter(g => g.status === 'resolved' && g.resolvedAt);
    if (resolvedGrievances.length === 0) return 0;

    const totalDays = resolvedGrievances.reduce((sum, g) => {
        const submitted = g.timestamp || new Date();
        const resolved = g.resolvedAt?.toDate ? g.resolvedAt.toDate() : new Date();
        const days = Math.ceil((resolved - submitted) / (1000 * 60 * 60 * 24));
        return sum + days;
    }, 0);

    return Math.round(totalDays / resolvedGrievances.length);
}

// Setup filter controls
function setupFilters() {
    const statusFilter = document.getElementById('statusFilter');
    const categoryFilter = document.getElementById('categoryFilter');

    [statusFilter, categoryFilter].forEach(filter => {
        filter.addEventListener('change', () => {
            applyFilters();
        });
    });
}

// Apply filters
function applyFilters() {
    const statusFilter = document.getElementById('statusFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;

    let filtered = grievances;

    if (statusFilter !== 'all') {
        filtered = filtered.filter(g => g.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
        filtered = filtered.filter(g => g.category === categoryFilter);
    }

    // Temporarily replace grievances for rendering
    const originalGrievances = grievances;
    grievances = filtered;
    renderGrievances();
    renderMapMarkers();
    grievances = originalGrievances;
}

// Format category name
function formatCategory(category) {
    return category?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || 'Other';
}

// Format status name
function formatStatus(status) {
    return status?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || 'Pending';
}

// Delete grievance
async function deleteGrievance(grievanceId) {
    const grievance = grievances.find(g => 
        g.id === grievanceId || 
        g.id === `local_${grievanceId}` ||
        g.id === grievanceId.replace('local_', '')
    );
    
    const grievanceTitle = grievance ? grievance.title : 'this grievance';
    if (!confirm(`Are you sure you want to delete "${grievanceTitle}"? This action cannot be undone.`)) {
        return;
    }

    console.log('🗑️ Deleting grievance:', grievanceId);

    try {
        // Delete from Firebase if available
        if (window.db && window.doc && window.deleteDoc) {
            try {
                // Only try to delete from Firebase if it's not a local_ prefixed ID
                if (!grievanceId.startsWith('local_')) {
                    const grievanceRef = window.doc(window.db, 'grievances', grievanceId);
                    await window.deleteDoc(grievanceRef);
                    console.log('✅ Deleted from Firebase');
                }
            } catch (firebaseError) {
                console.warn('⚠️ Firebase delete failed (may not exist in Firebase):', firebaseError);
            }
        }

        // Delete from localStorage
        const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
        const filtered = saved.filter(g => {
            // Handle different ID formats
            return g.id !== grievanceId && 
                   g.id !== `local_${grievanceId}` &&
                   g.id !== grievanceId.replace('local_', '');
        });
        
        localStorage.setItem('grievances', JSON.stringify(filtered));
        console.log('✅ Deleted from localStorage');

        // Remove from current grievances array
        grievances = grievances.filter(g => {
            return g.id !== grievanceId && 
                   g.id !== `local_${grievanceId}` &&
                   g.id !== grievanceId.replace('local_', '');
        });

        // Re-render the list
        renderGrievances();
        renderMapMarkers();
        updateStatistics();

        console.log('✅ Grievance deleted successfully');
    } catch (error) {
        console.error('❌ Error deleting grievance:', error);
        alert('Error deleting grievance. Please try again.');
    }
}

// Format date
function formatDate(date) {
    if (!date) return 'N/A';
    const d = date instanceof Date ? date : date.toDate();
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Show/hide loading
function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

// Helper function to test localStorage - can be called from browser console
window.debugGrievances = function() {
    const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
    console.log('🔍 DEBUG: Grievances in localStorage:', saved);
    console.log('📊 Total count:', saved.length);
    saved.forEach((g, i) => {
        console.log(`${i + 1}. ID: ${g.id}, Title: ${g.title}, Date: ${g.timestamp}`);
    });
    return saved;
};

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

// Mock data for demonstration (when Firebase is not configured)
function getMockGrievances() {
    return [
        {
            id: '1',
            title: 'Large pothole on main road near college',
            description: 'A deep pothole causing traffic issues and potential accidents. Located near the main entrance of the college campus.',
            category: 'potholes',
            status: 'pending',
            latitude: 17.3850,
            longitude: 78.4867,
            address: 'HITEC City, Hyderabad',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
            id: '2',
            title: 'Street light not working',
            description: 'Multiple street lights are not functioning in the residential area, creating safety concerns at night.',
            category: 'street-lights',
            status: 'in-progress',
            latitude: 17.4250,
            longitude: 78.4767,
            address: 'Gachibowli, Hyderabad',
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
        },
        {
            id: '3',
            title: 'Garbage collection issue',
            description: 'Garbage is not being collected regularly, leading to accumulation and foul smell in the neighborhood.',
            category: 'sanitation',
            status: 'resolved',
            latitude: 17.3650,
            longitude: 78.4967,
            address: 'Kondapur, Hyderabad',
            timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
            id: '4',
            title: 'Drainage blockage',
            description: 'Severe waterlogging during rains due to blocked drainage system near the community center.',
            category: 'drainage',
            status: 'pending',
            latitude: 17.4050,
            longitude: 78.4667,
            address: 'Madhapur, Hyderabad',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
    ];
}
