const mongoose=require("mongoose");

const transactionSchema= new mongoose.Schema({
    date:Date,
    description:String,
    category:{
        type:String,
        default:"Others"
    },
    amount:Number,
    type:{
       type:String,
       enum:["Credit","Debit"] 
    },
    balance:Number,
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    bank: String,        // ADD THIS if missing
    confidence: String
});

const Transaction= new mongoose.model("Transaction",transactionSchema);
module.exports=Transaction;