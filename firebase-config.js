window.BITENUS_FIREBASE_CONFIG = {
    apiKey: "AIzaSyB36QcT3rQwxJOwLDzCdqQsKFtFGz1y_j8",
    authDomain: "bitenus-araa-2026.firebaseapp.com",
    projectId: "bitenus-araa-2026",
    storageBucket: "bitenus-araa-2026.firebasestorage.app",
    messagingSenderId: "1095488321122",
    appId: "1:1095488321122:web:5f94f0ec28eee59d86033b"
};

window.isBiteNusFirebaseConfigured = function () {
    const cfg = window.BITENUS_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
    return required.every((key) => {
        const val = String(cfg[key] || '').trim();
        return val.length > 0 && !val.startsWith('YOUR_') && !val.includes('YOUR_PROJECT_ID');
    });
};
