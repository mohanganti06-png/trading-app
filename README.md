# TradeMind

**TradeMind** is a calm, responsive trading mindset and journaling demo app designed to help traders build discipline, emotional awareness, and process consistency.

> **Note:** TradeMind is a reflective mindset and journaling prototype only. It does not connect to any broker, execute trades, or provide trading signals or financial advice.

## Features

- **Dashboard**: Today's mindset check-in, live daily discipline score breakdown, interactive current trading rules, recent journal entries, and a 7-day Discipline / Calmness SVG trend chart.
- **Pre-Trade Check-In**: Rate emotional state, mental focus, and calm confidence alongside the 4-item process checklist (*"I have a clear setup"*, *"I know my risk"*, *"I am following my plan"*, *"I am not trading to recover losses"*). Includes a gentle pause reminder and optional 4-4-4 breathing reset timer whenever emotions or checklist items indicate a pause is helpful.
- **Trade Journal**: Log reflections with date, market, outcome, emotion before & after, plan adherence, and reflection notes. Includes search/filtering, delete controls, empty states, and automatic persistence in browser `localStorage`.
- **Mindset Insights**: Supportive, non-judgmental summaries computed from your journal entries—most common pre/post-trade emotions, plan adherence rate, and calm vs. reactive execution patterns.
- **AI Mindset Assistant (Demo)**: Scripted chat-style reflection assistant for checking in on emotions, habits, and trading rules (no API key required; strictly for reflection, never buy/sell signals, price forecasts, or investment sizing).

## Running Locally

Because TradeMind uses zero external build dependencies, you can run it in any of the following ways:

### Option 1: Built-in Windows PowerShell Server (Recommended on Windows)
```powershell
cd "c:\trading app"
.\serve.ps1
```
Then open `http://localhost:4174` in your browser.

For a phone or tablet on the same Wi-Fi network, open the LAN address printed by `serve.ps1` (for example, `http://192.168.1.25:4174`). Allow the app through Windows Firewall if prompted.

### Option 2: Open Directly in Browser
Double-click `index.html` (or open `file:///C:/trading%20app/index.html` in any modern browser).

### Option 3: Using Node or Python (if installed)
```bash
npx serve .
# or
python -m http.server 4173
```
