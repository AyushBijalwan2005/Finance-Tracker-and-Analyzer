# Run the app from a ZIP on a fresh computer

This document explains how to run the Finance Tracker & Analyzer app when you only have the ZIP (no preinstalled tooling). Instructions focus on Windows (tested) and include notes for Linux/macOS.

## Summary (quick)
- Unzip the archive.
- Install Node.js (LTS), start MongoDB, install Python (optional for PDF parsing).
- Install npm packages and Python packages (if using PDF upload feature).
- Start the app and open http://localhost:8080

---

## 1) Unzip the archive
Windows (PowerShell):

```powershell
Expand-Archive -Path "C:\path\to\finance.zip" -DestinationPath "C:\path\to\Finance Tracker and Analyzer"
cd "C:\path\to\Finance Tracker and Analyzer"
```

Or use Explorer → right-click → Extract All.

---

## 2) Install required runtime tools

- Node.js (LTS): https://nodejs.org/en/download/ — install and ensure `node -v` and `npm -v` work.
- MongoDB Community Server (or use Atlas): https://www.mongodb.com/try/download/community — the app expects a MongoDB on `mongodb://127.0.0.1:27017/finance_tracker` by default (see `index2.js`).
- Python 3.8+ (only required for PDF parsing/upload feature): https://www.python.org/downloads/

Notes:
- If you prefer not to install MongoDB locally, you can use MongoDB Atlas. Replace the connection string in [index2.js](index2.js) at the `mongoose.connect(...)` call with your Atlas URI.

---

## 3) Start MongoDB (Windows examples)

If you installed MongoDB as a Windows service, start it from Services or:

```powershell
# start if installed as service named MongoDB
net start MongoDB
```

If not installed as a service, create the DB folder and run `mongod`:

```powershell
mkdir C:\data\db
mongod --dbpath C:\data\db
```

Leave that terminal running (or run mongod as a background service).

---

## 4) Install project dependencies

Open a terminal (PowerShell or the VS Code integrated terminal) in the project folder and run:

```bash
npm install
```

This installs the Node dependencies declared in `package.json`.

If you plan to use PDF upload/parsing in the web UI, set up Python and required packages:

```bash
python -m venv venv
venv\Scripts\activate      # Windows
pip install --upgrade pip
pip install pandas pdfplumber
```

Other parser files live in `parsers/` and use `pdfplumber` + `pandas` to extract text from PDFs.

---

## 5) Start the app

Start the Node app:

```bash
npm start
# or directly
node index2.js
```

By default the app runs on port 8080. Open:

http://localhost:8080

---

## 6) Optional: open in VS Code

- Install VS Code: https://code.visualstudio.com/
- Open the project folder (`File → Open Folder...`) or run in PowerShell:

```powershell
code .
```

- Use `Terminal → New Terminal` and run the same commands (`npm install`, `npm start`).

Notes and quick install options for VS Code (Windows):

- Download and run the installer from https://code.visualstudio.com/. During install you can enable the "Add to PATH" and "Open with Code" context-menu options for convenience.
- Alternative (CLI install with Windows Package Manager):

```powershell
winget install --id Microsoft.VisualStudioCode -e
```

- After installing, open the project folder from Explorer with **Open with Code** or run:

```powershell
code .
```

- Recommended extensions: `ESLint`, `Prettier`, `Node.js Extension Pack`, and `Python` (if you use the PDF parsing features).

---

## 7) Common troubleshooting

- MongoDB connection refused: ensure `mongod` is running and listening on port 27017. If using Atlas, update the connection string in [index2.js](index2.js).
- `python` not found when uploading PDFs: ensure Python is installed and on PATH, and that `pip install pandas pdfplumber` was run inside the activated venv (or globally).
- PDF parsing errors: confirm `pdfplumber` is installed. Some PDFs may not contain extractable text; in that case parsing may fail.
- Port already in use: change `port` variable in [index2.js](index2.js) or stop the process using that port.

---

## 8) Where to change configuration

- MongoDB connection string: [index2.js](index2.js) (line with `mongoose.connect('mongodb://127.0.0.1:27017/finance_tracker')`).
- App entrypoint: `index2.js` (the `start` script in `package.json` runs `node index2.js`).

---

If you'd like, I can:
- Add a Windows installer script that automates these steps, or
- Create a minimal `README.md`/shortcut scripts (`run.bat`, `start.sh`) in the repo.
