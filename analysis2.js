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

// async function analysis(userid){
//     const id= new mongoose.Types.ObjectId(userid);
//     Transaction.aggregate([
//       { $match: { userId: id } },
//       {
//         $group: {
//           _id: {
//             category: "$category",
//             type: "$type"
//           },
//           total: { $sum: "$amount"}
//         }
//       }
//     ])
//     .then((result)=>{
//        const creditArr=[];
//        const debitArr=[];
//        for(let el of result){
//         if(el._id.type=="Credit") creditArr.push(el);
//         else debitArr.push(el);
//        }
//        let income=0;
//        let  expense=0;
    
//        for(let r of result){
//         if(r._id.type=="Credit") income+=r.total
//         else expense+=r.total;
//        }
//       //  console.log(`Total Income :  ${income}`)
//       //  console.log(`Total Expense :  ${expense}`)
//       //  console.log(debitArr)
//       //  console.log(creditArr);
//        return {income,expense,debitArr,creditArr};
//     })
//     .catch((err)=>{
//         console.log(err)
//         return err;
//     })
 
// }

async function analysis(userid) {
    try {
        const id = new mongoose.Types.ObjectId(userid);
        
        const result = await Transaction.aggregate([
            { $match: { userId: id } },
            {
                $group: {
                    _id: {
                        category: "$category",
                        type: "$type"
                    },
                    total: { $sum: "$amount" }
                }
            }
        ]);

        // Single pass processing - much more efficient
        const creditArr = [];
        const debitArr = [];
        let income = 0;
        let expense = 0;

        for (let el of result) {
            if (el._id.type === "Credit") {
                creditArr.push(el);
                income += el.total;
            } else {
                debitArr.push(el);
                expense += el.total;
            }
        }

        return { income, expense, debitArr, creditArr };
    } catch (err) {
        console.error('Analysis error:', err);
        throw new Error(`Analysis failed: ${err.message}`);
    }
}

module.exports=analysis;