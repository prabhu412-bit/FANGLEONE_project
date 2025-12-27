// Grievance Detail Page Logic

let map;
let marker;
let grievanceData = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    checkAuthState();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    const grievanceId = getGrievanceIdFromURL();
    if (grievanceId) {
        await loadGrievanceDetail(grievanceId);
    } else {
        showError();
    }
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

// Get grievance ID from URL
function getGrievanceIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id') || params.get('grievanceId');
}

// Load grievance detail
async function loadGrievanceDetail(id) {
    try {
        // Try Firebase first if available
        if (window.db && window.getDoc) {
            try {
                const docRef = window.doc(window.db, 'grievances', id);
                const docSnap = await window.getDoc(docRef);
                
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    grievanceData = {
                        id: docSnap.id,
                        ...data,
                        timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(data.timestamp || data.createdAt)
                    };
                    renderGrievanceDetail();
                    return;
                }
            } catch (firebaseError) {
                console.log('Firebase query failed, trying localStorage:', firebaseError);
            }
        }

        // Try localStorage
        const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
        let found = saved.find(g => g.id === id || g.id === `local_${id}` || g.id === `4`);
        
        // If not found, try checking mock data IDs (for demo purposes)
        if (!found && (id === '1' || id === '2' || id === '3' || id === '4')) {
            // Load mock data as fallback
            const mockGrievances = getMockGrievances();
            found = mockGrievances.find(g => g.id === id);
        }
        
        if (found) {
            grievanceData = found;
            // Ensure timestamp is a Date object
            if (grievanceData.timestamp) {
                grievanceData.timestamp = grievanceData.timestamp instanceof Date 
                    ? grievanceData.timestamp 
                    : new Date(grievanceData.timestamp);
            } else if (grievanceData.createdAt) {
                grievanceData.timestamp = new Date(grievanceData.createdAt);
            } else {
                grievanceData.timestamp = new Date();
            }
            renderGrievanceDetail();
        } else {
            showError();
        }
    } catch (error) {
        console.error('Error loading grievance:', error);
        showError();
    }
}

// Mock grievances for demo
function getMockGrievances() {
    return [
        {
            id: '1',
            title: 'Large pothole on main road near college',
            description: 'A deep pothole causing traffic issues and potential accidents. Located near the main entrance of the college campus. This issue needs immediate attention as it poses a risk to vehicles and pedestrians.',
            category: 'potholes',
            status: 'pending',
            latitude: 17.3850,
            longitude: 78.4867,
            address: 'HITEC City, Hyderabad, Telangana 500081',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            reporterName: 'John Doe',
            reporterEmail: 'john.doe@example.com',
            reporterPhone: '+91 98765 43210',
            priority: 'medium'
        },
        {
            id: '2',
            title: 'Street light not working',
            description: 'Multiple street lights are not functioning in the residential area, creating safety concerns at night. This has been an ongoing issue for the past week.',
            category: 'street-lights',
            status: 'in-progress',
            latitude: 17.4250,
            longitude: 78.4767,
            address: 'Gachibowli, Hyderabad, Telangana 500032',
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            reporterName: 'Jane Smith',
            reporterEmail: 'jane.smith@example.com',
            reporterPhone: '+91 98765 43211',
            priority: 'high'
        },
        {
            id: '3',
            title: 'Garbage collection issue',
            description: 'Garbage is not being collected regularly, leading to accumulation and foul smell in the neighborhood. The garbage bins are overflowing.',
            category: 'sanitation',
            status: 'resolved',
            latitude: 17.3650,
            longitude: 78.4967,
            address: 'Kondapur, Hyderabad, Telangana 500084',
            timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            reporterName: 'Bob Johnson',
            reporterEmail: 'bob.johnson@example.com',
            reporterPhone: '+91 98765 43212',
            priority: 'medium'
        },
        {
            id: '4',
            title: 'Drainage blockage',
            description: 'Severe waterlogging during rains due to blocked drainage system near the community center. The water accumulates quickly and takes hours to drain, causing inconvenience to residents.',
            category: 'drainage',
            status: 'pending',
            latitude: 17.4050,
            longitude: 78.4667,
            address: 'Madhapur, Hyderabad, Telangana 500081',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            reporterName: 'Alice Williams',
            reporterEmail: 'alice.williams@example.com',
            reporterPhone: '+91 98765 43213',
            priority: 'high'
        }
    ];
}

