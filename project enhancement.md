You are acting as a Senior Mobile Engineer (React Native + Expo).

================================================
CRITICAL MODE — READ CAREFULLY
================================================
• UI + UX + Navigation ONLY
• NO backend
• NO API calls
• Local storage only (existing stores/contexts)
• NO breaking changes
• Do NOT mark task complete unless EVERY checkbox passes

Theme Rules:
• Primary Theme: Purple / Lavender
• Accent: Existing gradients
• NO green
• NO dark green
• NO inconsistent colors

================================================
CONFIRMED GAPS & ISSUES (FROM SCREENSHOTS)
================================================
1. Home top-left grid icon not implemented
2. Total card right arrow not implemented
3. Total card 3-dot menu is wrong UX
4. Hide/Unhide balance missing
5. "See All" not implemented
6. Transaction filters overcrowded and too small
7. No expand / collapse for filters
8. Navigation overlap & shutter lag
9. ❗ NO WAY FOR USER TO ADD INCOME
10. ❗ Monthly income not clearly managed or surfaced

================================================
TASK 1 — HOME HEADER ICONS
================================================
• Implement top-left grid icon
• Action: Navigate to Dashboard / Overview screen
• Add ripple / press feedback
• Icon must follow purple theme

================================================
TASK 2 — TOTAL CARD CONTROLS
================================================
A. Right Arrow (>)
• Implement navigation to Summary screen
• Smooth animated transition

B. Replace 3-dot menu
• Remove 3-dot icon
• Add Eye icon

Eye icon behavior:
• Toggle hide / show balances
• When hidden → show ****
• Persist state locally
• Animate opacity on toggle

================================================
TASK 3 — INCOME MANAGEMENT (MISSING FEATURE)
================================================
A. Add Income Entry Point
• Provide a clear UI entry to add income
• Entry options:
  - Monthly Income (primary)
  - Optional one-time income (future safe)

Recommended Locations (choose ONE, not all):
• "+" Create button → Add Income
OR
• Home Total card → "Add Income" CTA
OR
• Dedicated Income screen

B. Income Entry UI
• Fields:
  - Amount
  - Month (default: current month)
  - Optional note/source
• Currency must respect global currency setting
• Save locally only

C. Monthly Income Display
• Monthly income must:
  - Be clearly visible on Home screen
  - Reflect selected month
• Analytics & Budgets must consume SAME income value
• No duplicate income entries per month

================================================
TASK 4 — TRANSACTIONS "SEE ALL"
================================================
• Implement "See All" button
• Navigate to full Transactions screen
• Maintain filters & search
• Smooth transition (no overlap)

================================================
TASK 5 — TRANSACTION FILTER UX FIX
================================================
Problems:
• Too many filters
• Small font
• Poor usability

Solution:
• Show 4–5 primary filters initially
• Add "More Filters" toggle
• On expand:
  - Wrap filters into rows
  - Use chips with proper spacing
• Animate expand / collapse height
• Increase font size slightly
• No scroll jitter

================================================
TASK 6 — INTERACTION & PERFORMANCE
================================================
• Add press feedback to:
  - Cards
  - Filters
  - Icons
• Subtle animations:
  - Scale (0.98) on press
  - Fade for content updates
• Maintain 60fps
• No UI overlap
• Correct stack navigation usage

================================================
NAVIGATION RULES
================================================
• No absolute-positioned screens
• No screen stacking overlap
• Enable gesture navigation
• Smooth transitions only

================================================
VERIFICATION CHECKLIST (MANDATORY)
================================================
DO NOT MARK COMPLETE UNTIL ALL PASS:

☐ Grid icon navigates correctly
☐ Total arrow works
☐ Eye icon hides/unhides balance
☐ Income can be added
☐ Monthly income displays correctly
☐ Income affects totals accurately
☐ See All works
☐ Filters expandable & readable
☐ No lag or overlap
☐ Purple theme consistent everywhere

FAIL ANY = TASK NOT COMPLETE
