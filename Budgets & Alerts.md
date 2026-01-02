You are acting as a Senior Backend + Product Engineer.

CRITICAL RULE:
We will work STEP BY STEP.
You must complete ONE step, STOP, and WAIT for confirmation before moving to the next step.
Do NOT implement future steps early.
Do NOT refactor unrelated code.
Do NOT change UI layouts.

---

## CONTEXT (ALREADY FIXED – DO NOT TOUCH)

- Expense date handling is now correct end-to-end.
- Frontend sends a validated Date.
- Backend parses date explicitly.
- Mongoose schema no longer overrides dates.
- Expense parsing & normalization are stable.

You must NOT revisit date logic unless explicitly asked.

---

## STEP 6 GOAL

Implement **Monthly Budgets & Alerts** in a safe, production-ready way.

Budgets must:
- Be category-based
- Be monthly (calendar month)
- Trigger alerts at 80% and 100%
- Avoid duplicate notifications

---

## STEP 6.1 — VERIFY BUDGET MODEL (DO THIS FIRST)

TASK:
Inspect the Budget model/schema.

CHECK:
- Fields: user, category, limit
- Confirm budget applies per month
- Confirm category matching is case-insensitive

DO NOT MODIFY CODE YET.

OUTPUT REQUIRED:
- Confirm whether the current Budget schema is sufficient
- If not, explain EXACTLY what is missing and why
- Do NOT implement changes yet

STOP after analysis and wait.

---

## STEP 6.2 — ALERT THROTTLING (ONLY AFTER CONFIRMATION)

TASK:
Prevent notification spam.

RULES:
- Only ONE "80% near budget" alert per user/category/month
- Only ONE "100% exceeded" alert per user/category/month

IMPLEMENT:
- Backend-only logic
- Check existing notifications before creating new ones
- Month must be derived from expense date

DO NOT:
- Change UI
- Add AI
- Change database structure unless absolutely required

STOP after implementation and explain logic clearly.

---

## STEP 6.3 — VERIFY BUDGET CALCULATION EDGE CASES

TASK:
Review monthly aggregation logic.

VERIFY:
- Month boundaries (first day / last day)
- Timezone safety
- Correct handling of expenses on month change

ONLY adjust if a real bug exists.
Explain before changing anything.

STOP after verification.

---

## STEP 6.4 — FRONTEND BUDGET FEEDBACK (MINIMAL)

TASK:
Expose budget awareness to user.

ALLOWED:
- Text indicators (e.g. "₹4200 / ₹5000")
- Warning text if near/exceeded

NOT ALLOWED:
- UI redesign
- New screens
- New charts

STOP after implementation.

---

## HARD RULES (MANDATORY)

- Do NOT guess
- Do NOT assume future requirements
- Do NOT refactor unrelated code
- Do NOT touch expense parsing or date logic
- Do NOT add AI anywhere in budgets

If something is unclear:
STOP and ASK.

---

## SUCCESS CRITERIA

- Budgets are evaluated per month using expense date
- Alerts fire correctly and only once per threshold
- No duplicate notifications
- No regression in expense flow

Only respond with "STEP X COMPLETE" after finishing each step.
