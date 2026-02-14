const express = require("express");
const multer = require("multer");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const User = require("./models/user.js");
const Transaction = require("./models/transaction.js");
const session = require("express-session");
const TransactionCategorizer = require('./category-engine');
const analysis = require('./analysis2.js');
const { calculateCreditScore, getCreditGrade } = require('./creditScoreCalculator');
const fs = require("fs");
const { spawn } = require("child_process");
const bcrypt = require("bcryptjs");

let categorizer = new TransactionCategorizer();

const port = 8080;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

app.use(express.static("public/css"))
app.use(express.static(path.join(__dirname, "public/css")));

app.use(express.static("public/js"))
app.use(express.static(path.join(__dirname, "public/js")));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Sessions
app.use(
  session({
    secret: "finance-tracker-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
  })
)

// // Global middleware to log all POST requests
// app.use((req, res, next) => {
//   if (req.method === 'POST') {
//     console.log(`[GLOBAL POST] ${req.method} ${req.path} - Body:`, req.body);
//   }
//   next();
// });

// Mongoose connection
main()
  .then(() => {
    console.log("Connection Successful")
  })
  .catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/finance_tracker');
}

// Debug endpoint - check how many transactions are in the DB
app.get("/debug/transactions", async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.json({ error: "Not logged in", userId: null });
    }

    const count = await Transaction.countDocuments({ userId });
    const recent = await Transaction.find({ userId }).sort({ date: -1 }).limit(5);
    
    res.json({
      userId,
      userName: req.session.userName,
      totalTransactions: count,
      recent: recent.map(t => ({
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type,
        balance: t.balance
      }))
    });
  } catch (err) {
    res.json({ error: err.message });
  }
});

app.get("/", (req, res) => {
  res.render("home.ejs");
})

app.get("/dashboard", async (req, res) => {
  let success = req.session.login_success; // Use login_success for dashboard
  let pdf_upload_success = req.session.pdf_upload_success; // Use pdf_upload_success for PDF uploads
  let errorMessage = req.session.errorMessage;
  req.session.login_success = null; // Clear login success message after displaying
  req.session.pdf_upload_success = null; // Clear PDF upload success after displaying
  req.session.errorMessage = null; // Clear error message after displaying
  const id = req.session.userId;
  
  try {
    const result = await analysis(id);
    const safeResult = JSON.parse(JSON.stringify(result));
    
    // Calculate credit score for dashboard
    const transactions = await Transaction.find({ userId: id }).sort({ date: -1 });
    const totalIncome = result.income || 0;
    const totalExpenses = result.expense || 0;
    const creditScore = calculateCreditScore(transactions, totalIncome, totalExpenses);
    const { grade: creditGrade, color: creditGradeColor, emoji: creditEmoji } = getCreditGrade(creditScore);
    
    // Calculate date range for display
    let dateRange = "No transactions";
    if (transactions.length > 0) {
      const dates = transactions.map(t => new Date(t.date));
      const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
      const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
      const formatDate = (date) => date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
      dateRange = `${formatDate(minDate)} to ${formatDate(maxDate)}`;
    }
    
    res.render("dashboard.ejs", { 
      name: req.session.userName, 
      success: pdf_upload_success || success, // Show PDF upload success OR login success
      login_success: success, // Also pass login_success separately for the page to differentiate messages
      errorMessage,
      result: safeResult,
      creditScore,
      creditGrade,
      creditGradeColor,
      creditEmoji,
      dateRange
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating report');
  }
})

// Multer storage configuration - saves to uploads/
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    return cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    return cb(null, `${Date.now()}-${file.originalname}`);
  }
})

const upload = multer({ storage });

