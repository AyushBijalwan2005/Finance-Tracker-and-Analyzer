# 💰 Finance Tracker & Analyzer

A comprehensive full-stack web application for tracking, analyzing, and managing your personal finances. Upload bank statements in PDF format, automatically categorize transactions, and gain intelligent insights into your spending habits with AI-powered analysis and credit scoring.

**Author:** Ayush Bijalwan  
**Version:** 1.0.0  
**License:** ISC

---

## ✨ Key Features

### 📊 Transaction Management
- **Multi-bank PDF Statement Import** - Automatically parse PDF statements from 7+ Indian banks
- **Smart Categorization** - AI-powered transaction categorization with 15+ spending categories
- **Transaction Tracking** - Comprehensive transaction history with filtering and search
- **Real-time Balance Updates** - Automatic balance calculations and ledger maintenance

### 🏦 Supported Banks
- State Bank of India (SBI)
- HDFC Bank
- ICICI Bank
- Axis Bank
- Punjab National Bank (PNB)
- Bank of India (BoI)
- Indian Bank
- Generic bank formats (fallback parsers)

### 📈 Financial Analysis
- **Income vs Expense Analysis** - Visual breakdown of spending across categories
- **Monthly Reports** - Comprehensive spending reports with trends
- **Category Insights** - Identify top spending categories
- **Budget Dashboard** - Overview of financial health at a glance

### 💳 Credit Score Calculation
- **AI Credit Score** - Proprietary algorithm evaluating:
  - Income to Expense Ratio
  - Savings Rate
  - Payment Consistency
  - Loan/EMI Payment History
  - Investment Activity
  - Emergency Fund Adequacy
- **Credit Grade** - Letter grades (A+, A, B+, B, C, D, F) based on score
- **Personalized Recommendations** - Actionable advice to improve credit profile

### 👤 User Features
- **Secure Authentication** - User signup, login, and session management
- **Password Security** - bcryptjs password hashing
- **Personal Dashboard** - Customized financial overview
- **Transaction History** - Complete audit trail of all transactions

---

## 🏗️ Project Architecture

### Technology Stack
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Local: `mongodb://127.0.0.1:27017/finance_tracker`)
- **Frontend:** EJS Templates + CSS + JavaScript
- **PDF Processing:** pdf-parse-new, pdf2pic
- **Authentication:** bcryptjs, express-session
- **Data Processing:** Python (parsers), csv-parser, csv-writer

### Directory Structure
```
finance-tracker-and-analyzer/
├── models/                          # Database schemas
│   ├── user.js                     # User model (name, email, password)
│   └── transaction.js              # Transaction model (amount, category, date, etc.)
│
├── parsers/                         # Bank statement parsers (modular)
│   ├── __init__.py                 # Python package initialization
│   ├── sbi_parser.py               # SBI statement parser
│   ├── hdfc_parser.py              # HDFC statement parser
│   ├── icici_parser.py             # ICICI statement parser
│   ├── axis_parser.py              # Axis statement parser
│   ├── pnb_parser.py               # PNB statement parser
│   ├── bank_of_india_parser.py     # BoI statement parser
│   ├── indian_bank_parser.py       # Indian Bank statement parser
│   ├── generic_parser.py           # Generic parser (primary fallback)
│   └── generic_loose_parser.py     # Generic loose parser (secondary fallback)
│
├── views/                           # EJS templates
│   ├── home.ejs                    # Landing page
│   ├── login.ejs                   # Login form
│   ├── signup.ejs                  # Registration form
│   ├── dashboard.ejs               # Main dashboard
│   ├── transaction.ejs             # Transaction detail view
│   ├── report.ejs                  # Financial reports
│   └── insights.ejs                # Analytics & insights
│
├── public/                          # Static assets
│   ├── css/                        # Stylesheets
│   │   ├── home.css
│   │   ├── auth.css
│   │   ├── dashboardStyle.css
│   │   ├── transactionStyle.css
│   │   └── styleReports.css
│   └── js/                         # Client-side scripts
│       ├── script.js
│       └── transactionScript.js
│
├── temp/                            # Temporary storage (parsed JSON, test data)
├── uploads/                         # User-uploaded PDF files
├── outputs/                         # Generated reports and exports
│
├── index2.js                        # Main Express server
├── category-engine.js               # Transaction categorization logic
├── creditScoreCalculator.js         # Credit score calculation engine
├── analysis2.js                     # Financial analysis & aggregations
├── pdf_to_csv.py                    # PDF → CSV conversion orchestrator
├── utils.py                         # Python utility functions
├── package.json                     # Node.js dependencies
└── PARSER_MODULARITY.md             # Parser architecture documentation
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (Running locally on `127.0.0.1:27017`)

### Installation

1. **Clone and Install Dependencies**
   ```bash
   cd "Finance Tracker and Analyzer"
   npm install
   ```

2. **Start MongoDB**
   - Ensure MongoDB is running on localhost:27017
   - Database: `finance_tracker` (auto-created on first run)

3. **Start the Server**
   ```bash
   node index2.js
   ```

4. **Access the Application**
   - Open browser: `http://localhost:8080`
   - Default landing page loads

