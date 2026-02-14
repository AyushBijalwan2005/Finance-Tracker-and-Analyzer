
# Finance Tracker Backend - Complete Package

## What's Included
This package contains all the backend source code and dependencies configuration for the Finance Tracker application.

### Backend Files
- index.js / index2.js - Main Express server application
- analysis.js, analysis2.js - Financial analysis engines
- category-engine.js - Transaction categorization logic
- creditScoreCalculator.js - Credit score calculation
- categorisation.js - Category management

### Structure
```
backend/
├── index.js                 # Main server (run this)
├── package.json             # All dependencies listed here
├── models/
│   ├── user.js             # User schema
│   └── transaction.js      # Transaction schema
├── views/                   # EJS template files
│   ├── dashboard.ejs
│   ├── login.ejs
│   └── ...
├── public/                  # Static files
│   ├── css/
│   └── js/
├── parsers/                 # Bank-specific parsers
│   ├── hdfc_parser.py
│   ├── icici_parser.py
│   ├── sbi_parser.py
│   └── ...
└── *.py                     # Python utilities
```

## Installation on Windows

### Step 1: Prerequisites
1. Install Node.js v20+ from https://nodejs.org/
2. Install MongoDB:
   - Download from https://www.mongodb.com/try/download/community
   - Or use: chocolatey install mongodb-community (if using Chocolatey)
3. Install Python 3.x (optional, for PDF parsing)

### Step 2: Setup
1. Extract this zip file to a folder
2. Open Command Prompt or PowerShell in that folder
3. Run: npm install
4. This will install all dependencies listed in package.json

### Step 3: Start MongoDB
Option A (If MongoDB Service is installed):
```
net start MongoDB
```

Option B (Manual start):
```
mongod --dbpath "C:\data\db"
```

### Step 4: Run the Server
```
npm start
```

or if using index2.js specifically:
```
node index2.js
```

### Step 5: Access Application
Open browser and go to: http://localhost:8080

## Installation on Linux/Mac

### Step 1: Prerequisites
```bash
# Node.js (check if installed)
node --version

# MongoDB (macOS with Homebrew)
brew install mongodb-community

# Or Linux
sudo apt-get install -y mongodb
```

### Step 2: Setup
```bash
# Extract the zip
unzip finance-tracker-backend-bundle.zip
cd backend

# Install dependencies
npm install
```

### Step 3: Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Manual
mongod --dbpath ./data/db
```

### Step 4: Run Server
```bash
node index.js
```

### Step 5: Access
Open: http://localhost:8080

## Dependencies
All these are installed when you run 'npm install':

### Core Framework
- express - Web server framework
- express-session - Session management
- mongoose - MongoDB database driver

### File & Data Processing  
- multer - File upload handling
- csv-parser - Parse CSV files
- csv-writer - Write CSV files
- pdf-parse-new - Extract text from PDFs
- pdf2pic - Convert PDFs to images

### Security & Auth
- bcryptjs - Password hashing
- ejs - Template engine

## Key Features

### Authentication
- User registration and login
- Password hashing with bcrypt
- Session-based authentication

### PDF Parsing
- Upload bank statement PDFs
- Automatic transaction extraction
- Support for multiple Indian banks (SBI, HDFC, ICICI, etc.)

### Transaction Management
- View all transactions
- Categorize transactions automatically
- Filter and search transactions

### Financial Analysis
- Calculate credit score
- Income vs Expense analysis
- Category-wise spending breakdown
- Monthly and yearly trends

### Dashboard
- Overview cards (Income, Expenses, Savings, Credit Score)
- Interactive charts and graphs
- Financial insights and recommendations

## Database Configuration

MongoDB Connection (in index.js):
```javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker')
```

For remote MongoDB:
```javascript
mongoose.connect('mongodb://user:password@host:port/finance-tracker')
```

## Troubleshooting

### Port 8080 Already in Use
Edit index.js and change:
```javascript
const port = 3000; // Use different port
```

### MongoDB Connection Error
1. Verify MongoDB is running: `mongod --version`
2. Check connection string in index.js
3. Ensure MongoDB service is started

### Module Not Found Error
Run: `npm install` again
Make sure npm completed successfully

### Python/PDF Parsing Not Working
1. Install Python 3.x
2. Run: `pip install pdf2image` (optional, for pdf2pic)

## Production Deployment

For production use:

1. **Environment Variables** - Use .env file for secrets:
   ```
   MONGODB_URI=mongodb://...
   SESSION_SECRET=your-secret-key
   NODE_ENV=production
   ```

2. **Security**:
   - Change session secret
   - Use HTTPS (set secure: true in cookies)
   - Use MongoDB Atlas (cloud)
   - Enable CORS properly

3. **Session Store**:
   - Use MongoDB session store for production
   - Install: `npm install connect-mongo`

4. **Environment**:
   ```bash
   NODE_ENV=production
   ```

5. **Deployment Options**:
   - Heroku: https://www.heroku.com/
   - AWS: https://aws.amazon.com/
   - DigitalOcean: https://www.digitalocean.com/
   - Railway: https://railway.app/

## File Explanations

### index.js / index2.js
Main Express server application. Handles:
- Routes for pages (login, dashboard, transactions, etc.)
- API endpoints for data operations
- File upload and PDF parsing
- Session management

### models/user.js
MongoDB schema for users:
- Username, email, password
- User authentication data

### models/transaction.js
MongoDB schema for transactions:
- Transaction date, amount, type
- Category, description
- Bank information

### views/
EJS template files for rendering HTML:
- dashboard.ejs - Main dashboard page
- login.ejs - Login page
- transactions.ejs - Transaction list
- reports.ejs - Report generation

### public/css/ & public/js/
Static assets served to browser:
- CSS files for styling
- JavaScript for frontend interactions
- Dashboard scripts and charts

### parsers/
Python and JS modules for parsing bank statements:
- hdfc_parser.py - HDFC Bank parser
- icici_parser.py - ICICI Bank parser  
- sbi_parser.py - SBI Bank parser
- And more for other banks...

## Common Commands

Start server:
```bash
node index.js
```

Install/update dependencies:
```bash
npm install
```

View installed packages:
```bash
npm list
```

## Getting Help

1. Check error messages carefully
2. Ensure all prerequisites are installed
3. Verify MongoDB is running
4. Check package.json for all dependencies
5. Review the code comments in index.js

## Notes

- This is a development/educational project
- For production, add proper error handling and security
- Consider using environment variables for configuration
- Set up proper logging for debugging
- Add rate limiting and input validation
- Use HTTPS in production

---
Created: 2025-02-02
Node Version Required: v20.0.0 or higher
Database: MongoDB (required)
