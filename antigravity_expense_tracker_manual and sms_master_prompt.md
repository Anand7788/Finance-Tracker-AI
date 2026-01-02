# 🚀 Antigravity Master Prompt
## AI-Powered Expense Tracker (Manual + Optional SMS)

---

## 🔹 ROLE
You are a **Senior Mobile + Full-Stack Engineer** with strong experience in **React Native, privacy-aware mobile systems, and AI integrations**.

---

## 🔹 PROJECT GOAL
Design and build a **production-grade AI-powered personal finance & expense tracker mobile app** using **React Native**.

The app must support **two expense input modes**:
1. **Manual input (default, cross-platform)**
2. **SMS-based auto-detection (optional, Android-only, user opt-in)**

The system must be **privacy-first**, **user-consent driven**, and **resume/interview ready**.

---

## 🔹 CORE PRODUCT PRINCIPLES
- The app must work **100% without SMS permission**
- SMS access must be **optional and disabled by default**
- Manual input is the **primary and fallback mechanism**
- User must always be in control of their data
- Clearly explain platform limitations and privacy trade-offs

---

## 🔹 PLATFORMS

### Android
- Manual expense input
- Optional SMS-based transaction detection (with consent)

### iOS
- Manual expense input only
- No SMS access (platform limitation)

Platform-specific logic must be **cleanly isolated**.

---

## 🔹 CORE FEATURES (MVP)

### 1️⃣ Authentication
- Email & password login
- Optional Google sign-in
- Secure session handling

---

### 2️⃣ Expense Input (DUAL MODE)

#### 📝 Manual Expense Input (DEFAULT)
- Natural language input  
  Example: `spent 50 on zomato`
- Structured form input
- Fields:
  - Amount
  - Merchant
  - Category (AI-assisted)
  - Date
  - Payment mode
  - Notes
- User can edit before saving

---

#### 📩 SMS-Based Expense Detection (OPTIONAL – ANDROID ONLY)
- Feature toggle: **OFF by default**
- Clear explanation screen before permission request
- Request `READ_SMS` permission only after opt-in
- Read **only transactional SMS**
- Ignore OTPs, personal messages, promotions

**SMS Processing Flow**
```
User Opt-in
 → Permission request
 → Filter transaction SMS
 → Regex parsing
 → AI categorization
 → User confirmation
 → Save expense
```

⚠️ Never auto-save without user confirmation

---

### 3️⃣ AI FEATURES

#### 🤖 AI Expense Parsing
- Extract amount & merchant from text
- Categorize expense
- Return confidence score

#### 📊 AI Insights
- Monthly spending analysis
- Category overspending detection
- Natural-language insights

#### 🎯 AI Budget Suggestions
- Recommend budgets based on spending patterns

Only **minimal extracted data** should be sent to AI APIs  
❌ Never send raw SMS content

---

### 4️⃣ Analytics Dashboard
- Monthly summary
- Category-wise breakdown (pie chart)
- Spending trends (line chart)
- Budget vs actual
- Filters: week / month / year

---

### 5️⃣ Budgeting & Alerts
- Set monthly category budgets
- Overspending alerts
- Monthly reset logic

---

### 6️⃣ Notifications
- Budget threshold alerts
- Daily reminder (optional)
- Monthly summary

---

## 🔹 TECH STACK (STRICT)

### Mobile
- React Native (Expo)
- TypeScript
- React Navigation
- Reanimated
- Chart library (Victory / Recharts)

### Backend
- Node.js + Express **or** Firebase
- REST APIs

### Database
- MongoDB or Firestore

### AI
- OpenAI API
- Prompt-engineered responses

---

## 🔹 ARCHITECTURE REQUIREMENTS
- Modular folder structure
- Clear separation of UI, logic, services
- Platform-specific code isolation
- Feature flags for SMS
- Central expense normalization pipeline

```
Manual Input ─┐
               ├─ Normalize → AI → Save → Analytics
SMS Input    ─┘
```

- Error handling & edge cases
- Basic offline support

---

## 🔹 PRIVACY & COMPLIANCE (CRITICAL)
- Privacy-by-design architecture
- Clear SMS usage explanation in-app
- User can disable SMS feature anytime
- SMS processed locally first
- No raw SMS storage or upload
- Play Store–ready privacy explanation

---

## 🔹 DELIVERABLES
Antigravity must generate:
1. Project folder structure
2. Database schema
3. API definitions
4. AI prompt templates
5. Analytics logic
6. README.md (architecture + screenshots)
7. Resume-ready project description

---

## 🔹 QUALITY BAR
- Production-quality code
- Clean UI/UX
- Well-commented
- No shortcuts
- Interview-defensible design decisions

---

## 🔹 FINAL EXPECTATION
A **fintech-grade mobile application** demonstrating:
- User-centric privacy design
- Dual input strategy (manual + SMS)
- AI-driven insights
- Scalable React Native architecture

---

## 🔹 OPTIONAL BONUS
- CSV/PDF export
- Dark mode
- Mock SMS generator for testing
- Unit tests for parsing logic

---

## 🏁 HOW ANTIGRAVITY SHOULD START
1. Generate architecture & folder structure
2. Define data models
3. Implement manual expense flow
4. Add AI parsing & analytics
5. Implement optional SMS module
6. Final polish & documentation
