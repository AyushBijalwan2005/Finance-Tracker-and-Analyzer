const express=require("express");
const multer=require("multer");
const app=express();
const mongoose= require("mongoose");
const path=require("path");
const User= require("./models/user.js");
const { parseBankStatement, BankStatementParser }=require("./pdfParse.js");
const Transaction=require("./models/transaction.js");
const session = require("express-session");
const inferCategory=require("./categorisation.js");
const TransactionCategorizer = require('./category-engine');
const analysis= require('./analysis2.js');
const { calculateCreditScore, getCreditGrade } = require('./creditScoreCalculator');
const bcrypt = require("bcryptjs");

let categorizer= new TransactionCategorizer();

const port =8080;

app.set("view engine ","views");
app.set("views",path.join(__dirname,"/views"));

app.use(express.static("public/css"))
app.use(express.static(path.join(__dirname,"public/css")));

app.use(express.static("public/js"))
app.use(express.static(path.join(__dirname,"public/js")));

app.use(express.urlencoded({extended:true}));
app.use(express.json());
//Sessions
app.use(
  session({
      secret:"finance-tracker-secret",
      resave:false,
      saveUnintialized:false,
      cookie:{secure:false}
})
)
//Python Connection
// const { execFile } = require("child_process");
// const path = require("path");

function extractPdfData(pdfPath) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, "pdf_to_csv.py");
    const outputCsv = pdfPath.replace("uploads", "outputs").replace(".pdf", ".csv");
    execFile(
      "python",
      [pythonScript, pdfPath, outputCsv],
      (error, stdout, stderr) => {
        if (error) {
          reject(stderr || error);
        } else {
          resolve(stdout); // Python finished successfully
        }
      }
    );
  });
}
//mongoose
main()
.then(()=>{
    console.log("Connection Successfull")
})
.catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/finance_tracker');
  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}
// const user1=new User({
//     name :"Ayush",
//     email:"ayush@gamil.com",
//     password:"Ayush123",
//     created_at:new Date()
// })
// user1.save()
// .then((res)=>{
//     console.log(res)
// })
// .catch((err)=>{
//     console.log(err)
// });

app.get("/",(req,res)=>{
    res.render("home.ejs");
})
app.get("/dashboard",async (req,res)=>{
    let success= req.session.success;
     const id= req.session.userId;
        // Correct usage
try {
    const result = await analysis(id);
    // console.log(result.income); // Total income
    // console.log(result.expense);
    // console.log(result.creditArr);
    // console.log(result.debitArr); // Category breakdown
    const safeResult=JSON.parse(JSON.stringify(result));
    
    // Calculate credit score for dashboard
    const transactions = await Transaction.find({ userId: id }).sort({ date: -1 });
    const totalIncome = result.income || 0;
    const totalExpenses = result.expense || 0;
    const creditScore = calculateCreditScore(transactions, totalIncome, totalExpenses);
    const { grade: creditGrade, color: creditGradeColor, emoji: creditEmoji } = getCreditGrade(creditScore);
    
    res.render("dashboard.ejs",{
      name: req.session.userName,
      success,
      result: safeResult,
      creditScore,
      creditGrade,
      creditGradeColor,
      creditEmoji
    });
} catch (error) {
      res.status(500).send('Error generating report');
}
})
// const upload= multer({dest :"uploads/"})
const storage= multer.diskStorage({
    destination:function (req, file, cb){
        return cb(null,"./uploads")
    },
    filename:function (req, file, cb){
        return cb(null,`${Date.now()}-${file.originalname}`)
    }
})
const fs= require("fs");
const csv=require("csv-parser");
const { json } = require("stream/consumers");
function cleanAmount(value) {
   if (!value || value === "-" || value === "") return 0;
    return Number(value.replace(/[₹,]/g, ""));
   }
function importCSVToDB(csvPath,Id) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(csvPath)) {
      return reject("CSV file not found");
    }

    const transactions = [];

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on("data", (row) => {
      const {
          Category,
          Date: txnDate,
          Narration,
          "Debit (?)": Debit,
          "Credit (?)": Credit,
          "Balance (?)": Balance,
        } = row;
         const finalCategory = Category && Category.trim() !== ""? Category: categorizer.categorize(Narration,Id);
        if(Category){
        if (!txnDate || finalCategory === "-" || finalCategory.includes("Balance")) return;
        }

        const debit = cleanAmount(Debit);
        const credit = cleanAmount(Credit);

        if (debit === 0 && credit === 0) return;

        transactions.push({
          date: new Date(txnDate.split("/").reverse().join("-")),
          description: Narration,
          category:finalCategory,
          amount: credit > 0 ? credit : debit,
          type: credit > 0 ? "Credit" : "Debit",
          balance: cleanAmount(Balance),
          userId:Id,
        });
      })
      .on("end", async () => {
        try {
          if (transactions.length === 0) {
            console.log("No transactions found in CSV");
            return resolve(0);
          }

          await Transaction.insertMany(transactions);
          resolve(transactions.length);
        } catch (err) {
          reject(err);
        }
      })
      .on("error", reject);
  });
}

