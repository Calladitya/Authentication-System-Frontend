const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
username: {
type: String,
trim: true,
maxlength: 80,
required: [true, "Username is required"],
unique: true
},
email: {
type: String,
lowercase: true,
trim: true,
required: [true, "Email is required"],
unique: [true, "Email must be unique"],
},
password: {
type: String,
required: [true, "Password is required"],
select: true
},
verified:{
type:Boolean,
default:false
}
});

const UserModel = mongoose.model("User", UserSchema);

module.exports = UserModel;