// PDF Upload and Processing Route
app.post("/dashboard", upload.single("bank_statement_pdf"), async (req, res) => {
  try {
    const userId = req.session.userId;
    
    if (!userId) {
      req.session.pdf_upload_success = 0;
      return res.redirect("/login");
    }

    if (!req.file) {
      req.session.pdf_upload_success = 0;
      return res.redirect("/dashboard");
    }

    const pdfPath = req.file.path;

    // Create outputs directory if it doesn't exist
    const outputDir = path.join(__dirname, "outputs");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }

    // Output JSON will be in outputs/ directory
    const outputJson = path.join(outputDir, `${Date.now()}_parsed.json`);

    console.log(`[INFO] Processing PDF: ${pdfPath}`);
    console.log(`[INFO] Output will be: ${outputJson}`);

    const python = spawn("python", [path.join(__dirname, "pdf_to_csv.py"), pdfPath, outputJson], {
      cwd: __dirname
    });

    let pythonOutput = "";
    let pythonError = "";

    python.stdout.on("data", (data) => {
      pythonOutput += data.toString();
      console.log("[PYTHON]", data.toString());
    });

    python.stderr.on("data", (data) => {
      pythonError += data.toString();
      console.error("[PYTHON ERROR]", data.toString());
    });

    python.on("close", async (code) => {
      try {
        console.log(`[DEBUG] Python process exited with code: ${code}`);
        console.log(`[DEBUG] Python stdout:`, pythonOutput);
        console.log(`[DEBUG] Python stderr:`, pythonError);
        console.log(`[DEBUG] Current userId: ${userId}`);
        console.log(`[DEBUG] userId type: ${typeof userId}`);
        console.log(`[DEBUG] Checking output file: ${outputJson}`);
        console.log(`[DEBUG] File exists: ${fs.existsSync(outputJson)}`);
        
        // Check if Python script failed
        if (code !== 0) {
          console.error("Python script failed with code:", code);
          console.error("Error output:", pythonError);
          req.session.success = 0;
          
          // Cleanup uploaded PDF
          if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
          
          return res.redirect("/dashboard");
        }

        // Check if output file exists
        if (!fs.existsSync(outputJson)) {
          console.error("PDF parsing failed — no output generated");
          console.error(`Expected file at: ${outputJson}`);
          req.session.success = 0;
          
          // Cleanup uploaded PDF
          if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
          
          return res.redirect("/dashboard");
        }

        // Read parsed data
        const data = JSON.parse(fs.readFileSync(outputJson, "utf8"));

        console.log(`[DEBUG] Raw data from JSON:`, JSON.stringify(data, null, 2));

        // Check if Python script returned an error response
        if (data.error === true) {
          console.log("[ERROR] PDF parsing returned error:", data.message);
          req.session.success = 0;
          req.session.errorMessage = data.message;
          
          // Cleanup files
          if (fs.existsSync(outputJson)) fs.unlinkSync(outputJson);
          if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
          
          return res.redirect("/dashboard");
        }

        if (!data || (Array.isArray(data) && data.length === 0)) {
          console.log("No transactions found in PDF");
          req.session.success = 0;
          req.session.errorMessage = "No transactions found in the PDF. Please upload a valid bank statement.";
          
          // Cleanup files
          if (fs.existsSync(outputJson)) fs.unlinkSync(outputJson);
          if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
          
          return res.redirect("/dashboard");
        }
        
        console.log(`[INFO] Found ${data.length} transactions in PDF`);

        // Get the last transaction for this user to continue balance
        let prevTxn = await Transaction.findOne({ userId }).sort({ date: -1 });
        let runningBalance = prevTxn ? prevTxn.balance : 0;
        
        console.log(`[DEBUG] Previous transaction for user ${userId}:`, prevTxn ? { date: prevTxn.date, balance: prevTxn.balance } : 'None');
        console.log(`[DEBUG] Starting running balance: ${runningBalance}`);

        // Prepare transactions for bulk insert
        const transactionsToInsert = [];

        for (let t of data) {
          console.log(`[DEBUG] Processing transaction:`, t);
          
          try {
            // Skip invalid transactions
            if (!t.date) {
              console.log("[WARN] Skipping transaction without date:", t);
              continue;
            }

            // Parse date from DD/MM/YYYY, DD/MM/YY, or DD-MM-YYYY format
            let parsedDate;
            try {
              // Handle both slash (/) and dash (-) separators
              const separator = t.date.includes('/') ? '/' : '-';
              const [day, month, year] = t.date.split(separator);
              console.log(`[DEBUG] Parsing date: day=${day}, month=${month}, year=${year}`);
              // Handle 2-digit year (18 -> 2018)
              let fullYear = year;
              if (year.length === 2) {
                const yearNum = parseInt(year);
                // If year is 00-30, assume 2000s, otherwise 1900s
                fullYear = yearNum <= 30 ? `20${year}` : `19${year}`;
              }
              
              parsedDate = new Date(`${fullYear}-${month}-${day}`);
              
              if (isNaN(parsedDate.getTime())) {
                console.log("[WARN] Invalid date format:", t.date);
                continue;
              }
              
              console.log(`[DEBUG] Parsed date: ${t.date} -> ${parsedDate.toISOString()}`);
            } catch (dateErr) {
              console.log("[WARN] Date parsing error:", dateErr);
              continue;
            }

            // Handle both old and new format from Python parser
            let amount, type;
            
            if (t.amount !== null && t.amount !== undefined && t.type) {
              // New format: has "amount" and "type" fields
              amount = t.amount;
              type = t.type.toLowerCase() === "credit" ? "Credit" : "Debit";
            } else if (t.deposit !== null && t.deposit !== undefined) {
              // Old format: has "deposit" field
              amount = t.deposit;
              type = "Credit";
            } else if (t.withdrawal !== null && t.withdrawal !== undefined) {
              // Old format: has "withdrawal" field
              amount = t.withdrawal;
              type = "Debit";
            } else {
              console.log("[WARN] Skipping transaction without amount:", t);
              continue;
            }

            console.log(`[DEBUG] Amount: ${amount}, Type: ${type}`);

            // Use balance from PDF (now called "balance" not "closing_balance")
            if (t.balance !== null && t.balance !== undefined) {
              runningBalance = t.balance;
            } else if (t.closing_balance !== null && t.closing_balance !== undefined) {
              runningBalance = t.closing_balance;
            } else {
              runningBalance = type === "Credit" 
                ? runningBalance + amount 
                : runningBalance - amount;
            }

            console.log(`[DEBUG] Running balance: ${runningBalance}`);

            // Categorize the transaction (use "description" not "narration")
            const description = t.description || t.narration || "N/A";
            const category = categorizer.categorize(description, userId);

            console.log(`[DEBUG] Category: ${category}`);

            const transactionObj = {
              userId,
              date: parsedDate,
              description: description,
              amount: Math.abs(amount),
              type,
              balance: runningBalance,
              category: category,
              bank: t.bank || "UNKNOWN",
              confidence: t.confidence || "LOW"
            };

            console.log(`[DEBUG] Transaction object to insert:`, transactionObj);

            transactionsToInsert.push(transactionObj);
            
          } catch (err) {
            console.error("[ERROR] Failed to process transaction:", t, err);
          }
        }

        // Bulk insert transactions
        console.log(`[DEBUG] Total transactions to insert: ${transactionsToInsert.length}`);
        console.log(`[DEBUG] Transactions array:`, JSON.stringify(transactionsToInsert, null, 2));
        
        if (transactionsToInsert.length > 0) {
          try {
            // Check for duplicates: same bank and overlapping dates
            if (transactionsToInsert.length > 0) {
              const bank = transactionsToInsert[0].bank;
              const dates = transactionsToInsert.map(t => t.date);
              const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
              const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
              
              console.log(`[DEBUG] Checking for duplicates - Bank: ${bank}, DateRange: ${minDate.toISOString()} to ${maxDate.toISOString()}`);
              
              // Query for existing transactions with same bank and overlapping dates
              const existingTransactions = await Transaction.findOne({
                userId,
                bank,
                date: {
                  $gte: new Date(minDate.getTime() - 86400000), // 1 day before
                  $lte: new Date(maxDate.getTime() + 86400000)  // 1 day after
                }
              });
              
              if (existingTransactions) {
                console.log(`[WARN] Duplicate statement detected for bank ${bank}`);
                req.session.success = 0;
                req.session.errorMessage = `A statement from ${bank} for the same period has already been uploaded. Please check your existing transactions or upload a statement from a different date range.`;
                
                // Cleanup files
                if (fs.existsSync(outputJson)) fs.unlinkSync(outputJson);
                if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
                
                return res.redirect("/dashboard");
              }
            }

            console.log(`[DEBUG] Attempting to insert ${transactionsToInsert.length} transactions...`);
            const result = await Transaction.insertMany(transactionsToInsert);
            console.log(`[SUCCESS] ${result.length} transactions saved to database`);
            console.log(`[DEBUG] Inserted transaction IDs:`, result.map(r => r._id));
            
            // Verify they were actually saved
            const count = await Transaction.countDocuments({ userId });
            console.log(`[DEBUG] Total transactions in DB for user ${userId}: ${count}`);
            
            req.session.pdf_upload_success = 1; // Set PDF upload success flag
          } catch (insertError) {
            console.error("[ERROR] Failed to insert transactions:", insertError);
            console.error("[ERROR] Error name:", insertError.name);
            console.error("[ERROR] Error message:", insertError.message);
            if (insertError.errors) {
              console.error("[ERROR] Validation errors:", insertError.errors);
            }
            req.session.success = 0;
          }
        } else {
          console.log("[WARN] No valid transactions to insert");
          req.session.success = 0;
        }

        // Cleanup files
        if (fs.existsSync(outputJson)) {
          fs.unlinkSync(outputJson);
          console.log(`[CLEANUP] Deleted ${outputJson}`);
        }
        if (fs.existsSync(pdfPath)) {
          fs.unlinkSync(pdfPath);
          console.log(`[CLEANUP] Deleted ${pdfPath}`);
        }

        res.redirect("/dashboard");

      } catch (err) {
        console.error("Error processing parsed data:", err);
        req.session.success = 0;
        
        // Cleanup files on error
        if (fs.existsSync(outputJson)) fs.unlinkSync(outputJson);
        if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
        
        res.redirect("/dashboard");
      }
    });

  } catch (err) {
    console.error("PDF import failed:", err);
    req.session.success = 0;
    res.redirect("/dashboard");
  }
});

