# 📱 Screen & Page Specification
## AI-Powered Expense Tracker (Manual + Optional SMS)

This document defines **all screens/pages** required to implement the project.
Antigravity should use this as a **source of truth** for UI, navigation, and feature mapping.

---

## 🧭 HIGH-LEVEL NAVIGATION STRUCTURE

- Auth Stack
- Main App (Tab Navigation)
- Modal / Secondary Screens
- Android-only SMS Flow

---

## 🔐 AUTHENTICATION SCREENS (3)

### 1. Welcome / Onboarding
**Purpose**
- Introduce app value
- Explain privacy-first approach
- CTA to Login / Signup

**Key Elements**
- App branding
- Short feature highlights
- Continue button

---

### 2. Login
**Purpose**
- Authenticate existing users

**Key Elements**
- Email & password
- Google login (optional)
- Forgot password

---

### 3. Signup
**Purpose**
- Register new users

**Key Elements**
- Email, password
- Terms & privacy consent
- Create account CTA

---

## 🏠 CORE APPLICATION SCREENS (5)

### 4. Home / Dashboard
**Purpose**
- Quick financial overview

**Key Elements**
- Monthly total spend
- Budget status
- Shortcut to Add Expense
- Summary cards

---

### 5. Expense List
**Purpose**
- View all expenses

**Key Elements**
- Scrollable list
- Filters (date, category)
- Swipe to edit/delete

---

### 6. Add Expense (Manual Input)
**Purpose**
- Primary expense input method

**Key Elements**
- Natural language input (e.g. "spent 50 on zomato")
- Structured form fallback
- AI category suggestion
- Save / Cancel

---

### 7. Expense Details
**Purpose**
- View and edit a single expense

**Key Elements**
- Editable fields
- Delete option
- Category override

---

### 8. Analytics
**Purpose**
- Visual spending analysis

**Key Elements**
- Category pie chart
- Monthly trend line chart
- Date filters

---

## 🤖 AI & BUDGETING SCREENS (3)

### 9. AI Insights
**Purpose**
- Show AI-generated insights

**Key Elements**
- Text-based recommendations
- Highlight overspending
- Action suggestions

---

### 10. Budget Setup
**Purpose**
- Define spending limits

**Key Elements**
- Category-wise budgets
- Monthly reset option

---

### 11. Budget Progress
**Purpose**
- Track budget usage

**Key Elements**
- Progress bars
- Warning indicators
- Edit budget CTA

---

## 📩 ANDROID-ONLY SMS SCREENS (2)

### 12. SMS Consent Screen (Android Only)
**Purpose**
- Explain SMS usage clearly

**Key Elements**
- What data is read
- What is NOT read
- Enable / Skip options

---

### 13. Detected Transactions
**Purpose**
- Review parsed SMS transactions

**Key Elements**
- List of detected expenses
- Confirm / Edit / Ignore actions

---

## ⚙️ SETTINGS & SUPPORT SCREENS (3)

### 14. Settings
**Purpose**
- App preferences

**Key Elements**
- Notification toggles
- Theme (Light/Dark)
- Navigation to privacy settings

---

### 15. Privacy & Permissions
**Purpose**
- Manage data access

**Key Elements**
- SMS feature toggle
- Permission status
- Data usage explanation

---

### 16. Profile / Account
**Purpose**
- User account management

**Key Elements**
- User details
- Logout
- Delete account

---

## 📊 SUMMARY

- **Total Screens:** 16
- **Mandatory (MVP):** 12–14
- **Android-only Screens:** 2
- **Optional Polish Screens:** Profile & Privacy

---

## 🏁 IMPLEMENTATION ORDER (RECOMMENDED)

1. Authentication flow
2. Manual expense input
3. Dashboard & analytics
4. AI insights
5. Budgeting
6. SMS flow (Android)
7. Settings & privacy

---

## 🎯 EXPECTATION FOR ANTIGRAVITY

Antigravity should:
- Generate navigation structure (Stack + Tabs)
- Map each screen to its features
- Ensure app works fully without SMS permission
- Isolate Android-only screens cleanly
- Maintain consistent UI/UX across screens

---

**End of document**
