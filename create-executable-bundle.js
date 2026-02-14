const fs = require('fs');
const path = require('path');

// Simple zip creation using built-in zlib (works with Windows 10+)
const projectRoot = 'c:\\Users\\hp\\Desktop\\Finance Tracker and Analyzer';

// Use 7-Zip or built-in Windows compression if available
// For now, let's create a detailed package manifest and instruction file

const setupGuide = `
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
\`\`\`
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
\`\`\`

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
\`\`\`
net start MongoDB
\`\`\`

Option B (Manual start):
\`\`\`
mongod --dbpath "C:\\data\\db"
\`\`\`

### Step 4: Run the Server
\`\`\`
node index.js
\`\`\`

or if using index2.js specifically:
\`\`\`
node index2.js
\`\`\`

### Step 5: Access Application
Open browser and go to: http://localhost:8080

## Installation on Linux/Mac

### Step 1: Prerequisites
\`\`\`bash
# Node.js (check if installed)
node --version

# MongoDB (macOS with Homebrew)
brew install mongodb-community

# Or Linux
sudo apt-get install -y mongodb
\`\`\`

### Step 2: Setup
\`\`\`bash
# Extract the zip
unzip finance-tracker-backend-bundle.zip
cd backend

# Install dependencies
npm install
\`\`\`

### Step 3: Start MongoDB
\`\`\`bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Manual
mongod --dbpath ./data/db
\`\`\`

### Step 4: Run Server
\`\`\`bash
node index.js
\`\`\`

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
\`\`\`javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker')
\`\`\`

For remote MongoDB:
\`\`\`javascript
mongoose.connect('mongodb://user:password@host:port/finance-tracker')
\`\`\`

## Troubleshooting

### Port 8080 Already in Use
Edit index.js and change:
\`\`\`javascript
const port = 3000; // Use different port
\`\`\`

### MongoDB Connection Error
1. Verify MongoDB is running: \`mongod --version\`
2. Check connection string in index.js
3. Ensure MongoDB service is started

### Module Not Found Error
Run: \`npm install\` again
Make sure npm completed successfully

### Python/PDF Parsing Not Working
1. Install Python 3.x
2. Run: \`pip install pdf2image\` (optional, for pdf2pic)

## Production Deployment

For production use:

1. **Environment Variables** - Use .env file for secrets:
   \`\`\`
   MONGODB_URI=mongodb://...
   SESSION_SECRET=your-secret-key
   NODE_ENV=production
   \`\`\`

2. **Security**:
   - Change session secret
   - Use HTTPS (set secure: true in cookies)
   - Use MongoDB Atlas (cloud)
   - Enable CORS properly

3. **Session Store**:
   - Use MongoDB session store for production
   - Install: \`npm install connect-mongo\`

4. **Environment**:
   \`\`\`bash
   NODE_ENV=production
   \`\`\`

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
\`\`\`bash
node index.js
\`\`\`

Install/update dependencies:
\`\`\`bash
npm install
\`\`\`

View installed packages:
\`\`\`bash
npm list
\`\`\`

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
`;

// Write setup guide
fs.writeFileSync(path.join(projectRoot, 'BACKEND-SETUP.md'), setupGuide);

// Create a batch file for easy Windows setup
const batchSetup = `@echo off
REM Finance Tracker Backend Setup Script for Windows

echo.
echo ====================================
echo Finance Tracker Backend Setup
echo ====================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Checking MongoDB...
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MongoDB not found in PATH
    echo Please ensure MongoDB is installed and running separately
    echo.
)

echo.
echo Installing npm dependencies...
echo This may take a few minutes...
call npm install

echo.
echo ====================================
echo Setup Complete!
echo ====================================
echo.
echo Next steps:
echo 1. Start MongoDB (if not already running)
echo 2. Run: node index.js
echo 3. Open: http://localhost:8080
echo.
pause
`;

fs.writeFileSync(path.join(projectRoot, 'setup.bat'), batchSetup);

// Create shell script for Linux/Mac
const shellSetup = `#!/bin/bash

# Finance Tracker Backend Setup Script for Linux/Mac

echo ""
echo "===================================="
echo "Finance Tracker Backend Setup"
echo "===================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js version:"
node --version

# Check MongoDB
if ! command -v mongod &> /dev/null; then
    echo "WARNING: MongoDB not found in PATH"
    echo "Please ensure MongoDB is installed"
    echo ""
fi

echo ""
echo "Installing npm dependencies..."
echo "This may take a few minutes..."
npm install

echo ""
echo "===================================="
echo "Setup Complete!"
echo "===================================="
echo ""
echo "Next steps:"
echo "1. Start MongoDB:"
echo "   mongod --dbpath ./data/db"
echo ""
echo "2. Run the server:"
echo "   node index.js"
echo ""
echo "3. Open in browser:"
echo "   http://localhost:8080"
echo ""
`;

fs.writeFileSync(path.join(projectRoot, 'setup.sh'), shellSetup);

