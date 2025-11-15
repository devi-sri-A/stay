# Stay & Savor

A modern web application for booking stays and dining experiences. Browse accommodations, book meals, and connect with hosts in your area.

## Features

- **User Authentication**: Register and login with mock Firebase (email/password)
- **Browse Stays**: Discover and filter available accommodations
- **Explore Meals**: Find and book local dining experiences
- **Location Mapping**: View your location on an interactive Leaflet map (powered by OpenStreetMap)
- **Booking System**: Complete booking workflow with confirmation
- **Admin Dashboard**: Manage users, listings, and bookings
- **Host Dashboard**: Create and manage listings
- **24/7 Chatbot**: AI-powered chat support
- **Mock Firebase**: Local storage-based Firebase emulation (no backend setup required)

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Maps**: Leaflet.js + OpenStreetMap (no API key required for local testing)
- **Storage**: Mock Firebase with localStorage (easily replaceable with real Firebase)
- **Server**: Python's built-in HTTP server (for local development)

## Project Structure

```
stay/
├── index.html              # Home page
├── register.html           # User registration
├── login.html              # User login
├── guest.html              # Browse stays
├── meals.html              # Browse meals
├── booking.html            # Booking confirmation
├── add-listing.html        # Create new listing (hosts)
├── host.html               # Host dashboard
├── admin.html              # Admin panel
├── chatbot.html            # Chat support
├── location.html           # Location map
├── firebase.js             # Mock Firebase implementation
├── register.js             # Registration logic
├── script.js               # Main application logic
├── style.css               # Styling
├── package.json            # Project metadata
└── README.md               # This file
```

## Installation & Setup

### Prerequisites
- Python 3.x (for local server)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Git (optional, for version control)

### Quick Start

1. **Clone the repository** (or download as ZIP):
   ```bash
   git clone https://github.com/YOUR_USERNAME/stay-savor.git
   cd stay
   ```

2. **Start the local server**:
   ```bash
   python -m http.server 8080
   ```
   Or on Windows:
   ```bash
   py -m http.server 8080
   ```

3. **Open in browser**:
   - Home: http://localhost:8080
   - Register: http://localhost:8080/register.html
   - Login: http://localhost:8080/login.html

## Usage

### For Guests
1. Register a new account (choose "Guest" role)
2. Login with your credentials
3. Browse "Stays" or "Meals" pages
4. Click "Book Now" on any listing
5. Complete the booking form

### For Hosts
1. Register a new account (choose "Host" role)
2. Login to access Host Dashboard
3. Click "+ Add New Listing"
4. Fill in details and upload an image
5. Your listing will be available for guests to book

### For Admins
1. Create an account and manually set role to "admin" in mock Firebase (localStorage)
2. Login to access Admin Panel
3. Manage users, approve listings, and view bookings

## Mock Firebase

This app uses a **mock Firebase implementation** stored in localStorage for local development. Data is NOT persisted across browser sessions by default but can be manually saved.

### To replace with real Firebase:

1. Create a Firebase project: https://console.firebase.google.com/
2. Get your Firebase config (apiKey, authDomain, etc.)
3. Update `firebase.js`:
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
4. Add Firebase SDK scripts back to HTML files (see comments in firebase.js)

## Maps & Location

The location feature uses **Leaflet.js** with **OpenStreetMap** tiles, which requires **no API key**.

- Click "Get My Location" on the location page
- Allow browser location permission
- Your position appears on the map

No Google Maps API key needed for local testing!

## Demo Data

On first load, the app populates demo listings (stays and meals) in localStorage:
- 2 sample stays (Beach Cottage, Mountain Cabin)
- 2 sample meals (Italian, Thai)

To clear demo data and start fresh:
1. Open DevTools (F12) → Console
2. Run:
   ```javascript
   localStorage.clear(); location.reload();
   ```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### "fbAuth is not defined"
- Clear localStorage: `localStorage.clear()` in console
- Hard reload: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)

### Stays/Meals not loading
- Check browser console for errors (F12 → Console)
- Verify mock Firebase data: `console.log(localStorage.getItem('firestore_listings'))`

### Map not showing
- Allow location permission when prompted
- Check Network tab (F12) to confirm Leaflet CSS/JS loaded
- Verify `location.html` includes Leaflet script tags

### Registration fails with "User already exists"
- Mock Firebase stores users in localStorage
- Clear data: `localStorage.removeItem('firebase_users'); location.reload();`

## Future Enhancements

- [ ] Real Firebase integration with authentication
- [ ] Payment processing (Stripe/PayPal)
- [ ] Image upload to cloud storage
- [ ] Email notifications
- [ ] Reviews and ratings system
- [ ] Advanced filtering and search
- [ ] Mobile app (React Native)
- [ ] Real-time chat with hosts
- [ ] Wishlist feature

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m "Add your feature"`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal and commercial purposes.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing issues and discussions

## Author

Created as a demonstration project for booking and dining platform.

---

**Status**: ✅ Fully functional with mock Firebase and Leaflet maps. Ready for production with real Firebase integration.
