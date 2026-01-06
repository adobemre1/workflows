# Revenue Engine - Bin Scripts

## Overview
This directory contains helper scripts to run the Revenue Engine application and its end‑to‑end (E2E) test suite using both Windows Command Prompt (`.bat`) and PowerShell (`.ps1`).

## Scripts

| Script | Description | How to Run |
|--------|-------------|------------|
| `run-app.bat` | Starts the Revenue Engine server (npm start). | Double‑click the file or run `run-app.bat` from CMD. |
| `run-app.ps1` | Same as `run-app.bat` but for PowerShell. | Execute `.
un-app.ps1` in PowerShell. |
| `run-tests.bat` | Installs dependencies and runs Playwright E2E tests. | Double‑click or run `run-tests.bat` from CMD. |
| `run-tests.ps1` | PowerShell version of the test runner. | Execute `.
un-tests.ps1` in PowerShell. |

## Prerequisites
- Node.js (v20+) installed and available in your PATH.
- npm packages installed (`npm install`). The scripts will install them automatically if needed.
- Playwright browsers installed (run `npx playwright install` once if not present).

## Usage Tips
- The scripts pause at the end so you can see the output before the window closes.
- If you prefer a non‑interactive run, remove the `pause`/`Read‑Host` lines.
- For CI/CD pipelines, you can call the underlying commands directly, e.g. `npm start` or `npx playwright test`.

## Troubleshooting
- **E2E tests fail** – Ensure the application is running on the expected port (default 3000) and that environment variables in `.env` are correctly set.
- **Missing dependencies** – Run `npm install` manually before executing the scripts.
- **Playwright errors** – Run `npx playwright install` to download required browsers.

Happy automating!
