You are acting as a Senior Data & Mobile Engineer.

CRITICAL MODE:
• Read-only analytics ONLY
• No data mutation
• No backend changes
• No AI calls
• No storing derived values
• No side effects

---

## CONTEXT (LOCKED)

- ExpenseStore is the single source of truth
- Expenses already contain: amount, date, category, merchant, type
- Budgets, alerts, parsing, creation flow are OFF LIMITS

DO NOT touch:
- Expense creation
- Expense normalization
- Budget logic
- Notifications
- Backend schema
- API calls

All analytics MUST be derived in-memory from ExpenseStore.

---

## STEP 9 — INSIGHTS (READ-ONLY)

### SHARED RULES FOR ALL SUBSTEPS

- Use ONLY ExpenseStore.expenses
- Filter by date using JS Date logic
- Compute values on render or via memoized selectors
- No persistence
- No API calls
- No new global state

---

## STEP 9.1 — MONTHLY SUMMARY

TASK:
For the CURRENT calendar month, derive:

- Total spending (expenses only)
- Total income (if income-type expenses exist)
- Net balance (income - spending)

RULES:
- Derived dynamically
- Use local date boundaries (startOfMonth, endOfMonth)
- Display values only

STOP after implementation.

---

## STEP 9.2 — CATEGORY BREAKDOWN

TASK:
Show spending grouped by category for CURRENT month.

DISPLAY OPTIONS (choose one):
- List with amount + percentage
OR
- Simple bar or donut chart (existing chart lib only)

RULES:
- Expenses only (exclude income)
- Percentages must sum to 100%
- Deterministic grouping (no AI inference)

STOP after implementation.

---

## STEP 9.3 — TOP MERCHANTS

TASK:
Show top 5 merchants by total spend.

RULES:
- Group by merchant (case-insensitive)
- Sum amounts per merchant
- Sort descending
- Current month only

STOP after implementation.

---

## STEP 9.4 — MONTH-OVER-MONTH COMPARISON

TASK:
Compare THIS month vs LAST month.

COMPUTE:
- Total spend this month
- Total spend last month
- Percentage change
- Direction (increase / decrease)

DISPLAY:
- % value
- Up or down arrow

RULES:
- Date-driven comparison only
- No smoothing
- No prediction

STOP after implementation.

---

## STEP 9.5 — INSIGHTS TEXT (RULE-BASED, NO AI)

TASK:
Generate short insights using deterministic rules.

EXAMPLES:
- "Food spending is 30% higher than last month"
- "Transport is your highest spending category"
- "Top merchant this month is Uber"

RULES:
- If/else logic only
- Fully explainable
- Must match computed numbers exactly
- No generative AI

FINAL ACTION:
Declare clearly: **"STEP 9 COMPLETE"**
Then STOP.
