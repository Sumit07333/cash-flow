# Cash-Flow Sprint 2 – Engineering Prompts & Architecture

This document tracks the engineering prompts, specifications, and design workflows followed to implement the **Cash-Flow (Salary & Expense Tracker)**.

---

## 🚀 1. Prompt Flow and Development History

The following prompt structure was followed sequentially to build, refine, and deploy this clean Vanilla JS architecture:

### Step 1: Interface Scaffold & Tailwind Themes
- **Prompt**: *"Establish a responsive layout using mobile-friendly, desktop-optimized bento grid spacing. Define Google Fonts integration (Plus Jakarta Sans for UI, Space Grotesk for metrics display) in CSS using Tailwind v4. Use custom color states to denote success, warning, and alert thresholds."*
- **Action**: Created `/style.css` containing core typography imports, theme overrides, customized scrollbar metrics, and subtle pulsate animations for warning states.

### Step 2: Semantic Markup with CDNs
- **Prompt**: *"Write index.html using modern semantic structures. Load Chart.js and jsPDF via CDNs. Ensure all inputs (Total Salary, Expense Name, Expense Amount) have clear descriptive `id` properties, and establish clear containers for alerts, threshold advisories, and the visual distribution chart."*
- **Action**: Created `/index.html` with detailed, accessible DOM elements, custom raw SVG paths for premium branding, and modular placeholder containers.

### Step 3: Controller Logic & Data State
- **Prompt**: *"Implement the script.js logic. Load data state from LocalStorage upon initialize. Set up standard math models for remaining balance, currency exchanges via the Frankfurter API, paginated PDF report printing with jsPDF, and a dynamically updated Chart.js Pie Chart."*
- **Action**: Created `/script.js` which manages global ledger states, binds event actions, handles API failures gracefully with an offline fallback lookup table, and controls real-time DOM renders.

---

## 🛠️ 2. Key Architecture Details

### Data Persistence
- Core data elements (`salary`, `expenses` array, `currency` code) are synchronized automatically to `localStorage` under the key `cash_flow_state` using `JSON.stringify()` on every edit.
- Data structures are parsed safely with try-catch blocks and strict default-fallbacks to prevent corruption.

### Math Models & Formatting
- All inputs are parsed securely using `Number()` prior to calculation.
- Displayed numbers leverage `Intl.NumberFormat` mapped dynamically to the active currency locale (`en-US`, `en-IN`, `de-DE`, etc.) to produce beautiful local formatting (e.g. `$1,200.00` vs `₹1,200.00`).

### Multi-State Threshold Alerts
- If remaining balance falls below **10% of the specified salary**, the script dynamically:
  1. Sets the remaining balance typography classes to critical crimson text.
  2. Applies a soft rose background glow to the card.
  3. Displays a warning banner specifying current ratios and actual safety values.
  4. Appends a warning section inside the generated PDF statement.

### Live Currency Swapping
- Fully integrates the Frankfurter API `https://api.frankfurter.app/latest`.
- Features an extensive offline rate-lookup table supporting conversions between **USD, INR, EUR, GBP, and CAD**, guaranteeing 100% operation even in offline sandboxes or network blockages.

### High-Fidelity PDF Generation
- Employs **jsPDF** for statement rendering.
- Layout features styled headers, colored labels, ledger lists with pagination boundaries, and threshold warnings.
