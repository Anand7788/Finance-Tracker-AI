import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the config
const firebaseConfig = {
    apiKey: "AIzaSyCQS7M7l5pWK9pd7hvVThOTXXX_g17XZk4",
    authDomain: "finance-tracker-ai-e9cba.firebaseapp.com",
    projectId: "finance-tracker-ai-e9cba",
    storageBucket: "finance-tracker-ai-e9cba.firebasestorage.app",
    messagingSenderId: "814035997544",
    appId: "1:814035997544:web:8b9a6202cc73ec17fcbcdd",
    measurementId: "G-1WGFQLWKLD"
};

let app: firebase.app.App;
let auth: firebase.auth.Auth;

try {
    // 1. Initialize App (Compat uses a singleton pattern check)
    if (!firebase.apps.length) {
        app = firebase.initializeApp(firebaseConfig);
        console.log("🔥 [Firebase Compat] App initialized");
    } else {
        app = firebase.app();
        console.log("🔥 [Firebase Compat] App reused");
    }

    // 2. Initialize Auth
    // Compat automatically handles persistence with AsyncStorage if React Native is detected.
    // Explicit configuration in compat is done via setPersistence, but usually not needed for default behavior.
    auth = firebase.auth();

    // Explicitly set persistence if needed (optional, but good for safety)
    // auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); 

    console.log("🔥 [Firebase Compat] Auth initialized");

} catch (error) {
    console.error("🔥 [Firebase Compat] FATAL INIT ERROR:", error);
    throw error;
}

export { app, auth };
// Export the default object for other compat usages if needed
export default firebase;
