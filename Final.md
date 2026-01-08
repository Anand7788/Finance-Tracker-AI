You are working on an Expo (Managed Workflow) React Native app called “Finance Tracker”.

⚠️ IMPORTANT DECISIONS (DO NOT CHANGE):
1. Google Sign-In is COMPLETELY REMOVED (no OAuth, no Google buttons, no Google SDK).
2. Authentication is EMAIL + PASSWORD ONLY using Firebase Auth.
3. Mobile OTP login is NOT used.
4. App must be APK-ready using EAS Build.
5. UI must be FULL DARK MODE across the ENTIRE APP (no partial theming).
6. Design language: modern fintech, soft gradients, rounded corners everywhere (NO square cards, NO sharp buttons).

--------------------------------------------------
🔐 AUTH & SESSION BEHAVIOR (CRITICAL)
--------------------------------------------------
• Implement persistent login like Amazon / Flipkart:
  - If user logs in once → closes app → reopens → user stays logged in.
  - If user logs out manually → next open MUST show login screen.
  - Session persistence must use Firebase Auth persistence (NOT manual hacks).

• Implement "Remember Me":
  - If checked → keep user logged in across app restarts.
  - Do NOT store raw passwords.
  - Use Firebase Auth state + secure storage only if needed.

• On app launch:
  - Show splash/loading screen
  - Check auth state
  - Route user accordingly (Home or Welcome/Login)

--------------------------------------------------
🎨 UI / THEME SYSTEM (MANDATORY)
--------------------------------------------------
• Implement a GLOBAL theme provider (ThemeContext / Tamagui / styled system).
• Dark mode is DEFAULT and APPLIED TO EVERY SCREEN.
• OPTIONAL: Light mode support, but dark mode must be perfect first.

• Colors:
  - Background: deep black / dark purple gradient
  - Primary: violet / purple
  - Text: white / soft gray
  - Cards: dark glassmorphism style
  - Accent: purple glow

• UI Rules:
  - Every card must have rounded corners
  - Every button must be pill-shaped
  - Every input must be rounded
  - No sharp edges anywhere
  - Icons must match theme color
  - No white screens left anywhere

--------------------------------------------------
📱 SCREENS THAT MUST FOLLOW DARK THEME
--------------------------------------------------
Apply dark theme + rounded UI to ALL of these screens:

• Welcome Screen
• Login Screen (Email + Password)
• Register Screen
• Home Dashboard
• Transactions List
• Create Transaction
• Budgets (Set Budget, Edit Budget)
• Reports
• Profile
• Edit Profile
• Notifications
• Account / Settings
• Bottom Tab Bar
• Headers & Back Buttons
• Empty States (No data screens)
• Loading & Splash screens

NO EXCEPTIONS.

--------------------------------------------------
🧭 NAVIGATION RULES
--------------------------------------------------
• Bottom Tab Bar must be dark themed and rounded.
• Active tab must have purple highlight.
• Inactive tabs must be muted.
• Headers must match dark background (no white headers).

--------------------------------------------------
⚙️ TECH RULES
--------------------------------------------------
• Expo Managed Workflow ONLY
• No custom native code
• No metro hacks
• No Google OAuth code
• Firebase Email/Password auth only
• Use AsyncStorage ONLY for UI preferences (theme, remember me flag)
• Auth state must come from Firebase Auth listener

--------------------------------------------------
📦 APK BUILD REQUIREMENTS
--------------------------------------------------
• Ensure app.json / app.config.js is valid for EAS
• Ensure Android package name is set
• Ensure app builds cleanly using:
  eas build -p android

--------------------------------------------------
✅ FINAL GOAL
--------------------------------------------------
Deliver a stable, production-ready Finance Tracker app with:
✔ Email login only
✔ Session persistence
✔ Remember Me
✔ Full dark theme everywhere
✔ Rounded premium fintech UI
✔ APK ready via EAS Build

Do NOT add new auth methods.
Do NOT revert design decisions.
Do NOT leave any screen unthemed.
