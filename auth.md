MASTER PROMPT — AUTH IMPLEMENTATION (FINAL & NON-NEGOTIABLE)

Project Context
- App: Finance Tracker (Expo + React Native + Expo Router)
- Environment: Expo Go (Android)
- Backend: Firebase Authentication ONLY (no custom auth backend)
- Auth Methods Required:
  1. Google Sign-In
  2. Email + Password (Login + Registration)
  3. Mobile OTP (India only, +91 fixed)

ABSOLUTE RULES (DO NOT VIOLATE)
1. We are using Expo Go → MUST use Expo OAuth Proxy flow.
2. DO NOT configure or rely on local redirect URIs.
3. DO NOT add redirect URIs in Google Cloud Console.
4. DO NOT attempt Android native GoogleSignIn (no SHA-1, no Play Services).
5. Firebase Authentication is the single source of truth for session state.
6. Use onAuthStateChanged for persistence and navigation.
7. NO mock APIs. NO placeholders. NO assumptions.

--------------------------------------------------
GOOGLE SIGN-IN (CRITICAL — THIS IS WHERE IT FAILED)
--------------------------------------------------

Use expo-auth-session with PROXY FLOW.

Client IDs:
- Use ONLY Google Cloud Web Client ID
- androidClientId MUST be present to prevent Expo crash
- androidClientId value = Web Client ID (intentional)

Auth request MUST be:

Google.useAuthRequest({
webClientId: WEB_CLIENT_ID,
androidClientId: WEB_CLIENT_ID,
});


Trigger sign-in using:


promptAsync({ useProxy: true });


ABSOLUTE REQUIREMENT:
- You MUST extract `idToken`
- You MUST NOT use `accessToken` for Firebase login

Correct Firebase sign-in:


const idToken = result.authentication?.idToken;
if (!idToken) throw new Error('Google ID token missing');

const credential = GoogleAuthProvider.credential(idToken);
await signInWithCredential(auth, credential);

--------------------------------------------------------------------

If Firebase sign-in does not use `idToken`, Google login WILL FAIL.

--------------------------------------------------
EMAIL AUTH (LOGIN + REGISTRATION FLOW)
--------------------------------------------------

Requirements:
- Login screen must include:
  - Email
  - Password
  - "New user? Create account" CTA

If user taps "Create account":
- Navigate to Registration screen
- Registration fields:
  - Name
  - Email
  - Password
  - Confirm Password

Firebase logic:
- Login → signInWithEmailAndPassword
- Registration → createUserWithEmailAndPassword
- After registration:
  - Update displayName
  - Auto-login user
- Show clear error messages (no generic alerts)

--------------------------------------------------
MOBILE OTP AUTH (INDIA ONLY)
--------------------------------------------------

Rules:
- Country code is FIXED to +91
- User enters only 10-digit mobile number
- Do NOT allow country picker

Flow:
1. Send OTP using Firebase PhoneAuthProvider
2. Show OTP input (6 digits)
3. Verify OTP
4. Sign in user
5. Persist session via Firebase

Use expo-firebase-recaptcha for verification.

--------------------------------------------------
ARCHITECTURE & FILE RESPONSIBILITIES
--------------------------------------------------

firebase.ts
- Initialize Firebase app
- Initialize auth with ReactNativeAsyncStorage persistence
- Export auth instance ONLY

AuthContext.tsx
- Central auth logic:
  - signInWithGoogle
  - signInWithEmail
  - registerWithEmail
  - signInWithPhone
  - verifyOtp
  - logout
- Manage user state using onAuthStateChanged
- Expose loading + error states

login.tsx
- UI only
- Calls AuthContext methods
- No Firebase logic here

register.tsx
- UI only
- Calls AuthContext register method

otp.tsx
- Mobile OTP UI + verification

_layout.tsx / Root Layout
- Block rendering until auth state is resolved
- Prevent flicker / redirect loops

--------------------------------------------------
ERROR HANDLING (MANDATORY)
--------------------------------------------------

- NO "Something went wrong"
- Every error must be mapped:
  - Invalid credentials
  - User not found
  - Email already exists
  - OTP expired / invalid
  - Google cancelled login

--------------------------------------------------
SUCCESS CRITERIA (STOP ONLY WHEN TRUE)
--------------------------------------------------

✔ Google Sign-In works in Expo Go
✔ Email login + registration works
✔ Mobile OTP works with +91
✔ User stays logged in after reload
✔ No redirect URI errors
✔ No 400 / invalid_request errors
✔ No placeholder client IDs
✔ No environment-specific hacks

If any of the above fails → STOP and FIX before proceeding.

END OF PROMPT
