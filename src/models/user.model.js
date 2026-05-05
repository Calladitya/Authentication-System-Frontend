const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
username: {
type: String,
required: [true, "Username is required"],
unique: true
},
email: {
type: String,
required: [true, "Email is required"],
unique: [true, "Email must be unique"],
},
password: {
type: String,
required: [true, "Password is required"],
match: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/
},
verified:{
type:Boolean,
default:false
}
});

const UserModel = mongoose.model("User", UserSchema);

module.exports = UserModel;