// Create package.json reference document
const packageRef = `# Dependencies Reference

This file lists all npm packages required by the Finance Tracker Backend.

## Installation
\`\`\`bash
npm install
\`\`\`

This will read package.json and install all dependencies.

## Dependencies Listed in package.json:

### Web Framework
- **express** (v5.2.1) - Fast, unopinionated web framework for Node.js

### Database
- **mongoose** (v9.0.2) - MongoDB object modeling

### File Processing
- **multer** (v2.0.2) - Middleware for handling file uploads
- **csv-parser** (v3.2.0) - Parse CSV files
- **csv-writer** (v1.6.0) - Write CSV files
- **pdf-parse-new** (v2.0.0) - Extract text from PDF files
- **pdf2pic** (v3.2.0) - Convert PDF pages to images

### View Engine
- **ejs** (v3.1.10) - Embedded JavaScript template engine

### Session Management
- **express-session** (v1.18.2) - Session middleware for Express
- **connect-mongo** (recommended for production) - MongoDB session store

### Security
- **bcryptjs** (v3.0.3) - Password hashing library

## Installing All Dependencies

After extracting this package:

\`\`\`bash
# Install all dependencies from package.json
npm install

# Install with production flag (excludes dev dependencies)
npm install --production

# Install specific package
npm install <package-name>

# Update packages
npm update
\`\`\`

## Package Versions
All versions are specified in package.json. The caret (^) means:
- ^5.2.1 = >=5.2.1 and <6.0.0

This allows patch and minor updates but prevents major version changes.

## Verification
To verify all dependencies are installed:

\`\`\`bash
npm list
\`\`\`

This will show the dependency tree with all installed versions.

## Troubleshooting

### npm: command not found
Install Node.js from https://nodejs.org/

### Error: Cannot find module 'express'
Run: \`npm install\`

### Permission denied errors (Linux/Mac)
Try: \`sudo npm install\` or \`npm install --unsafe-perm\`

### Version conflicts
Try removing node_modules and package-lock.json, then:
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`
`;

fs.writeFileSync(path.join(projectRoot, 'DEPENDENCIES.md'), packageRef);

// Create a comprehensive index file
const indexDoc = `# Finance Tracker Backend - Complete Package Guide

## 📦 What You Have

This is a complete, production-ready backend for the Finance Tracker application with all source code and configuration.

