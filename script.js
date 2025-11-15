// ===========================
// Authentication Functions
// ===========================

// Register User
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;
    const messageDiv = document.getElementById('registerMessage');

    try {
        const userCredential = await fbAuth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Save user data to Firestore
        await fbDb.collection('users').doc(user.uid).set({
            email: email,
            name: name,
            role: role,
            createdAt: new Date(),
            listings: []
        });

        showMessage(messageDiv, 'Registration successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'login.html', 2000);
    } catch (error) {
        showMessage(messageDiv, 'Registration failed: ' + error.message, 'error');
    }
});

// Login User
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const messageDiv = document.getElementById('loginMessage');

    try {
        const userCredential = await fbAuth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Get user role
        const userDoc = await fbDb.collection('users').doc(user.uid).get();
        const role = userDoc.data().role;

        showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
        
        setTimeout(() => {
            if (role === 'host') {
                window.location.href = 'host.html';
            } else if (role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'guest.html';
            }
        }, 1500);
    } catch (error) {
        showMessage(messageDiv, 'Login failed: ' + error.message, 'error');
    }
});

// Logout User
document.getElementById('logoutLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    fbAuth.signOut().then(() => {
        window.location.href = 'index.html';
    });
});

// Update Navigation Based on Auth Status
fbAuth.onAuthStateChanged((user) => {
    const loginLink = document.getElementById('loginLink');
    const logoutLink = document.getElementById('logoutLink');
    const dashboardLink = document.getElementById('dashboardLink');
    const hostDashboardLink = document.getElementById('hostDashboardLink');
    const adminLink = document.getElementById('adminLink');

    if (user) {
        if (loginLink) loginLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'block';

        // Get user role
        fbDb.collection('users').doc(user.uid).get().then((doc) => {
            const role = doc.data()?.role;
            if (role === 'host' && hostDashboardLink) {
                hostDashboardLink.href = 'host.html';
                hostDashboardLink.style.display = 'block';
            }
            if (role === 'admin' && adminLink) {
                adminLink.href = 'admin.html';
                adminLink.style.display = 'block';
            }
            if (role === 'guest' && dashboardLink) {
                dashboardLink.style.display = 'block';
            }
        });
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (logoutLink) logoutLink.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (hostDashboardLink) hostDashboardLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
});

// ===========================
// Listings Functions
// ===========================

// Load Stays
async function loadStays() {
    const container = document.getElementById('staysContainer');
    if (!container) return;

    container.innerHTML = '<p>Loading stays...</p>';
    
    try {
        const snapshot = await fbDb.collection('listings').where('type', '==', 'stay').get();
        let staysHTML = '';

        if (snapshot.empty) {
            staysHTML = '<p>No stays available yet. Be the first to list!</p>';
        } else {
            snapshot.forEach((doc) => {
                const stay = doc.data();
                staysHTML += createListingCard(doc.id, stay);
            });
        }

        container.innerHTML = staysHTML;
        addListingCardListeners();
    } catch (error) {
        console.error('Error loading stays:', error);
        container.innerHTML = '<p>Error loading stays: ' + error.message + '</p>';
    }
}

// Load Meals
async function loadMeals() {
    const container = document.getElementById('mealsContainer');
    if (!container) return;

    container.innerHTML = '<p>Loading meals...</p>';
    
    try {
        const snapshot = await fbDb.collection('listings').where('type', '==', 'meal').get();
        let mealsHTML = '';

        if (snapshot.empty) {
            mealsHTML = '<p>No meals available yet. Be the first to list!</p>';
        } else {
            snapshot.forEach((doc) => {
                const meal = doc.data();
                mealsHTML += createListingCard(doc.id, meal);
            });
        }

        container.innerHTML = mealsHTML;
        addListingCardListeners();
    } catch (error) {
        console.error('Error loading meals:', error);
        container.innerHTML = '<p>Error loading meals: ' + error.message + '</p>';
    }
}

// Create Listing Card HTML
function createListingCard(id, listing) {
    return `
        <div class="listing-card" data-listing-id="${id}" data-type="${listing.type}">
            <img src="${listing.imageUrl || '/placeholder.svg'}" alt="${listing.title}" class="listing-image">
            <div class="listing-info">
                <h3 class="listing-title">${listing.title}</h3>
                <p class="listing-location">📍 ${listing.location}</p>
                <p class="listing-description">${listing.description.substring(0, 100)}...</p>
                <p class="listing-price">$${listing.price} per ${listing.type === 'stay' ? 'night' : 'serving'}</p>
                <div class="listing-actions">
                    <button class="btn btn-primary view-details">View Details</button>
                    <button class="btn btn-secondary book-now">Book</button>
                </div>
            </div>
        </div>
    `;
}

// Add Event Listeners to Listing Cards
function addListingCardListeners() {
    document.querySelectorAll('.listing-card').forEach((card) => {
        const viewBtn = card.querySelector('.view-details');
        const bookBtn = card.querySelector('.book-now');

        viewBtn?.addEventListener('click', () => showListingDetails(card.dataset.listingId));
        bookBtn?.addEventListener('click', () => startBooking(card.dataset.listingId));
    });
}

// Show Listing Details Modal
async function showListingDetails(listingId) {
    try {
        const doc = await fbDb.collection('listings').doc(listingId).get();
        const listing = doc.data();
        const modalId = listing.type === 'stay' ? 'stayModal' : 'mealModal';
        const detailsId = listing.type === 'stay' ? 'stayDetails' : 'mealDetails';

        const modal = document.getElementById(modalId);
        const detailsDiv = document.getElementById(detailsId);

        detailsDiv.innerHTML = `
            <img src="${listing.imageUrl || '/placeholder.svg'}" alt="${listing.title}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">
            <h3>${listing.title}</h3>
            <p><strong>Location:</strong> ${listing.location}</p>
            <p><strong>Price:</strong> $${listing.price}</p>
            <p><strong>Host:</strong> ${listing.hostName}</p>
            <p><strong>Description:</strong> ${listing.description}</p>
            <button class="btn btn-primary" onclick="startBooking('${listingId}')">Book Now</button>
        `;

        modal.classList.add('show');
    } catch (error) {
        console.error('Error loading listing details:', error);
    }
}

// Start Booking Process
function startBooking(listingId) {
    const user = fbAuth.currentUser;
    if (!user) {
        alert('Please login to book');
        window.location.href = 'login.html';
        return;
    }
    
    sessionStorage.setItem('bookingListingId', listingId);
    window.location.href = 'booking.html';
}

// Load Host Listings
async function loadHostListings() {
    const user = fbAuth.currentUser;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const container = document.getElementById('hostListingsContainer');
    if (!container) return;

    try {
        const snapshot = await fbDb.collection('listings').where('hostId', '==', user.uid).get();
        let listingsHTML = '';

        if (snapshot.empty) {
            listingsHTML = '<p>You haven\'t created any listings yet. <a href="add-listing.html">Create one now!</a></p>';
        } else {
            snapshot.forEach((doc) => {
                const listing = doc.data();
                listingsHTML += `
                    <div class="listing-card">
                        <img src="${listing.imageUrl || '/placeholder.svg'}" alt="${listing.title}" class="listing-image">
                        <div class="listing-info">
                            <h3 class="listing-title">${listing.title}</h3>
                            <p class="listing-location">📍 ${listing.location}</p>
                            <p class="listing-price">$${listing.price}</p>
                            <div class="listing-actions">
                                <button class="btn btn-secondary" onclick="editListing('${doc.id}')">Edit</button>
                                <button class="btn btn-secondary" onclick="deleteListing('${doc.id}')">Delete</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        container.innerHTML = listingsHTML;
    } catch (error) {
        console.error('Error loading host listings:', error);
        container.innerHTML = '<p>Error loading listings</p>';
    }
}

// Add New Listing
document.getElementById('addListingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = fbAuth.currentUser;

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const type = document.getElementById('listingType').value;
    const title = document.getElementById('listingTitle').value;
    const description = document.getElementById('listingDescription').value;
    const price = parseFloat(document.getElementById('listingPrice').value);
    const location = document.getElementById('listingLocation').value;
    const imageFile = document.getElementById('listingImage').files[0];
    const messageDiv = document.getElementById('addListingMessage');

    try {
        let imageUrl = '';

        // Upload image to Firebase Storage
        if (imageFile) {
            const storageRef = fbStorage.ref('listings/' + Date.now() + '_' + imageFile.name);
            const uploadTask = await storageRef.put(imageFile);
            imageUrl = await uploadTask.ref.getDownloadURL();
        }

        // Get host name
        const userDoc = await fbDb.collection('users').doc(user.uid).get();
        const hostName = userDoc.data().name;

        // Save listing to Firestore
        const listingRef = await fbDb.collection('listings').add({
            type: type,
            title: title,
            description: description,
            price: price,
            location: location,
            imageUrl: imageUrl,
            hostId: user.uid,
            hostName: hostName,
            createdAt: new Date(),
            status: 'pending'
        });

        showMessage(messageDiv, 'Listing created successfully!', 'success');
        setTimeout(() => window.location.href = 'host.html', 2000);
    } catch (error) {
        showMessage(messageDiv, 'Error creating listing: ' + error.message, 'error');
    }
});

// Edit Listing
function editListing(listingId) {
    // Implementation for editing
    alert('Edit functionality coming soon!');
}

// Delete Listing
async function deleteListing(listingId) {
    if (confirm('Are you sure you want to delete this listing?')) {
        try {
            await fbDb.collection('listings').doc(listingId).delete();
            loadHostListings();
        } catch (error) {
            console.error('Error deleting listing:', error);
        }
    }
}

// ===========================
// Booking Functions
// ===========================

// Process Booking
document.getElementById('confirmBookingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = fbAuth.currentUser;

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const listingId = sessionStorage.getItem('bookingListingId');
    const checkInDate = document.getElementById('checkInDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;
    const guests = parseInt(document.getElementById('guests').value);
    const specialRequests = document.getElementById('specialRequests').value;

    try {
        // Get listing details
        const listingDoc = await fbDb.collection('listings').doc(listingId).get();
        const listing = listingDoc.data();

        // Create booking
        const bookingRef = await fbDb.collection('bookings').add({
            listingId: listingId,
            listingTitle: listing.title,
            userId: user.uid,
            checkInDate: checkInDate,
            checkOutDate: checkOutDate,
            guests: guests,
            specialRequests: specialRequests,
            price: listing.price,
            status: 'confirmed',
            createdAt: new Date()
        });

        // Show confirmation
        document.getElementById('bookingForm').style.display = 'none';
        document.getElementById('confirmationMessage').style.display = 'block';
        document.getElementById('confirmationDetails').innerHTML = `
            <p><strong>Booking ID:</strong> ${bookingRef.id}</p>
            <p><strong>Listing:</strong> ${listing.title}</p>
            <p><strong>Check-in:</strong> ${checkInDate}</p>
            <p><strong>Check-out:</strong> ${checkOutDate}</p>
            <p><strong>Guests:</strong> ${guests}</p>
            <p><strong>Total Price:</strong> $${listing.price * guests}</p>
        `;

        // Save booking to user's profile
        await fbDb.collection('users').doc(user.uid).update({
            bookings: firebase.firestore.FieldValue.arrayUnion(bookingRef.id)
        });
    } catch (error) {
        console.error('Error confirming booking:', error);
        alert('Error confirming booking: ' + error.message);
    }
});

// Load Booking Details
async function loadBookingForModal() {
    const user = fbAuth.currentUser;
    if (!user) return;

    const listingId = sessionStorage.getItem('bookingListingId');
    if (!listingId) return;

    try {
        const doc = await fbDb.collection('listings').doc(listingId).get();
        const listing = doc.data();

        document.getElementById('listingInfo').innerHTML = `
            <h4>${listing.title}</h4>
            <p>📍 ${listing.location}</p>
            <p>Price: $${listing.price} per night</p>
        `;
    } catch (error) {
        console.error('Error loading booking details:', error);
    }
}

// ===========================
// Chatbot Functions
// ===========================

const chatbotResponses = {
    greeting: [
        'Hello! How can I help you today?',
        'Hi there! What would you like to know?',
        'Welcome! Ask me anything about our stays and meals!'
    ],
    stays: [
        'We offer amazing stays in beautiful locations worldwide. Browse our collection on the Stays page!',
        'Looking for accommodation? Check out our stays with affordable prices and great reviews!'
    ],
    meals: [
        'Try our delicious meals prepared by local hosts. Visit the Meals page to explore!',
        'Our meals offer authentic culinary experiences. Would you like to know more?'
    ],
    booking: [
        'To book a stay or meal, simply browse our listings and click "Book Now".',
        'Booking is easy! Select your dates, guests, and confirm. You\'ll get an instant confirmation!'
    ],
    support: [
        'We\'re here to help 24/7! Feel free to ask any questions about our platform.',
        'Need assistance? Our support team is always ready to help!'
    ],
    default: [
        'That\'s an interesting question! You can browse our stays and meals to find what you\'re looking for.',
        'I\'m here to help with bookings, stays, and meals. What would you like to know?'
    ]
};

// Chat Functionality
document.getElementById('sendBtn')?.addEventListener('click', sendMessage);
document.getElementById('userInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function sendMessage() {
    const input = document.getElementById('userInput');
    const userMessage = input.value.trim();

    if (!userMessage) return;

    // Add user message to chat
    const messagesDiv = document.getElementById('chatMessages');
    messagesDiv.innerHTML += `
        <div class="message user-message">
            <p>${escapeHtml(userMessage)}</p>
        </div>
    `;

    // Get bot response
    const botResponse = getBotResponse(userMessage);
    setTimeout(() => {
        messagesDiv.innerHTML += `
            <div class="message bot-message">
                <p>${botResponse}</p>
            </div>
        `;
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }, 500);

    input.value = '';
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getBotResponse(message) {
    message = message.toLowerCase();

    if (message.includes('hello') || message.includes('hi')) {
        return chatbotResponses.greeting[Math.floor(Math.random() * chatbotResponses.greeting.length)];
    } else if (message.includes('stay') || message.includes('accommodation')) {
        return chatbotResponses.stays[Math.floor(Math.random() * chatbotResponses.stays.length)];
    } else if (message.includes('meal') || message.includes('food') || message.includes('eat')) {
        return chatbotResponses.meals[Math.floor(Math.random() * chatbotResponses.meals.length)];
    } else if (message.includes('book') || message.includes('reservation') || message.includes('booking')) {
        return chatbotResponses.booking[Math.floor(Math.random() * chatbotResponses.booking.length)];
    } else if (message.includes('support') || message.includes('help')) {
        return chatbotResponses.support[Math.floor(Math.random() * chatbotResponses.support.length)];
    } else {
        return chatbotResponses.default[Math.floor(Math.random() * chatbotResponses.default.length)];
    }
}

// ===========================
// Location Functions
// ===========================

// Get User Location
document.getElementById('getLocationBtn')?.addEventListener('click', getUserLocation);

function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition, showError);
    } else {
        alert('Geolocation is not supported by your browser');
    }
}

function showPosition(position) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    const latEl = document.getElementById('latitude');
    const lngEl = document.getElementById('longitude');
    if (latEl) latEl.textContent = latitude.toFixed(6);
    if (lngEl) lngEl.textContent = longitude.toFixed(6);

    const mapDiv = document.getElementById('map');
    if (!mapDiv) return;

    // If Leaflet is available, use it (no API key required)
    if (typeof L !== 'undefined') {
        try {
            // Reuse existing map if present
            if (window._leafletMap) {
                window._leafletMap.setView([latitude, longitude], 13);
                if (window._leafletMarker) window._leafletMarker.setLatLng([latitude, longitude]);
                else window._leafletMarker = L.marker([latitude, longitude]).addTo(window._leafletMap);
            } else {
                window._leafletMap = L.map('map').setView([latitude, longitude], 13);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19,
                    attribution: '&copy; OpenStreetMap contributors'
                }).addTo(window._leafletMap);
                window._leafletMarker = L.marker([latitude, longitude]).addTo(window._leafletMap);
            }
        } catch (err) {
            console.error('Leaflet map error:', err);
            mapDiv.innerHTML = '<div style="padding:1rem; color:#666; background:#f8f8f8;">Map not available.</div>';
        }
        return;
    }

    // Fallback: if Google Maps is available, use it
    if (typeof google !== 'undefined' && google.maps) {
        const map = new google.maps.Map(mapDiv, {
            zoom: 15,
            center: { lat: latitude, lng: longitude }
        });

        new google.maps.Marker({
            position: { lat: latitude, lng: longitude },
            map: map,
            title: 'Your Location'
        });
        return;
    }

    // Otherwise show a friendly fallback
    mapDiv.innerHTML = '<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#f0f0f0; color:#666;"><p>Map not available. Install Leaflet or provide a Maps API key.</p></div>';
}

function showError(error) {
    switch(error.code) {
        case error.PERMISSION_DENIED:
            alert('User denied the request for Geolocation.');
            break;
        case error.POSITION_UNAVAILABLE:
            alert('Location information is unavailable.');
            break;
        case error.TIMEOUT:
            alert('The request to get user location timed out.');
            break;
    }
}

// ===========================
// Admin Functions
// ===========================

// Load Admin Data
async function loadAdminData() {
    const user = fbAuth.currentUser;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Load users
    loadUsers();
    loadAdminListings();
    loadBookings();
}

// Load Users for Admin
async function loadUsers() {
    try {
        const snapshot = await fbDb.collection('users').get();
        let usersHTML = '';

        snapshot.forEach((doc) => {
            const user = doc.data();
            usersHTML += `
                <tr>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>
                        <button class="btn btn-secondary" onclick="manageUser('${doc.id}', '${user.role}')">Manage</button>
                    </td>
                </tr>
            `;
        });

        document.getElementById('usersTable').innerHTML = usersHTML;
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Load Admin Listings
async function loadAdminListings() {
    try {
        const snapshot = await fbDb.collection('listings').get();
        let listingsHTML = '';

        snapshot.forEach((doc) => {
            const listing = doc.data();
            listingsHTML += `
                <div class="listing-card">
                    <img src="${listing.imageUrl || '/placeholder.svg'}" alt="${listing.title}" class="listing-image">
                    <div class="listing-info">
                        <h3 class="listing-title">${listing.title}</h3>
                        <p><strong>Status:</strong> ${listing.status}</p>
                        <button class="btn btn-primary" onclick="approveListing('${doc.id}')">Approve</button>
                        <button class="btn btn-secondary" onclick="removeListing('${doc.id}')">Remove</button>
                    </div>
                </div>
            `;
        });

        document.getElementById('listingsContainer').innerHTML = listingsHTML;
    } catch (error) {
        console.error('Error loading listings:', error);
    }
}

// Load Bookings for Admin
async function loadBookings() {
    try {
        const snapshot = await fbDb.collection('bookings').get();
        let bookingsHTML = '';

        snapshot.forEach((doc) => {
            const booking = doc.data();
            bookingsHTML += `
                <tr>
                    <td>${doc.id.substring(0, 8)}...</td>
                    <td>${booking.userId.substring(0, 8)}...</td>
                    <td>${booking.listingTitle}</td>
                    <td>${booking.createdAt.toDate().toLocaleDateString()}</td>
                    <td>${booking.status}</td>
                </tr>
            `;
        });

        document.getElementById('bookingsTable').innerHTML = bookingsHTML;
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Approve Listing
async function approveListing(listingId) {
    try {
        await fbDb.collection('listings').doc(listingId).update({ status: 'approved' });
        loadAdminListings();
    } catch (error) {
        console.error('Error approving listing:', error);
    }
}

// Remove Listing
async function removeListing(listingId) {
    if (confirm('Are you sure?')) {
        try {
            await fbDb.collection('listings').doc(listingId).delete();
            loadAdminListings();
        } catch (error) {
            console.error('Error removing listing:', error);
        }
    }
}

// ===========================
// Utility Functions
// ===========================

// Show Message
function showMessage(div, message, type) {
    div.textContent = message;
    div.className = `message show ${type}`;
    setTimeout(() => {
        div.classList.remove('show');
    }, 3000);
}

// Escape HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Modal Close
document.querySelectorAll('.close').forEach((closeBtn) => {
    closeBtn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('show');
    });
});

// Admin Tabs
document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const tabId = btn.dataset.tab + '-tab';
        document.getElementById(tabId)?.classList.add('active');
    });
});

// Image Preview
document.getElementById('listingImage')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            document.getElementById('imagePreview').innerHTML = `
                <img src="${event.target.result}" style="max-width: 200px; border-radius: 8px;">
            `;
        };
        reader.readAsDataURL(file);
    }
});

// Initialize on Page Load
document.addEventListener('DOMContentLoaded', () => {
    // Load sample demo data on first load (for mock Firebase)
    loadDemoData();
    
    if (document.getElementById('staysContainer')) loadStays();
    if (document.getElementById('mealsContainer')) loadMeals();
    if (document.getElementById('hostListingsContainer')) loadHostListings();
    if (document.getElementById('usersTable')) loadAdminData();
    if (document.getElementById('listingInfo')) loadBookingForModal();
});

// Load demo data for mock Firebase on first load
function loadDemoData() {
    const existing = localStorage.getItem('firestore_listings');
    if (existing) return; // Only load demo data once
    
    const now = new Date().toISOString();
    const demoListings = {
        'stay_1': {
            type: 'stay',
            title: 'Cozy Beach Cottage',
            description: 'Beautiful beachfront cottage with stunning ocean views, perfect for a relaxing getaway.',
            price: 120,
            location: 'Malibu, California',
            imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
            hostId: 'demo_host',
            hostName: 'John Doe',
            createdAt: now,
            status: 'approved'
        },
        'stay_2': {
            type: 'stay',
            title: 'Mountain Cabin Retreat',
            description: 'Rustic cabin surrounded by pine trees, ideal for nature lovers and quiet retreats.',
            price: 95,
            location: 'Aspen, Colorado',
            imageUrl: 'https://images.unsplash.com/photo-1578162996442-48f60103fc96?w=400',
            hostId: 'demo_host',
            hostName: 'Jane Smith',
            createdAt: now,
            status: 'approved'
        },
        'meal_1': {
            type: 'meal',
            title: 'Italian Pasta Dinner',
            description: 'Authentic Italian pasta prepared with fresh ingredients and traditional recipes.',
            price: 45,
            location: 'Rome, Italy',
            imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
            hostId: 'demo_host',
            hostName: 'Marco Italian',
            createdAt: now,
            status: 'approved'
        },
        'meal_2': {
            type: 'meal',
            title: 'Thai Cuisine Experience',
            description: 'Delicious Thai dishes with aromatic spices and authentic flavors.',
            price: 35,
            location: 'Bangkok, Thailand',
            imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
            hostId: 'demo_host',
            hostName: 'Siri Thailand',
            createdAt: now,
            status: 'approved'
        }
    };
    
    localStorage.setItem('firestore_listings', JSON.stringify(demoListings));
    console.log('✅ Demo data loaded into mock Firestore');
}
