// Use the existing firebase globals (`fbAuth`, `fbDb`) defined in `firebase.js`
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;

    const messageBox = document.getElementById('registerMessage');
    if (messageBox) messageBox.style.color = 'red';

    try {
        // Create user with Firebase v8-style API (or mock)
        const userCredential = await fbAuth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Save user data to Firestore (v8-style)
        await fbDb.collection('users').doc(user.uid).set({
            name: name,
            email: email,
            role: role,
            createdAt: new Date(),
            bookings: [],
            listings: []
        });

        if (messageBox) {
            messageBox.style.color = 'green';
            messageBox.textContent = 'Registration successful! Redirecting...';
        }

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    } catch (error) {
        if (messageBox) messageBox.textContent = 'Registration failed: ' + error.message;
        console.error('Registration error:', error);
    }
});
