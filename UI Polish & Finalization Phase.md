You are working on an existing Expo + React Native finance app.

IMPORTANT CONTEXT:
- Email authentication is already implemented and WORKING.
- Google / Phone auth is intentionally skipped.
- Session persistence is already correct and MUST NOT be broken.

THIS TASK IS UI + THEME CONSISTENCY ONLY.

====================================
ABSOLUTE NON-NEGOTIABLE RULES
====================================
1. DARK MODE ONLY across the ENTIRE app
   - No light theme
   - No white backgrounds
   - No system theme toggle
2. ROUNDED UI ONLY
   - NO sharp / square corners anywhere
3. DO NOT change auth, API, state logic
4. Use shared theme + reusable components
5. Every screen must visually match the same premium purple-dark aesthetic

====================================
STEP 1: GLOBAL THEME (MANDATORY)
====================================
Create a single global theme (theme.ts) and use it everywhere.

Theme must include:
- background: deep dark (near black)
- surface/card: dark gray / navy
- primary: purple (gradient friendly)
- textPrimary: white
- textSecondary: muted gray
- inputBackground: dark surface
- border/subtle: transparent or very low contrast

Border radius scale (STRICT):
- xs = 8
- sm = 12
- md = 16
- lg = 20
- xl = 24
- pill = 999

NO hardcoded colors in screens.
NO inline radius values.

====================================
STEP 2: REUSABLE UI COMPONENTS
====================================
Create reusable components and replace all raw usage:
- DarkScreenContainer
- DarkCard
- DarkInput
- DarkButton
- CategoryChip

Rules:
- Inputs: dark background, radius ≥ 16
- Buttons: pill shape (radius ≥ 24)
- Chips: rounded pills only
- Cards: radius ≥ 20
- Icons must be inside rounded containers

====================================
STEP 3: APPLY TO *ALL* SCREENS
====================================
Apply the theme to EVERY screen, including but not limited to:

✔ Welcome
✔ Login
✔ Register
✔ Home
✔ Transactions
✔ Reports
✔ Budgets
✔ Account
✔ Profile
✔ Edit Profile

AND SPECIFICALLY THESE SCREENS (DO NOT SKIP):

------------------------------------
A) SET BUDGET SCREEN
------------------------------------
Fix the following issues:
- White background → convert to dark screen background
- White input fields → DarkInput component
- Category chips → dark rounded pills
- Monthly limit input → dark, rounded
- Save Budget button → pill shaped, purple, elevated
- Spacing should feel premium and breathable

------------------------------------
B) EDIT LIMIT SCREEN
------------------------------------
Fix the following issues:
- Remove white background completely
- Category name field → dark input
- Category chips → same reusable chip component
- Monthly limit input → dark input
- Save Budget button → same DarkButton as other screens
- No sharp corners anywhere

====================================
STEP 4: HOME SCREEN CONSISTENCY
====================================
Ensure:
- Transaction list background is dark
- Search bar is dark & rounded
- Filter chips are pills
- Transaction rows are dark cards
- Icon backgrounds are rounded
- No white dividers

====================================
STEP 5: NAVIGATION & TAB BAR
====================================
- Rounded tab bar container
- Active tab = purple gradient
- Inactive tabs muted
- Icons never appear square
- Safe area respected

====================================
STEP 6: SESSION BEHAVIOR (DO NOT TOUCH)
====================================
Keep existing behavior exactly:
- App restart → user stays logged in
- Manual logout → login required
- Long inactivity expiry → login required

NO auth refactor.
NO Google or Phone login added.

====================================
STEP 7: FINAL QA CHECK (MANDATORY)
====================================
Before marking complete, verify:
- ZERO white or light backgrounds anywhere
- ZERO square corners anywhere
- Set Budget screen matches dark theme
- Edit Limit screen matches dark theme
- All inputs, buttons, chips are rounded
- Email login still works
- No runtime or console errors

====================================
IMPORTANT FINAL NOTE
====================================
This is NOT a redesign.
This is a consistency + polish pass.
Match the existing purple-dark premium aesthetic exactly.
Do NOT invent new layouts or colors.


ADDITIONAL REQUIRED FIX — NOTIFICATIONS SCREEN

This screen is currently violating the global dark theme rules.

====================================
NOTIFICATIONS SCREEN — MANDATORY FIX
====================================

Apply the SAME dark + rounded theme rules used across the app.

1. Background
   - REMOVE light / white background completely
   - Use global dark background from theme

2. Header
   - Back button must be inside a rounded container
   - Title text must be white
   - No sharp icon edges

3. Empty State ("No notifications")
   - Icon must be inside a rounded card or circle
   - Icon color: muted purple / gray
   - Text color: textSecondary
   - Center vertically with balanced spacing
   - NO flat or sharp elements

4. Future Notification Items (prepare UI even if empty)
   - Each notification must render as a DarkCard
   - Rounded corners (radius ≥ 16)
   - Soft shadow or subtle elevation
   - Divider lines are NOT allowed

5. Absolute Rules
   - ZERO white backgrounds
   - ZERO square containers
   - Must visually match Home / Account / Budgets screens

====================================
FINAL VALIDATION CHECK
====================================
Before marking complete:
- Notifications screen matches dark theme
- Empty state looks intentional and premium
- Rounded aesthetics are consistent
- No regressions in navigation or layout