// Signup Routes
app.get("/signup", (req, res) => {
  let error = req.session.errorMessage;
  req.session.errorMessage = null;
  res.render("signup.ejs", { error });
})

app.post("/signup", async (req, res) => {
  try {
    console.log("[SIGNUP] Request body:", req.body);
    const { name, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("signup.ejs", { error: "User already exists" });
    }

    // Hash the password with bcrypt (10 salt rounds)
    console.log("[SIGNUP] Hashing password for:", email);
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("[SIGNUP] Password hashed successfully. Hash starts with:", hashedPassword.substring(0, 20) + "...");
    console.log(name,hashedPassword,email)
    let newUser = new User({
      name,
      password: hashedPassword,
      email,
      created_at: new Date()
    });
    
    console.log("[SIGNUP] Saving user:", { name, email, passwordLength: hashedPassword.length });
    await newUser.save();
    console.log("[SIGNUP] New user created with ID:", newUser._id);
    
    req.session.signup_success = 1; // Flag for signup success
    res.redirect("/login");
  } catch (err) {
    console.error("[SIGNUP ERROR]", err);
    res.render("signup.ejs", { error: "Signup failed" });
  }
})

// Login Routes
app.get("/login", (req, res) => {
  let signup_success = req.session.signup_success;
  req.session.signup_success = null; // Clear after displaying
  res.render("login.ejs", { success: signup_success, incorrect: null });
})

