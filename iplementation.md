Production Authentication Implementation Plan
Goal
Implement a robust, production-ready authentication system using Firebase Auth (Compat API) for React Native Expo, strictly adhering to the requirements in 
auth.md
.

User Review Required
IMPORTANT

Google Sign-In Configuration: This plan assumes standard expo-auth-session usage. You may need to provide a valid webClientId or androidClientId in the code or environment variables for Google Logins to actually complete without error 400/401 from Google's side.

Proposed Changes
1. Auth Context Refactor
File: 
client/src/context/AuthContext.tsx

update 
loginWithEmail
: Catch auth/invalid-credential and auth/user-not-found. Throw a distinct error or return a status that the UI can use to trigger redirection.
update 
loginWithGoogle
: Ensure it accepts an idToken and uses firebase.auth.GoogleAuthProvider.credential(idToken).
ensure persistence is active (already handled by compat refactor).
2. Google Sign-In (Login Screen)
File: 
client/app/auth/login.tsx

Implement Google.useAuthRequest from expo-auth-session/providers/google.
Configure clientId (placeholder or env var).
On header button press -> promptAsync().
On success response -> Extract idToken -> Call 
loginWithGoogle
.
Handle errors silently or with retry toasts.
3. Email Login Flow
File: 
client/app/auth/login.tsx

Update "Sign In" button logic.
Catch specific error from context.
Redirect Rule: If error indicates user not found, navigate to /auth/register with the email pre-filled.
4. Registration Screen
File: 
client/app/auth/register.tsx

Ensure UI matches requirements: Full Name, Email (disabled if passed params), Password, Confirm Password.
Implement 
signupWithEmail
.
Add validation: Password >= 8 chars, match confirmation.
5. Phone Authentication (India +91)
File: 
client/src/components/auth/PhoneAuthModal.tsx

Strict +91: Hardcode the prefix. Remove any manual country code entry if present.
Input: User enters 10 digits only. Validate length.
Resend OTP: Add a 30s-60s timer state. Enable "Resend Code" button only after timer expires.
Flow: Use existing verifyPhoneNumber logic (compat).
Verification Plan
Automated Tests
None (UI/Interaction heavy).
Manual Verification
Google: Press button -> Prompt opens -> Login -> Success.
Email Redirect: Enter random email -> Click Login -> Verify redirect to Register screen -> Verify Email is pre-filled.
Phone: Enter 9999999999 -> Verify code sent -> Enter code -> Login.
Restart: Kill app -> Reopen -> Verify user is still logged in.