const upload = multer({ storage });
app.post("/", upload.single("bank_statement_pdf"), async (req, res) => {
    console.log("[ERROR] Root upload endpoint should not be used. Use /dashboard instead.");
    if (req.file) {
      fs.unlinkSync(req.file.path); // Clean up
    }
    res.redirect("/dashboard");
  })
app.post("/dashboard", upload.single("bank_statement_pdf"), async (req, res) => {
  console.log("[WARNING] Using legacy index.js - this will not save transactions. Please use index2.js instead.");
  if (req.file) {
    fs.unlinkSync(req.file.path); // Clean up uploaded file
  }
  req.session.success = 0;
  return res.redirect("/dashboard");
});


app.get("/signup",(req,res)=>{
    res.render("signup.ejs");
})
app.post("/signup", async (req,res)=>{
    try {
        console.log(req.body)
        const {name,email,password}=req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render("signup.ejs", { error: "User already exists" });
        }
        
        // Hash the password with bcrypt (10 salt rounds)
        const hashedPassword = await bcrypt.hash(password, 10);
        
        let newUser=new User({
            name,
            password: hashedPassword,
            email,
            created_at: new Date()
        })
        await newUser.save();
        console.log("New user created:", newUser);
        
        req.session.success=1;
        res.redirect("/login");
    } catch(err){
        console.error(err);
        res.render("signup.ejs", { error: "Signup failed" });
    }
})
app.get("/login",(req,res)=>{
    res.render("login.ejs",{success:req.session.success,incorrect:null});
})
app.post("/login", async (req,res)=>{
    try {
        let {email,password} =req.body;
        const user = await User.findOne({email});
        
        if(user!=null){
            // Compare the provided password with the hashed password in database
            const isPasswordValid = await bcrypt.compare(password, user.password);
            
            if(isPasswordValid){ 
              req.session.userId = user._id;
              req.session.userName = user.name;
               res.redirect(`/dashboard`);
            }
            else{
               res.render("login.ejs",{success:null,incorrect : "Incorrect Password Try Again",email})
            }
        }
        else{
             res.render("login.ejs",{success:null,incorrect : "User Not Found ! Try Again !!!"})
        }
    }
    catch(err){
        console.log(err)
    }
})
app.get("/reports",async (req,res)=>{
     const id= req.session.userId;
     console.log(id)
        // Correct usage
try {
    const result = await analysis(id);
    // console.log(result.income); // Total income
    // console.log(result.expense);
    // console.log(result.creditArr);
    // console.log(result.debitArr); // Category breakdown
    const safeResult=JSON.parse(JSON.stringify(result));
    
    // Calculate credit score for reports
    const transactions = await Transaction.find({ userId: id }).sort({ date: -1 });
    const totalIncome = result.income || 0;
    const totalExpenses = result.expense || 0;
    const creditScore = calculateCreditScore(transactions, totalIncome, totalExpenses);
    const { grade: creditGrade, color: creditGradeColor, emoji: creditEmoji } = getCreditGrade(creditScore);
    
    res.render("report.ejs",{
      result:safeResult,
      creditScore,
      creditGrade,
      creditGradeColor,
      creditEmoji
    });
} catch (error) {
      res.status(500).send('Error generating report');
}

});
app.get("/transactions",async (req,res)=>{
  const id= req.session.userId;
  const name= req.session.userName;
  const result = await analysis(id);
  const safeResult=JSON.parse(JSON.stringify(result));
   try{
    Transaction.find({userId: id})
    .then((reslts)=>{
      // console.log(reslts)
      res.render("transaction.ejs",{name,transactions: reslts,results : safeResult});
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

    res.render("insights.ejs", { name, data });
  } catch (error) {
    console.log("Insights error:", error);
    res.status(500).send("Error generating insights");
  }
});

app.get("/newDashboard",async (req,res)=>{
  let success= req.session.success;
     const id= req.session.userId;
        // Correct usage
try {
    const result = await analysis(id);
    // console.log(result.income); // Total income
    // console.log(result.expense);
    // console.log(result.creditArr);
    // console.log(result.debitArr); // Category breakdown
    const safeResult=JSON.parse(JSON.stringify(result));
    res.render("dashboardnew.ejs",{name :req.session.userName,success,result:safeResult});
} catch (error) {
      res.status(500).send('Error generating report');
}
})
app.listen(port,()=>{
    console.log(`App is listening on port ${port}`);
})