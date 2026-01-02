
# Antigravity Master Prompt
## AI-Powered Personal Finance & Expense Tracker (React Native)

### ROLE
You are a Senior Mobile + Full-Stack Engineer.

### OBJECTIVE
Design and implement a production-grade AI-powered personal finance and expense tracker mobile application using React Native.
The app must support real SMS-based transaction detection on Android with explicit user consent, analytics, and AI-driven insights.

---

## PLATFORMS
- Android: Full feature set including SMS parsing
- iOS: Manual expense entry only (no SMS access)

---

## CORE FEATURES

### Authentication
- Email/Password login
- Optional Google login
- Secure session handling

### Expense Management
- Add/Edit/Delete expenses
- Fields: amount, category, date, payment mode, notes
- Manual override of AI categorization

### ANDROID SMS TRANSACTION DETECTION (OPTIONAL FEATURE)
- Disabled by default
- Explicit opt-in with clear explanation
- Request READ_SMS permission only after consent
- Read only transactional SMS
- Ignore OTPs, personal messages, promotions

SMS Flow:
Opt-in → Permission → Filter transaction SMS → Regex parsing → AI categorization → User confirmation → Save expense

Parsed fields:
- Amount
- Merchant
- Date
- Debit/Credit

Never auto-save without user confirmation.

### AI FEATURES
1. Automatic expense categorization
2. Monthly spending insights
3. Budget recommendations

Only minimal extracted data should be sent to AI APIs.

### Analytics Dashboard
- Monthly summary
- Category-wise pie chart
- Spending trends
- Budget vs actual
- Filters: week/month/year

### Budgeting & Alerts
- User-defined budgets
- Overspend alerts
- Monthly reset

### Notifications
- Budget alerts
- Daily reminders (optional)
- Monthly summary

---

## TECH STACK
- React Native (Expo)
- TypeScript
- React Navigation
- Node.js + Express OR Firebase
- MongoDB or Firestore
- OpenAI API
- Chart libraries (Victory/Recharts)

---

## ARCHITECTURE REQUIREMENTS
- Modular folder structure
- Clear separation of UI, logic, services
- Platform-specific code isolation
- Feature flags for SMS
- Error handling and edge cases
- Basic offline caching

---

## PRIVACY & COMPLIANCE
- Privacy-by-design
- Clear SMS usage explanation
- Ability to disable SMS feature anytime
- Process SMS locally
- Never upload raw SMS
- Include Play Store–ready privacy explanation

---

## DELIVERABLES
- Project folder structure
- Database schema
- API definitions
- AI prompt templates
- Analytics logic
- README.md with screenshots
- Resume-ready project description

---

## QUALITY BAR
- Production-quality code
- Clean UI/UX
- Well-commented
- Interview-defensible decisions

---

## FINAL EXPECTATION
A fintech-grade mobile application demonstrating privacy-aware SMS parsing, AI-driven analytics, and scalable React Native architecture.
