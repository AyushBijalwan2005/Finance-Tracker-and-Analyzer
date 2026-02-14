# QUICK START GUIDE - Finance Tracker Backend Bundle

## What's Inside?
This zip file contains the complete Finance Tracker backend - all source code, configuration, and setup instructions. Everything needed to run the application!

## Files Included
✓ index.js & index2.js - Main server files
✓ package.json - All npm dependencies listed
✓ All models, views, and static assets
✓ Bank parsers for PDF extraction
✓ Python utilities for advanced features
✓ Complete documentation & setup scripts

## 3-Minute Setup

### Windows
1. Extract the zip file to a folder
2. Open Command Prompt in that folder
3. Run: `npm install`
4. Start MongoDB: `mongod`
5. Run: `node index.js`
6. Open browser: http://localhost:8080

### Mac/Linux
```bash
unzip finance-tracker-backend-complete.zip
npm install
mongod &
node index.js
# Open: http://localhost:8080
```

## Prerequisites
- Node.js v20+ (https://nodejs.org/)
- MongoDB (https://www.mongodb.com/try/download/community)
- Python 3.x (optional, for PDF features)

## Documentation Files Inside
- **PACKAGE-README.md** - Complete overview & features
- **BACKEND-SETUP.md** - Detailed setup for all platforms
- **DEPENDENCIES.md** - All npm packages explained
- **setup.bat** - Automated setup script (Windows)
- **setup.sh** - Automated setup script (Mac/Linux)

## Troubleshooting

| Problem | Solution |
|---------|----------|
| npm: command not found | Install Node.js from nodejs.org |
| MongoDB connection error | Ensure mongod is running |
| Port 8080 in use | Change port in index.js |
| Module not found | Run `npm install` again |

## Key Features
- User authentication & login
- PDF bank statement upload & parsing
- Automatic transaction categorization
- Credit score calculation
- Financial analysis & charts
- Multi-bank support (Indian banks)

## Default Settings
- Port: 8080
- Database: MongoDB (localhost:27017)
- Database Name: finance-tracker

## What Happens When You Run It?
1. **npm install** - Downloads ~50MB of node_modules
2. **mongod** - Starts MongoDB database
3. **node index.js** - Starts Express server on port 8080
4. Browser opens dashboard at http://localhost:8080

## Next Steps After Setup
1. Create a new account (signup)
2. Login with your credentials
3. Upload a sample bank statement (PDF)
4. View transactions and insights
5. Explore the dashboard

## Common Commands

```bash
# Install dependencies
npm install

# Update dependencies
npm update

# Run the server
node index.js

# Check Node version
node --version

# Check installed packages
npm list

# Start MongoDB
mongod
```

## Project Structure
```
├── index.js                    # Main server - START HERE
├── models/                     # User & Transaction schemas
├── views/                      # HTML templates (EJS)
├── public/                     # CSS & JavaScript for browser
│   ├── css/
│   └── js/
├── parsers/                    # Bank statement parsers
└── package.json                # All npm dependencies
```

## Deployment Ready
This code is production-ready! For deployment:
1. Set NODE_ENV=production
2. Use MongoDB Atlas (cloud database)
3. Enable HTTPS
4. Change session secret
5. Deploy to Heroku, AWS, or any Node.js host

## Support & Help

### Check These First:
1. All prerequisites installed?
2. MongoDB running?
3. Correct Node.js version (v20+)?
4. All npm packages installed?

### Detailed Guides:
- Full setup: See BACKEND-SETUP.md
- Dependencies: See DEPENDENCIES.md
- Original project: See README-ORIGINAL.md

### Common Issues:
- **"Cannot find module"** → Run `npm install`
- **"Port already in use"** → Change port in index.js
- **"MongoDB connection refused"** → Start `mongod`

## ⚡ Performance Tips
- Close other applications to free up port 8080
- MongoDB should have 500MB+ available space
- Keep Node.js updated for best performance
- Use SSD for better database speed

## 🔐 Security Notes
- Change session secret for production
- Don't commit .env files with secrets
- Use environment variables for configuration
- Enable HTTPS in production
- Use strong passwords for database

## 📞 Ready to Start?
Extract the zip file and run:
```bash
npm install && node index.js
```
Then open: http://localhost:8080

That's it! You're running the Finance Tracker! 🚀

---
Version: 1.0.0
Last Updated: February 2, 2025
