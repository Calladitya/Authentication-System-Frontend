const mongoose = require('mongoose')

const Otpschema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    otpHash:{
        type:String,
        required:true,  
    },
    expiresAt:{
        type:Date,
        required:true,
    },

},{
    timestamps:true
})

const OtpModel = mongoose.model("Otp",Otpschema)

module.exports = OtpModel