// Render grievance detail
function renderGrievanceDetail() {
    if (!grievanceData) {
        showError();
        return;
    }

    // Hide loading, show content
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('detailContent').style.display = 'block';

    // Set category badge
    const categoryBadge = document.getElementById('categoryBadge');
    categoryBadge.textContent = formatCategory(grievanceData.category);
    categoryBadge.className = `grievance-category category-${grievanceData.category}`;

    // Set status badge
    const statusBadge = document.getElementById('statusBadge');
    statusBadge.textContent = formatStatus(grievanceData.status || 'pending');
    statusBadge.className = `grievance-status status-${grievanceData.status || 'pending'}`;

    // Set priority badge
    const priorityBadge = document.getElementById('priorityBadge');
    if (grievanceData.priority) {
        priorityBadge.textContent = `Priority: ${grievanceData.priority.toUpperCase()}`;
        priorityBadge.className = `priority-badge priority-${grievanceData.priority}`;
        priorityBadge.style.display = 'inline-block';
    } else {
        priorityBadge.style.display = 'none';
    }

    // Set title
    document.getElementById('detailTitle').textContent = grievanceData.title;

    // Set date
    document.getElementById('detailDate').textContent = formatDate(grievanceData.timestamp);

    // Set address
    document.getElementById('detailAddress').textContent = grievanceData.address || 'Location not specified';

    // Set reference ID
    document.getElementById('referenceId').textContent = grievanceData.id.substring(0, 8).toUpperCase();

    // Set description
    document.getElementById('detailDescription').textContent = grievanceData.description || 'No description provided';

    // Set reporter info
    document.getElementById('reporterName').textContent = grievanceData.reporterName || 'Anonymous';
    document.getElementById('reporterEmail').textContent = grievanceData.reporterEmail || 'N/A';
    document.getElementById('reporterPhone').textContent = grievanceData.reporterPhone || 'N/A';

    // Initialize map
    initializeMap();

    // Render timeline
    renderTimeline();
    
    // Set current status in update form
    setCurrentStatus();
}

