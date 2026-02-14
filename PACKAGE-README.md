# Finance Tracker Backend - Complete Package Guide

## 📦 What You Have

This is a complete, production-ready backend for the Finance Tracker application with all source code and configuration.

## 🚀 Quick Start (3 Steps)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start MongoDB
```bash
mongod
```

### 3. Run Server
```bash
node index.js
```

Then open: **http://localhost:8080**

## 📚 Documentation Files

- **BACKEND-SETUP.md** - Complete installation guide for all platforms
- **DEPENDENCIES.md** - All npm packages explained
- **README-ORIGINAL.md** - Original project documentation
- **setup.bat** - Automated setup for Windows
- **setup.sh** - Automated setup for Linux/Mac

## 🏗️ Project Structure

```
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
```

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
```javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker')
```

Change for:
- **Remote MongoDB**: `mongodb://user:pass@host:port/database`
- **MongoDB Atlas**: Your connection string
- **Local with different port**: `mongodb://localhost:27017/finance-tracker`

### Port Configuration
Default port is 8080. To change, edit index.js:
```javascript
const port = 8080; // Change this
```

### Session Secret
For production, change in index.js:
```javascript
session({
    secret: 'change-this-to-something-secure',
    // ...
})
```

## 📱 API Endpoints

### Authentication
- `POST /signup` - Register new user
- `POST /login` - Login user
- `GET /logout` - Logout user

### Dashboard
- `GET /dashboard` - Main dashboard
- `GET /api/dashboard-data` - Dashboard data

### Transactions
- `GET /transactions` - View transactions
- `POST /upload` - Upload PDF statement
- `POST /api/transactions` - Add transaction

### Reports
- `GET /reports` - View reports
- `GET /insights` - View insights

### Analysis
- `GET /api/analysis` - Financial analysis data

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- CSRF protection available
- Input validation
- File upload security with multer

## 🚀 Deployment Options

### Heroku
```bash
heroku create your-app
git push heroku main
heroku config:set MONGODB_URI=mongodb://...
```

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
Solution: Run `npm install`

### Port 8080 already in use
Solution: Change port in index.js or kill process using port 8080

### MongoDB connection error
Solution: Ensure MongoDB is running, check connection string

### PDF upload not working
Solution: Check if Python is installed, upload file size limits

### Can't connect to localhost:8080
Solution: Verify server is running (`node index.js` output)

## 📞 Support

For issues:
1. Check the error message carefully
2. Review logs in console
3. Verify all dependencies installed (`npm list`)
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
- [ ] npm works (`npm --version`)
- [ ] MongoDB installed
- [ ] MongoDB running (`mongod`)
- [ ] All dependencies installed (`npm install`)
- [ ] Port 8080 is available

## 📝 Notes

- This package contains all source code - no binaries
- All dependencies must be installed via npm
- Python is optional (for advanced PDF parsing features)
- MongoDB is required - cannot use other databases without code changes
- Original project uses Indian bank formats
- Customization possible - full source code included

## 🎓 Next Steps

1. Run `npm install`
2. Start MongoDB
3. Run `node index.js`
4. Explore the dashboard
5. Review the code structure
6. Customize for your needs

---

**Ready to run!** Follow the Quick Start section above to begin.

Generated: February 2, 2025
