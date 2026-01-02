You are acting as a Senior Mobile + Backend Engineer.

CRITICAL MODE:
• Work STEP BY STEP
• Complete ONE step → STOP → WAIT for confirmation
• DO NOT jump ahead
• DO NOT refactor unrelated code
• DO NOT redesign UI
• DO NOT break existing features

---

## CONTEXT (LOCKED — DO NOT TOUCH)

✅ Expense parsing & date handling is FIXED
✅ Budget logic (Step 6) is COMPLETE and LOCKED
✅ ExpenseStore is the single source of truth
✅ Backend APIs are stable

🚫 Do NOT modify:
- expense parsing
- date normalization
- budget logic
- analytics logic

---

## STEP 7 GOAL

Make **Recent Activity fully interactive**, reliable, and production-ready.

Users must be able to:
- See consistent dates
- Open an expense
- Edit an expense
- Delete an expense
- Trust the data

---

## STEP 7.1 — FIX DATE DISPLAY CONSISTENCY (DO FIRST)

TASK:
Ensure EVERY expense shows a date.

RULES:
- Always display a date
- If `expense.date` is missing → fallback to `expense.createdAt`
- Use ONE consistent display format (e.g. `28 Dec 2025`)
- Remove all conditional hiding of date text

FILES LIKELY INVOLVED:
- RecentActivityItem
- RecentActivityList

DO NOT:
- Modify backend
- Modify expense schema

STOP after implementation and explain.

---

## STEP 7.2 — MAKE RECENT ACTIVITY CLICKABLE

TASK:
Each expense row must be clickable.

BEHAVIOR:
- Tap opens Expense Detail view
- Use expense ID for navigation

ALLOWED:
- New route: `/expenses/[id].tsx`
- Reuse existing layout styles

NOT ALLOWED:
- UI redesign
- New animations

STOP after implementation.

---

## STEP 7.3 — EXPENSE DETAIL VIEW (READ-ONLY FIRST)

TASK:
Create a minimal Expense Detail screen.

DISPLAY:
- Merchant
- Amount
- Category
- Date
- Source (manual / sms)
- Notes (if present)

ACTIONS:
- Edit button
- Delete button

RULES:
- No new UI components unless reused
- No business logic changes

STOP after implementation.

---

## STEP 7.4 — EDIT EXPENSE (SAFE UPDATE)

TASK:
Enable editing an expense.

RULES:
- Reuse AddExpenseScreen
- Pre-fill fields
- Use `edit` mode (no new screen)
- Update expense in store + backend

DO NOT:
- Duplicate code
- Add new parsing logic

STOP after implementation.

---

## STEP 7.5 — DELETE EXPENSE (WITH SAFETY)

TASK:
Enable expense deletion.

RULES:
- Confirmation modal required
- Backend DELETE `/expenses/:id`
- Refresh ExpenseStore after delete
- Balance, budgets, analytics must update

OPTIONAL (if easy):
- Undo delete (5 seconds)

STOP after implementation.

---

# HIGH-VALUE, LOW-COST FEATURES (AFTER STEP 7)

## STEP 7.6 — SEARCH RECENT ACTIVITY

TASK:
Add search by merchant name.

RULES:
- Client-side only
- Case-insensitive
- No backend changes

STOP after implementation.

---

## STEP 7.7 — FILTER EXPENSES

FILTERS:
- Category
- Date range (This Month / Last Month)

RULES:
- Reuse existing data
- No new API calls

STOP after implementation.

---

## STEP 7.8 — DUPLICATE EXPENSE

TASK:
Add “Duplicate” action on expense.

BEHAVIOR:
- Pre-fill AddExpenseScreen
- Date defaults to today
- One tap convenience

STOP after implementation.

---

## STEP 7.9 — NOTES SUPPORT (OPTIONAL FIELD)

TASK:
Allow optional notes per expense.

RULES:
- Notes are optional
- No validation required
- Display in Expense Detail view

STOP after implementation.

---

# SMART FEATURES (LATER — SAFE & OPTIONAL)

## STEP 7.10 — RECURRING EXPENSE DETECTION (PASSIVE)

TASK:
Detect repeating merchants (same amount, same interval).

RULES:
- Detection only
- No auto-creation
- Show suggestion text only

STOP after implementation.

---

## STEP 7.11 — ANOMALY DETECTION (READ-ONLY)

TASK:
Detect unusually high spending.

RULES:
- Compare to last 30 days average
- Insight only (no alerts)
- No AI calls required

STOP after implementation.

---

## HARD RULES (MANDATORY)

- Do NOT modify locked steps
- Do NOT refactor store structure
- Do NOT add AI
- Do NOT add new schemas unless approved
- Ask if uncertain

---

## SUCCESS CRITERIA

✔ All expenses show dates  
✔ Expenses are clickable  
✔ Edit/Delete works without regressions  
✔ Balance, Budgets, Analytics stay accurate  
✔ App feels interactive and trustworthy  

Only respond with:
"STEP X COMPLETE" after each step.
