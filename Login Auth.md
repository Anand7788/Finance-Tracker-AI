GOAL:
Set up Firebase Authentication (Google Sign-In + Mobile OTP + Email/Password) 
in an Expo React Native finance app using best practices.

STACK:
- Expo (managed workflow)
- Firebase v9+ modular SDK
- expo-auth-session
- expo-web-browser
- expo-firebase-recaptcha
- SecureStore for persistence

CONSTRAINTS:
- No backend yet (Firebase only)
- Must work in Expo Go
- Clean AuthContext
- Persistent login
- Production-grade structure

STEP 1 — Install Dependencies
Run:
npm install firebase
npx expo install expo-auth-session expo-web-browser expo-firebase-recaptcha expo-secure-store

STEP 2 — Firebase Config
Create file: src/config/firebase.ts

Initialize Firebase using modular SDK.
Export:
- auth
- firebaseApp

Do NOT hardcode secrets in components.

STEP 3 — Auth Context
Create: src/context/AuthContext.tsx

Responsibilities:
- user state
- loading state
- signInWithGoogle()
- signInWithPhone(phoneNumber)
- verifyOtp(code)
- signInWithEmail(email, password)
- signUpWithEmail(email, password)
- logout()

Persist user using SecureStore.
Restore session on app launch.

STEP 4 — Google Sign-In (Expo Safe)
Use expo-auth-session/providers/google.
Use Web Client ID from Firebase console.
Handle:
- success
- cancel
- error

On success:
- exchange credential with Firebase
- store user

STEP 5 — Phone OTP Sign-In
Use Firebase PhoneAuthProvider.
Use expo-firebase-recaptcha.
Flow:
- enter phone
- send OTP
- verify OTP
- login user

STEP 6 — Email/Password
Implement:
- sign up
- sign in
- error handling

STEP 7 — App Entry Guard
In app/_layout.tsx:
- Show loading while restoring auth
- Redirect unauthenticated users to Auth screen
- Redirect authenticated users to Home

STEP 8 — UI Integration
Connect buttons:
- "Connect with Google"
- "Sign in using Mobile"
- "Sign in using Email"

STEP 9 — Error Handling
Handle:
- invalid OTP
- cancelled Google login
- network failure

STEP 10 — Security
- Do NOT store tokens manually
- Use Firebase auth state listener
- Clear SecureStore on logout

DELIVERABLES:
- Firebase config file
- AuthContext
- Working Google login
- Working Mobile OTP login
- Persistent auth state