### First-Time Setup

1. **Create Account**
   - Navigate to Sign Up
   - Enter name, email, and password
   - Password is hashed with bcryptjs

2. **Upload Bank Statement**
   - Log in to dashboard
   - Click "Upload PDF"
   - Select bank statement PDF file
   - System automatically parses and imports transactions

3. **View Analysis**
   - Dashboard shows transaction summary
   - View detailed reports and insights
   - Check credit score and recommendations

---

## 💻 API Endpoints

### Authentication
- `GET /` - Landing page
- `GET /signup` - Registration page
- `POST /signup` - Create new account
- `GET /login` - Login page
- `POST /login` - Authenticate user
- `GET /logout` - End session

### Dashboard & Transactions
- `GET /dashboard` - Main dashboard with transaction overview
- `GET /transactions` - View all user transactions
- `GET /transaction/:id` - View transaction details
- `POST /upload-pdf` - Upload and parse bank statement
- `GET /debug/transactions` - Debug endpoint (transaction stats)

### Analysis & Reports
- `GET /report` - Generate financial report
- `GET /insights` - View spending insights
- `GET /credit-score` - View credit score and grade

---

## 📋 Transaction Schema

```javascript
{
  userId: ObjectId,        // Reference to user
  date: Date,             // Transaction date
  description: String,    // Transaction description
  amount: Number,         // Transaction amount
  type: String,           // "Debit" or "Credit"
  category: String,       // Auto-categorized (15+ categories)
  balance: Number,        // Running balance after transaction
  bankName: String,       // Source bank
  transactionId: String   // Unique identifier from bank
}
```

---

## 🤖 Categorization Engine

The **TransactionCategorizer** automatically assigns transactions to categories:

**Supported Categories:**
- Income, Salary
- Fuel & Transportation
- Rent & Housing
- Groceries & Essentials
- Dining Out & Food Delivery
- Shopping & Retail
- Transport & Travel
- Utilities (Electricity, Water, Internet)
- Telecom (Mobile, Broadband)
- Insurance
- Cash Withdrawals
- Loans & EMI
- Investments
- Medical & Healthcare
- Entertainment

**Algorithm:**
- Keyword matching against transaction description
- Case-insensitive pattern matching
- Fallback to "Other" category if no match found
- Supports partial matches (e.g., "HDFC" → "Shopping")

---

## 🎯 Credit Score Algorithm

**Score Range:** 300–850  
**Base Score:** 500

### Scoring Components:

1. **Income to Expense Ratio** (0–150 pts)
   - 2.5x or more: +150 pts
   - 2.0x–2.5x: +130 pts
   - 1.5x–2.0x: +100 pts
   - Below 1.0x: 0 pts

2. **Savings Rate** (0–100 pts)
   - 40% or more: +100 pts
   - 30%–40%: +80 pts
   - Negative savings: -50 pts

3. **Payment Consistency** (0–80 pts)
   - 20+ transactions/month: +80 pts
   - 10–20 transactions/month: +60 pts
   - 5–10 transactions/month: +40 pts

4. **Loan/EMI Payment** (0–70 pts)
   - On-time EMI history: +70 pts
   - Missed payments: -30 pts per instance

5. **Investment Activity** (0–50 pts)
   - Active investments: +50 pts

6. **Emergency Fund** (0–50 pts)
   - 6+ months of expenses: +50 pts
   - 3–6 months: +30 pts

### Credit Grades:
- **A+**: 800–850 (Excellent)
- **A**: 750–799 (Very Good)
- **B+**: 700–749 (Good)
- **B**: 650–699 (Fair)
- **C**: 550–649 (Poor)
- **D**: 400–549 (Very Poor)
- **F**: <400 (Critical)

---

## 📊 Data Flow

