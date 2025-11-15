// ============================================================
// MOCK FIREBASE IMPLEMENTATION (for local testing)
// Replace with real Firebase when you have credentials
// ============================================================

// Mock Authentication Service
class MockAuth {
    constructor() {
        this.currentUser = null;
        this.authStateCallbacks = [];
        this.loadCurrentUser();
    }

    loadCurrentUser() {
        const uid = localStorage.getItem('firebase_uid');
        if (uid) {
            this.currentUser = { uid };
            this.notifyAuthStateChanged();
        }
    }

    async createUserWithEmailAndPassword(email, password) {
        if (!email || !password) throw new Error('Email and password required');
        
        const users = JSON.parse(localStorage.getItem('firebase_users') || '{}');
        if (users[email]) throw new Error('User already exists');

        const uid = 'user_' + Date.now();
        users[email] = { uid, email, password };
        localStorage.setItem('firebase_users', JSON.stringify(users));

        this.currentUser = { uid, email };
        localStorage.setItem('firebase_uid', uid);
        this.notifyAuthStateChanged();

        return { user: this.currentUser };
    }

    async signInWithEmailAndPassword(email, password) {
        if (!email || !password) throw new Error('Email and password required');

        const users = JSON.parse(localStorage.getItem('firebase_users') || '{}');
        const user = users[email];

        if (!user || user.password !== password) {
            throw new Error('Invalid email or password');
        }

        this.currentUser = { uid: user.uid, email };
        localStorage.setItem('firebase_uid', user.uid);
        this.notifyAuthStateChanged();

        return { user: this.currentUser };
    }

    async signOut() {
        this.currentUser = null;
        localStorage.removeItem('firebase_uid');
        this.notifyAuthStateChanged();
    }

    onAuthStateChanged(callback) {
        this.authStateCallbacks.push(callback);
        callback(this.currentUser);
        return () => {
            this.authStateCallbacks = this.authStateCallbacks.filter(cb => cb !== callback);
        };
    }

    notifyAuthStateChanged() {
        this.authStateCallbacks.forEach(cb => cb(this.currentUser));
    }
}

// Mock Firestore Service
class MockFirestore {
    collection(name) {
        return new MockCollection(name);
    }
}

class MockCollection {
    constructor(name) {
        this.name = name;
    }

    doc(id) {
        return new MockDoc(this.name, id);
    }

    where(field, operator, value) {
        const self = this;
        const data = JSON.parse(localStorage.getItem(`firestore_${this.name}`) || '{}');
        const results = [];
        
        for (const [id, doc] of Object.entries(data)) {
            if (operator === '==' && doc[field] === value) {
                results.push({ id, data: () => doc });
            }
        }
        
        // Return an object that has .get() method
        return {
            async get() {
                return { 
                    empty: results.length === 0, 
                    forEach: (cb) => results.forEach(cb)
                };
            }
        };
    }

    async get() {
        const data = JSON.parse(localStorage.getItem(`firestore_${this.name}`) || '{}');
        const results = Object.entries(data).map(([id, doc]) => ({ id, data: () => doc }));
        return { 
            empty: results.length === 0, 
            forEach: (cb) => results.forEach(cb)
        };
    }

    async add(data) {
        const id = 'doc_' + Date.now();
        const collection = JSON.parse(localStorage.getItem(`firestore_${this.name}`) || '{}');
        collection[id] = data;
        localStorage.setItem(`firestore_${this.name}`, JSON.stringify(collection));
        return { id };
    }
}

class MockDoc {
    constructor(collectionName, docId) {
        this.collectionName = collectionName;
        this.docId = docId;
    }

    async set(data) {
        const collection = JSON.parse(localStorage.getItem(`firestore_${this.collectionName}`) || '{}');
        collection[this.docId] = { ...collection[this.docId], ...data };
        localStorage.setItem(`firestore_${this.collectionName}`, JSON.stringify(collection));
    }

    async get() {
        const collection = JSON.parse(localStorage.getItem(`firestore_${this.collectionName}`) || '{}');
        const doc = collection[this.docId];
        return { 
            exists: !!doc, 
            data: () => doc || {},
            id: this.docId
        };
    }

    async update(data) {
        await this.set(data);
    }

    async delete() {
        const collection = JSON.parse(localStorage.getItem(`firestore_${this.collectionName}`) || '{}');
        delete collection[this.docId];
        localStorage.setItem(`firestore_${this.collectionName}`, JSON.stringify(collection));
    }
}

// Mock Storage Service
class MockStorage {
    ref(path) {
        return new MockStorageRef(path);
    }
}

class MockStorageRef {
    constructor(path) {
        this.path = path;
    }

    async put(file) {
        const reader = new FileReader();
        return new Promise((resolve) => {
            reader.onload = () => {
                const dataUrl = reader.result;
                localStorage.setItem(`storage_${this.path}`, dataUrl);
                resolve({ ref: this });
            };
            reader.readAsDataURL(file);
        });
    }

    async getDownloadURL() {
        return localStorage.getItem(`storage_${this.path}`) || '/placeholder.svg';
    }
}

// Initialize Mock Firebase
const fbAuth = new MockAuth();
const fbDb = new MockFirestore();
const fbStorage = new MockStorage();

console.log('📱 Using Mock Firebase (local storage) for testing. Replace with real Firebase credentials in production.');
