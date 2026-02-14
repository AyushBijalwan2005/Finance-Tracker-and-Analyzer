const mongoose= require("mongoose");
const Transaction=require("./models/transaction.js");
main()
.then(()=>{
    console.log("Connection Successfull")
})
.catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/finance_tracker');
  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

const id= new mongoose.Types.ObjectId("6951503e515034f172be9230")
// Transaction.find({userId:id})
// .then((res)=>{
//     console.log(res)
//     let expense=0;
//     let profit=0;
//     for(let i=0;i< res.length;i++){
//         if(res[i].type=="Credit"){
//             profit+=res[i].amount;
//             console.log(res[i].category) 
//         }
//         else{
//             expense+=res[i].amount;
//             console.log(res[i].category)
//         }
//     }
//     console.log(profit,expense);
// })
// .catch((err)=>{
//     console.log(err)
// })


// Transaction.find({userId:id})
// .then((res)=>{
//     let categoryTotal={};

//     let totalIncome=0;
//     let totalExpense=0;

//     for(let txn of res){
//         const category=txn.category || "Others"

//         if(!categoryTotal[category]){
//             categoryTotal[category]={
//                 income:0,
//                 expense:0
//             }
//         };
//         if(txn.type=="Credit"){
//             categoryTotal[category].income+=txn.amount;
//             totalIncome+=txn.amount
//         }
//         else{
//             categoryTotal[category].expense+=txn.amount;
//             totalExpense+=txn.amount
//         }
//     }
//     console.log("Category breakdown:", categoryTotal);
//     // console.log("Total Income:", totalIncome);
//     // console.log("Total Expense:", totalExpense);
// })
// .catch((err)=>{
//     console.log(err)
// })
// Transaction.find()
// .then((res)=>{
//      for(let el of res){
//         console.log(el.category)
//      }
// })

Transaction.aggregate([
  { $match: { userId: id } },
  {
    $group: {
      _id: {
        category: "$category",
        type: "$type"
      },
      total: { $sum: "$amount"}
    }
  }
])
.then((result)=>{
   let creditArr=[];
   let debitArr=[];
   for(let el of result){
    if(el._id.type=="Credit") creditArr.push(el);
    else debitArr.push(el);
   }
   let income=0;
   let expense=0;

   for(let r of result){
    if(r._id.type=="Credit") income+=r.total
    else expense+=r.total;
   }
   console.log(`Total Income :  ${income}`)
   console.log(`Total Expense :  ${expense}`)
   console.log(debitArr)
   console.log(creditArr);
})
.catch((err)=>{
    console.log(err)
})
module.exports={income,expense,debitArr,CreditArr}