```
PDF Upload
    ↓
[PDF Parser - Bank Detection]
    ↓
[Bank-Specific Parser] → [Generic Parser] → [Loose Parser]
    ↓
[JSON Conversion]
    ↓
[Categorization Engine]
    ↓
[MongoDB Storage]
    ↓
[Dashboard Rendering]
    ↓
[Credit Score Calculation]
    ↓
[Reports & Insights]
```

---

## 🔐 Security Features

- ✅ **Password Hashing** - bcryptjs with salt rounds
- ✅ **Session Management** - Secure session cookies
- ✅ **User Isolation** - Transactions filtered by userId
- ✅ **Input Validation** - Basic validation on uploads

### Recommended Enhancements
- [ ] Move secrets to `.env` file
- [ ] Add HTTPS support
- [ ] Implement rate limiting
- [ ] Add SQL injection/XSS protection
- [ ] Two-factor authentication
- [ ] Data encryption at rest

---

## 🧪 Testing & Utilities

Test files for validation:
- `test_sbi.py` - SBI parser testing
- `test_icici.py` - ICICI parser testing
- `test_boi.py` - Bank of India parser testing
- `test_indian.py` - Indian Bank parser testing
- `test_full_upload.js` - End-to-end testing

Debug scripts:
- `check_sbi_output.py` - Validate SBI parsing
- `check_all_txns.py` - Verify all transactions
- `debug_29600.py` - Specific transaction debugging

---

## 📦 Dependencies

### Node.js Packages
```json
{
  "bcryptjs": "^3.0.3",         // Password hashing
  "csv-parser": "^3.2.0",       // CSV parsing
  "csv-writer": "^1.6.0",       // CSV generation
  "ejs": "^3.1.10",             // Template engine
  "express": "^5.2.1",          // Web framework
  "express-session": "^1.18.2", // Session management
  "mongoose": "^9.0.2",         // MongoDB ODM
  "multer": "^2.0.2",           // File upload handling
  "pdf-parse-new": "^2.0.0",    // PDF text extraction
  "pdf2pic": "^3.2.0"           // PDF to image conversion
}
```

### Python Libraries
- `pdf-parse` - PDF processing
- `pandas` - Data manipulation
- `pdfplumber` - PDF extraction
- `csv` - CSV handling

---

## 🎨 UI/UX Features

### Pages
1. **Home** - Landing page with feature overview
2. **Sign Up** - User registration
3. **Login** - User authentication
4. **Dashboard** - Transaction overview, upload, quick stats
5. **Transactions** - Full transaction history with filtering
6. **Reports** - Monthly/category-based financial reports
7. **Insights** - Visual analytics and spending trends

### Responsive Design
- CSS Grid & Flexbox layouts
- Mobile-friendly interfaces
- Dark mode support (future)

---

## 🚧 Development & Contribution

### Code Organization
- Modular parser architecture
- Separation of concerns (routes, models, utilities)
- Reusable components and functions

### File Naming Conventions
- `*Parser.js/py` - Parser implementations
- `*Calculator.js` - Calculation engines
- `*Script.js` - Client-side utilities
- `test_*.py` - Python test files
- `check_*.py` - Validation scripts

### Future Enhancements
- [ ] Multi-currency support
- [ ] Budget setting & alerts
- [ ] Recurring transaction detection
- [ ] Data export (Excel, PDF reports)
- [ ] Mobile app (React Native)
- [ ] Real-time notifications
- [ ] Machine learning for expense prediction
- [ ] Cloud deployment support
- [ ] API rate limiting & documentation
- [ ] Comprehensive unit tests

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running
```bash
mongod --dbpath /path/to/db
```

### PDF Upload Fails
- Check PDF format (must be bank statement)
- Verify PDF file size is reasonable
- Ensure bank is in supported list
- Check temp/ folder for debug files

### Transactions Not Showing
- Clear browser cache and refresh
- Check session is active
- Verify user is logged in
- Check MongoDB for data

### Credit Score Shows 300
- Indicates insufficient transaction data
- Upload more bank statements
- Ensure transactions span multiple months

---

## 📞 Support

For issues, questions, or suggestions:
1. Check the troubleshooting section above
2. Review test files for examples
3. Check temp/ folder for debug outputs
4. Examine console logs in browser/terminal

---

## 📄 License

ISC License - See LICENSE file for details

---

## 🙌 Acknowledgments

Built with:
- Express.js & Node.js community
- MongoDB documentation
- EJS template engine
- Python data processing tools

---

**Version 1.0.0** | Last Updated: January 2026