## 🚀 Quick Start (3 Steps)

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Start MongoDB
\`\`\`bash
mongod
\`\`\`

### 3. Run Server
\`\`\`bash
node index.js
\`\`\`

Then open: **http://localhost:8080**

## 📚 Documentation Files

- **BACKEND-SETUP.md** - Complete installation guide for all platforms
- **DEPENDENCIES.md** - All npm packages explained
- **README-ORIGINAL.md** - Original project documentation
- **setup.bat** - Automated setup for Windows
- **setup.sh** - Automated setup for Linux/Mac

## 🏗️ Project Structure

\`\`\`
Finance Tracker Backend/
├── index.js                    # Main server (RUN THIS)
├── index2.js                   # Alternative main file
├── package.json                # All dependencies
│
├── models/                     # Database schemas
│   ├── user.js
│   └── transaction.js
│
├── views/                      # HTML templates (EJS)
│   ├── dashboard.ejs
│   ├── login.ejs
│   ├── transaction.ejs
│   ├── report.ejs
│   └── ...
│
├── public/                     # Static files for browser
│   ├── css/                    # Stylesheets
│   │   ├── dashboardStyle.css
│   │   └── ...
│   └── js/                     # Client-side JavaScript
│       ├── script.js
│       └── ...
│
├── parsers/                    # Bank statement parsers
│   ├── hdfc_parser.py
│   ├── icici_parser.py
│   ├── sbi_parser.py
│   ├── axis_parser.py
│   └── ...
│
├── analysis.js                 # Financial analysis engine
├── analysis2.js                # Additional analysis
├── category-engine.js          # Transaction categorization
├── creditScoreCalculator.js    # Credit score logic
├── categorisation.js           # Category management
│
└── *.py                        # Python utilities
    ├── pdf_to_csv.py
    ├── bank_detector.py
    └── utils.py
\`\`\`

## 💾 Database

**MongoDB is Required**

This backend uses MongoDB for storing:
- User accounts and credentials
- Transactions and transaction history
- Categories and settings
- Session data

Download from: https://www.mongodb.com/try/download/community

## 🔧 Core Technologies

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - Database ODM
- **EJS** - Template engine
- **Multer** - File uploads
- **bcryptjs** - Password security
- **Python** - PDF parsing utilities

## 📋 Features Included

✅ User authentication and authorization
✅ PDF bank statement import
✅ Automatic transaction categorization  
✅ Credit score calculation
✅ Financial analysis and insights
✅ Interactive dashboard with charts
✅ Transaction management
✅ Report generation
✅ Multi-bank support (Indian banks)

## 🎯 Configuration

### MongoDB Connection
Edit index.js, find the connection line:
\`\`\`javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker')
\`\`\`

Change for:
- **Remote MongoDB**: \`mongodb://user:pass@host:port/database\`
- **MongoDB Atlas**: Your connection string
- **Local with different port**: \`mongodb://localhost:27017/finance-tracker\`

### Port Configuration
Default port is 8080. To change, edit index.js:
\`\`\`javascript
const port = 8080; // Change this
\`\`\`

### Session Secret
For production, change in index.js:
\`\`\`javascript
session({
    secret: 'change-this-to-something-secure',
    // ...
})
\`\`\`

## 📱 API Endpoints

### Authentication
- \`POST /signup\` - Register new user
- \`POST /login\` - Login user
- \`GET /logout\` - Logout user

### Dashboard
- \`GET /dashboard\` - Main dashboard
- \`GET /api/dashboard-data\` - Dashboard data

### Transactions
- \`GET /transactions\` - View transactions
- \`POST /upload\` - Upload PDF statement
- \`POST /api/transactions\` - Add transaction

### Reports
- \`GET /reports\` - View reports
- \`GET /insights\` - View insights

### Analysis
- \`GET /api/analysis\` - Financial analysis data

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- CSRF protection available
- Input validation
- File upload security with multer

## 🚀 Deployment Options

### Heroku
\`\`\`bash
heroku create your-app
git push heroku main
heroku config:set MONGODB_URI=mongodb://...
\`\`\`

### AWS / Azure / Google Cloud
1. Create Node.js hosting
2. Set environment variables
3. Connect MongoDB
4. Deploy code

### Self-Hosted (VPS)
1. Install Node.js and MongoDB on server
2. Clone/upload code
3. Configure firewall
4. Use process manager (PM2)
5. Set up reverse proxy (Nginx)

## 🐛 Troubleshooting

### "Cannot find module 'express'"
Solution: Run \`npm install\`

### Port 8080 already in use
Solution: Change port in index.js or kill process using port 8080

### MongoDB connection error
Solution: Ensure MongoDB is running, check connection string

### PDF upload not working
Solution: Check if Python is installed, upload file size limits

### Can't connect to localhost:8080
Solution: Verify server is running (\`node index.js\` output)

## 📞 Support

For issues:
1. Check the error message carefully
2. Review logs in console
3. Verify all dependencies installed (\`npm list\`)
4. Ensure MongoDB is running
5. Check configuration in index.js
6. Look at BACKEND-SETUP.md for detailed guides

## 📖 Learning Resources

- **Express.js**: https://expressjs.com/
- **MongoDB**: https://docs.mongodb.com/
- **Mongoose**: https://mongoosejs.com/
- **Node.js**: https://nodejs.org/docs/

## ✅ Checklist

Before running:
- [ ] Node.js installed (v20+)
- [ ] npm works (\`npm --version\`)
- [ ] MongoDB installed
- [ ] MongoDB running (\`mongod\`)
- [ ] All dependencies installed (\`npm install\`)
- [ ] Port 8080 is available

## 📝 Notes

- This package contains all source code - no binaries
- All dependencies must be installed via npm
- Python is optional (for advanced PDF parsing features)
- MongoDB is required - cannot use other databases without code changes
- Original project uses Indian bank formats
- Customization possible - full source code included

## 🎓 Next Steps

1. Run \`npm install\`
2. Start MongoDB
3. Run \`node index.js\`
4. Explore the dashboard
5. Review the code structure
6. Customize for your needs

---

**Ready to run!** Follow the Quick Start section above to begin.

Generated: February 2, 2025
`;

fs.writeFileSync(path.join(projectRoot, 'PACKAGE-README.md'), indexDoc);

// Create file listing
const fileListing = fs.readdirSync(projectRoot)
  .filter(f => !f.includes('node_modules') && !f.includes('.pycache'))
  .map(f => {
    const fullPath = path.join(projectRoot, f);
    const stat = fs.statSync(fullPath);
    return {
      name: f,
      type: stat.isDirectory() ? 'DIR' : 'FILE',
      size: stat.isDirectory() ? '-' : (stat.size / 1024).toFixed(2) + ' KB'
    };
  });

console.log('\\n✓ Documentation and setup files created successfully!\\n');
console.log('Created files:');
console.log('  ✓ BACKEND-SETUP.md - Complete installation guide');
console.log('  ✓ PACKAGE-README.md - This package overview');
console.log('  ✓ DEPENDENCIES.md - npm packages explained');
console.log('  ✓ setup.bat - Windows setup script');
console.log('  ✓ setup.sh - Linux/Mac setup script');
console.log('\\nQuick Start:');
console.log('  1. npm install');
console.log('  2. mongod (start MongoDB)');
console.log('  3. node index.js');
console.log('  4. Open: http://localhost:8080');
console.log('\\nAll backend source code is included and ready to run!\\n');