app.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;
    
    const user = await User.findOne({ email });
    
    if (user != null) {
      // Compare the provided password with the hashed password in database
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (isPasswordValid) {
        req.session.userId = user._id;
        req.session.userName = user.name;
        req.session.login_success = 1; // Set login success flag
        res.redirect(`/dashboard`);
      } else {
        res.render("login.ejs", { success: null, incorrect: "Incorrect Password Try Again", email });
      }
    } else {
      res.render("login.ejs", { success: null, incorrect: "User Not Found! Try Again!" });
    }
  } catch (err) {
    console.error(err);
    res.render("login.ejs", { success: null, incorrect: "Login failed" });
  }
})

// Logout Route
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.redirect("/dashboard");
    }
    res.redirect("/");
  });
})

// Reports Route
app.get("/reports", async (req, res) => {
  const id = req.session.userId;
  
  try {
    const result = await analysis(id);
    const safeResult = JSON.parse(JSON.stringify(result));
    
    // Calculate credit score for reports
    const transactions = await Transaction.find({ userId: id }).sort({ date: -1 });
    const totalIncome = result.income || 0;
    const totalExpenses = result.expense || 0;
    const creditScore = calculateCreditScore(transactions, totalIncome, totalExpenses);
    const { grade: creditGrade, color: creditGradeColor, emoji: creditEmoji } = getCreditGrade(creditScore);
    
    // Calculate date range for display
    let dateRange = "No transactions";
    if (transactions.length > 0) {
      const dates = transactions.map(t => new Date(t.date));
      const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
      const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
      const formatDate = (date) => date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
      dateRange = `${formatDate(minDate)} to ${formatDate(maxDate)}`;
    }
    
    res.render("report.ejs", { 
      result: safeResult,
      creditScore,
      creditGrade,
      creditGradeColor,
      creditEmoji,
      dateRange
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating report');
  }
});

// Transactions Routes
 app.get("/transactions",async (req,res)=>{
   const id= req.session.userId;
   const name= req.session.userName;
   const result = await analysis(id);
   const safeResult=JSON.parse(JSON.stringify(result));
    try{
     Transaction.find({userId: id}).sort({ date: 1 })
     .then((reslts)=>{
       // Calculate date range for display
       let dateRange = "No transactions";
       if (reslts.length > 0) {
         const dates = reslts.map(t => new Date(t.date));
         const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
         const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
         const formatDate = (date) => date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
         dateRange = `${formatDate(minDate)} to ${formatDate(maxDate)}`;
       }
       // console.log(reslts)
       res.render("transaction.ejs",{name,transactions: reslts,results : safeResult, dateRange});
     })
    }
    catch(err){
     console.log(err);
     res.status(500).send("Error finding Transactions")
    }
 })
 
 app.post("/transactions",async (req,res)=>{
   const {date,description,category,amount,type}=req.body;
   const userId=req.session.userId;
 
    const prevTransaction = await Transaction.findOne({
     userId,
     date: { $lte: date }
   }).sort({ date: -1 });
 
     let prevBalance = prevTransaction ? prevTransaction.balance : 0;
 
     let newBalance =
     type === "credit"
       ? prevBalance + Number(amount)
       : prevBalance - Number(amount);
 
 
   let tran= new Transaction({
     date:date,
     description:description,
     category:category,
     amount:amount,
     type:type,
     userId:userId
   })
 
   await tran.save();
   const futureTransactions = await Transaction.find({
     userId,
     date: { $gt: date }
   }).sort({ date: 1 });
 
   let runningBalance = newBalance;
 
   for (let tx of futureTransactions) {
     runningBalance =
       tx.type === "credit"
         ? runningBalance + tx.amount
         : runningBalance - tx.amount;
 
     tx.balance = runningBalance;
     await tx.save();
   }
   res.redirect('/transactions');
 })

// Insights Route
app.get("/insights", async (req, res) => {
  try {
    const id = req.session.userId;
    const name = req.session.userName;
    
    const transactions = await Transaction.find({ userId: id }).sort({ date: -1 });
    const result = await analysis(id);

    if (!transactions || transactions.length === 0) {
      return res.render("insights.ejs", {
        name,
        data: {
          totalIncome: 0,
          totalExpenses: 0,
          savingsRate: 0,
          topSpendingCategory: "N/A",
          topSpendingAmount: 0,
          avgTransaction: 0,
          totalTransactions: 0,
          dailyBurnRate: 0,
          maxTransaction: 0,
          maxTransactionCategory: "N/A",
          primaryBank: "N/A",
          primaryBankCount: 0,
          incomeToExpenseRatio: 0,
          monthlyTrend: "stable",
          monthlySavingsPotential: 0
        }
      });
    }

    // Calculate insights
    const totalIncome = result.income || 0;
    const totalExpenses = result.expense || 0;
    const totalTransactions = transactions.length;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0;
    
    // Average transaction
    const avgTransaction = totalTransactions > 0 ? Math.round((totalIncome + totalExpenses) / totalTransactions) : 0;
    
    // Daily burn rate
    const dateRange = transactions.length > 1 ? 
      (new Date(transactions[0].date) - new Date(transactions[transactions.length - 1].date)) / (1000 * 60 * 60 * 24) : 1;
    const dailyBurnRate = Math.round(totalExpenses / Math.max(dateRange, 1));
    
    // Top spending category - calculate from transactions directly
    const categorySpending = {};
    transactions.forEach(tx => {
      if (tx.type === "Debit") {
        const cat = tx.category || "Others";
        categorySpending[cat] = (categorySpending[cat] || 0) + tx.amount;
      }
    });
    
    let topSpendingCategory = "N/A";
    let topSpendingAmount = 0;
    
    if (Object.keys(categorySpending).length > 0) {
      const topEntry = Object.entries(categorySpending).reduce((a, b) => b[1] > a[1] ? b : a);
      topSpendingCategory = topEntry[0];
      topSpendingAmount = topEntry[1];
    }
    
    // Max transaction
    const maxTransaction = transactions.reduce((max, tx) => tx.amount > max.amount ? tx : max, transactions[0]);
    const maxTransactionAmount = maxTransaction?.amount || 0;
    const maxTransactionCategory = maxTransaction?.category || "N/A";
    
    // Primary bank
    const bankCounts = {};
    transactions.forEach(tx => {
      const bank = tx.bank || "N/A";
      bankCounts[bank] = (bankCounts[bank] || 0) + 1;
    });
    const primaryBank = Object.entries(bankCounts).length > 0
      ? Object.entries(bankCounts).reduce((a, b) => b[1] > a[1] ? b : a)
      : ["N/A", 0];
    
    // Income to expense ratio
    const incomeToExpenseRatio = totalExpenses > 0 ? (totalIncome / totalExpenses).toFixed(2) : 0;
    
    // Monthly trend (simple: compare first half vs second half)
    const midpoint = Math.floor(transactions.length / 2);
    const firstHalf = transactions.slice(0, midpoint).reduce((sum, tx) => sum + (tx.type === "Debit" ? tx.amount : 0), 0);
    const secondHalf = transactions.slice(midpoint).reduce((sum, tx) => sum + (tx.type === "Debit" ? tx.amount : 0), 0);
    let monthlyTrend = "stable";
    if (secondHalf > firstHalf * 1.1) monthlyTrend = "increasing";
    else if (secondHalf < firstHalf * 0.9) monthlyTrend = "decreasing";
    
    // Monthly savings potential
    const monthlySavingsPotential = topSpendingAmount > 0 ? Math.round(topSpendingAmount * 0.2) : 0;
    
    // Calculate credit score
    const creditScore = calculateCreditScore(transactions, totalIncome, totalExpenses);
    const { grade: creditGrade, color: creditGradeColor, emoji: creditEmoji } = getCreditGrade(creditScore);

    // Calculate date range for display
    let dateRangeDisplay = "No transactions";
    if (transactions.length > 0) {
      const dates = transactions.map(t => new Date(t.date));
      const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
      const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
      const formatDate = (date) => date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
      dateRangeDisplay = `${formatDate(minDate)} to ${formatDate(maxDate)}`;
    }

    const data = {
      totalIncome,
      totalExpenses,
      savingsRate,
      topSpendingCategory,
      topSpendingAmount,
      avgTransaction,
      totalTransactions,
      dailyBurnRate,
      maxTransaction: maxTransactionAmount,
      maxTransactionCategory,
      primaryBank: primaryBank[0],
      primaryBankCount: primaryBank[1] || 0,
      incomeToExpenseRatio,
      monthlyTrend,
      monthlySavingsPotential,
      creditScore,
      creditGrade,
      creditGradeColor,
      creditEmoji
    };

    res.render("insights.ejs", { name, data, dateRange: dateRangeDisplay });
  } catch (error) {
    console.log("Insights error:", error);
    res.status(500).send("Error generating insights");
  }
});

// New Dashboard Route
app.get("/newDashboard", async (req, res) => {
  let success = req.session.success;
  const id = req.session.userId;
  
  try {
    const result = await analysis(id);
    const safeResult = JSON.parse(JSON.stringify(result));
    res.render("dashboardnew.ejs", { name: req.session.userName, success, result: safeResult });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating report');
  }
})

// Delete Transaction Route
app.post("/delete-transaction", async (req, res) => {
  try {
    const userId = req.session.userId;
    const { date, description } = req.body;

    // Parse date to match format
    const txnDate = new Date(date);
    
    // Find the transaction to be deleted
    const txnToDelete = await Transaction.findOne({
      userId: userId,
      date: txnDate,
      description: description
    });

    if (!txnToDelete) {
      return res.json({ success: false, message: "Transaction not found" });
    }

    // Get the amount and type of deleted transaction
    const deletedAmount = txnToDelete.amount;
    const deletedType = txnToDelete.type;

    // Delete the transaction
    await Transaction.findOneAndDelete({
      userId: userId,
      date: txnDate,
      description: description
    });

    // Recalculate balances for all subsequent transactions
    const allTransactions = await Transaction.find({ userId: userId }).sort({ date: 1 });
    
    if (allTransactions.length > 0) {
      // Recalculate balance for each transaction
      let runningBalance = 0;
      
      for (let txn of allTransactions) {
        if (txn.type === "Credit") {
          runningBalance += txn.amount;
        } else if (txn.type === "Debit") {
          runningBalance -= txn.amount;
        }
        
        // Update the balance in database
        await Transaction.findByIdAndUpdate(txn._id, { balance: runningBalance });
      }
    }

    res.json({ success: true, message: "Transaction deleted successfully and balances updated" });
  } catch (err) {
    console.error("Error deleting transaction:", err);
    res.json({ success: false, message: "Error deleting transaction" });
  }
});

// Edit Transaction Route
app.post("/edit-transaction", async (req, res) => {
  try {
    const userId = req.session.userId;
    const { date, description, category, bank, amount, type } = req.body;

    // Parse date
    const txnDate = new Date(date);

    // Find the transaction and get the old description to match
    const oldDescription = req.session.editingDescription;
    
    // Update the transaction
    const result = await Transaction.findOneAndUpdate(
      {
        userId: userId,
        date: txnDate,
        description: description // Using new description since we edit it
      },
      {
        description: description,
        category: category.charAt(0).toUpperCase() + category.slice(1),
        bank: bank.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
        amount: parseFloat(amount),
        type: type
      },
      { new: true }
    );

    if (result) {
      res.redirect("/transactions");
    } else {
      res.redirect("/transactions?error=Transaction not found");
    }
  } catch (err) {
    console.error("Error updating transaction:", err);
    res.redirect("/transactions?error=Error updating transaction");
  }
});

// Start Server
app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
})