// Initialize map for detail view
function initializeMap() {
    if (!grievanceData.latitude || !grievanceData.longitude) return;

    const position = {
        lat: grievanceData.latitude,
        lng: grievanceData.longitude
    };

    map = new google.maps.Map(document.getElementById('detailMap'), {
        center: position,
        zoom: 16,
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

    marker = new google.maps.Marker({
        position: position,
        map: map,
        title: grievanceData.title,
        icon: getMarkerIcon(grievanceData.category, grievanceData.status)
    });

    const infoWindow = new google.maps.InfoWindow({
        content: `
            <div style="color: #fff; padding: 0.5rem;">
                <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; font-weight: 600;">${grievanceData.title}</h3>
                <p style="margin: 0; font-size: 0.875rem; color: #94a3b8;">${grievanceData.address || 'Location'}</p>
            </div>
        `
    });

    marker.addListener('click', () => {
        infoWindow.open(map, marker);
    });

    infoWindow.open(map, marker);
}

// Get marker icon
function getMarkerIcon(category, status) {
    const statusColors = {
        'pending': '#f59e0b',
        'in-progress': '#3b82f6',
        'resolved': '#10b981'
    };

    const color = statusColors[status] || '#a78bfa';

    return {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 3,
        scale: 12
    };
}

// Render status timeline
function renderTimeline() {
    const timeline = document.getElementById('statusTimeline');
    timeline.innerHTML = '';

    const events = [
        {
            status: 'pending',
            label: 'Reported',
            date: grievanceData.timestamp,
            icon: '📝'
        }
    ];

    if (grievanceData.status === 'in-progress' || grievanceData.status === 'resolved') {
        events.push({
            status: 'in-progress',
            label: 'In Progress',
            date: grievanceData.updatedAt ? new Date(grievanceData.updatedAt) : new Date(grievanceData.timestamp.getTime() + 86400000),
            icon: '⚙️'
        });
    }

    if (grievanceData.status === 'resolved') {
        events.push({
            status: 'resolved',
            label: 'Resolved',
            date: grievanceData.resolvedAt ? (grievanceData.resolvedAt.toDate ? grievanceData.resolvedAt.toDate() : new Date(grievanceData.resolvedAt)) : new Date(),
            icon: '✅'
        });
    }

    events.forEach((event, index) => {
        const timelineItem = document.createElement('div');
        timelineItem.className = `timeline-item ${index === events.length - 1 ? 'active' : ''}`;
        timelineItem.innerHTML = `
            <div class="timeline-icon">${event.icon}</div>
            <div class="timeline-content">
                <h3>${event.label}</h3>
                <p>${formatDate(event.date)}</p>
            </div>
        `;
        timeline.appendChild(timelineItem);
    });
}

// Show error state
function showError() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'flex';
}

// Format category
function formatCategory(category) {
    return category?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || 'Other';
}

// Format status
function formatStatus(status) {
    return status?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || 'Pending';
}

// Format date
function formatDate(date) {
    if (!date) return 'N/A';
    const d = date instanceof Date ? date : (date.toDate ? date.toDate() : new Date(date));
    return d.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Share grievance
function shareGrievance() {
    if (navigator.share) {
        navigator.share({
            title: grievanceData.title,
            text: `Check out this civic issue: ${grievanceData.title}`,
            url: window.location.href
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            alert('Link copied to clipboard!');
        });
    }
}

// Update grievance status
async function updateGrievanceStatus() {
    const newStatus = document.getElementById('updateStatus').value;
    const note = document.getElementById('updateNote').value;
    const updatedBy = document.getElementById('updateBy').value || 'Admin';
    const messageDiv = document.getElementById('updateMessage');
    const updateBtn = document.getElementById('updateStatusBtn');
    
    if (!newStatus) {
        messageDiv.textContent = 'Please select a status';
        messageDiv.className = 'update-message error';
        return;
    }
    
    if (newStatus === grievanceData.status) {
        messageDiv.textContent = 'This status is already set';
        messageDiv.className = 'update-message error';
        return;
    }
    
    // Disable button during update
    updateBtn.disabled = true;
    updateBtn.innerHTML = '<div class="spinner" style="width: 20px; height: 20px; border-width: 2px; margin: 0 auto;"></div> Updating...';
    
    try {
        const updateData = {
            status: newStatus,
            updatedAt: new Date().toISOString(),
            updatedBy: updatedBy,
            lastNote: note || null
        };
        
        // If resolving, set resolvedAt
        if (newStatus === 'resolved') {
            updateData.resolvedAt = window.Timestamp ? window.Timestamp.now() : new Date().toISOString();
        }
        
        // Update in Firebase if available
        if (window.db && window.updateDoc && window.doc) {
            try {
                const docRef = window.doc(window.db, 'grievances', grievanceData.id);
                await window.updateDoc(docRef, updateData);
            } catch (firebaseError) {
                console.log('Firebase update failed, using localStorage:', firebaseError);
                // Fallback to localStorage
                updateLocalStorage(updateData);
            }
        } else {
            // Update in localStorage
            updateLocalStorage(updateData);
        }
        
        // Update local data
        Object.assign(grievanceData, updateData);
        
        // Update UI
        const statusBadge = document.getElementById('statusBadge');
        statusBadge.textContent = formatStatus(newStatus);
        statusBadge.className = `grievance-status status-${newStatus}`;
        
        // Re-render timeline
        renderTimeline();
        
        // Update marker icon if map is initialized
        if (marker && map) {
            marker.setIcon(getMarkerIcon(grievanceData.category, newStatus));
        }
        
        // Show success message
        messageDiv.textContent = 'Status updated successfully!';
        messageDiv.className = 'update-message success';
        
        // Clear form
        document.getElementById('updateStatus').value = '';
        document.getElementById('updateNote').value = '';
        document.getElementById('updateBy').value = '';
        
        // Hide message after 3 seconds
        setTimeout(() => {
            messageDiv.className = 'update-message';
            messageDiv.textContent = '';
        }, 3000);
        
    } catch (error) {
        console.error('Error updating status:', error);
        messageDiv.textContent = 'Error updating status. Please try again.';
        messageDiv.className = 'update-message error';
    } finally {
        // Re-enable button
        updateBtn.disabled = false;
        updateBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            Update Status
        `;
    }
}

// Update localStorage
function updateLocalStorage(updateData) {
    const saved = JSON.parse(localStorage.getItem('grievances') || '[]');
    
    // Try to find the grievance by various ID formats
    let index = saved.findIndex(g => 
        g.id === grievanceData.id || 
        g.id === `local_${grievanceData.id}` ||
        g.id === grievanceData.id.replace('local_', '')
    );
    
    // If not found, create a new entry from grievanceData
    if (index === -1) {
        // Create a new entry based on current grievanceData
        const newEntry = {
            ...grievanceData,
            id: grievanceData.id.startsWith('local_') ? grievanceData.id : `local_${grievanceData.id}`,
            ...updateData
        };
        saved.push(newEntry);
        index = saved.length - 1;
    } else {
        // Update existing entry
        saved[index] = {
            ...saved[index],
            ...updateData,
            // Preserve resolvedAt if it exists and we're not resolving
            resolvedAt: updateData.resolvedAt ? (updateData.resolvedAt instanceof Date ? updateData.resolvedAt : new Date(updateData.resolvedAt)) : (saved[index].resolvedAt ? (saved[index].resolvedAt instanceof Date ? saved[index].resolvedAt : new Date(saved[index].resolvedAt)) : null)
        };
    }
    
    // Ensure timestamp is stored as ISO string for JSON serialization
    if (saved[index].timestamp && saved[index].timestamp instanceof Date) {
        saved[index].timestamp = saved[index].timestamp.toISOString();
    }
    if (saved[index].resolvedAt && saved[index].resolvedAt instanceof Date) {
        saved[index].resolvedAt = saved[index].resolvedAt.toISOString();
    }
    
    localStorage.setItem('grievances', JSON.stringify(saved));
    console.log('Updated localStorage with status:', updateData.status);
}

// Set current status in select when page loads
function setCurrentStatus() {
    if (grievanceData && grievanceData.status) {
        const statusSelect = document.getElementById('updateStatus');
        if (statusSelect) {
            // Don't pre-select, let user choose
            // But we can add a placeholder or hint
            statusSelect.value = '';
            
            // Add a helper text showing current status
            const currentStatusText = document.createElement('small');
            currentStatusText.style.cssText = 'color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem;';
            currentStatusText.textContent = `Current status: ${formatStatus(grievanceData.status)}`;
            statusSelect.parentNode.appendChild(currentStatusText);
        }
    }
}
