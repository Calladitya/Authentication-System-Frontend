 const UserModel = require("../models/user.model")//user model ko import kiya h taki user se related operations perform kar sake jaise ki user create karna, user find karna, user update karna etc
 const jwt = require('jsonwebtoken');//jwt ko import kiya h taki access token aur refresh token generate kar sake aur unko verify kar sake
 const cookieParser = require("cookie-parser");//cookie-parser ko import kiya h taki cookies ko parse kar sake aur unko set kar sake response me aur request me se cookies ko read kar sake
 const bcrypt = require('bcryptjs');//
 const sessionModel = require("../models/session.model");
 const {sendEmail} = require("../service/email.service")
 const {generateOtp,getOtpHtml} = require("../utils/utils")
 const OtpModel = require("../models/otp.model")    

async function register(req, res) {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const isAlreadyExists = await UserModel.findOne({
            $or: [{ username }, { email }]
        });

        if (isAlreadyExists) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const newUser = await UserModel.create({
            username,
            email,
            password: hash
        });

        // const refreshToken = jwt.sign(
        // { id: newUser._id },
        // process.env.JWT_SECRET,
        // { expiresIn: "7d" }
        // );

        // const refreshTokenhash = await bcrypt.hash(refreshToken,10)
        // console.log("refresh token hash", refreshTokenhash)
        // const session = await sessionModel.create({
        //     userId:newUser._id,
        //     refreshToken: refreshTokenhash,
        //     ip:req.ip,
        //     userAgent:req.headers["user-agent","host"]
        // })
        // console.log("userAgent", req.headers["user-agent"])
        // console.log("host", req.headers["host"])

        // console.log("refresh token", refreshToken);

        // const accessToken = jwt.sign(
        // { id: newUser._id ,
        //  sessionId: session._id},
        // process.env.JWT_SECRET,
        // { expiresIn: "15m" }
        // );
        // console.log("access token", accessToken);

        // res.cookie("refreshToken", refreshToken, {
        // httpOnly: true,
        // secure: false, // ✅ IMPORTANT for localhost
        // sameSite: "strict",
        // maxAge: 7 * 24 * 60 * 60 * 1000
        // });

        // ✅ OTP generation
        const otp = generateOtp();
        const Html = getOtpHtml(otp);

        const otpHash = await bcrypt.hash(otp, 10);

        // ✅ Save OTP with hash + expiry
        await OtpModel.create({
            email,
            user: newUser._id,
            otpHash,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 min expiry
        });

        // ✅ Send email (use HTML)
        await sendEmail(email, "Verify your email",`Your OTP is: ${otp}`, Html);

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                verified: newUser.verified
            },
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "All fields are required",//400 bad request ka status code use kiya h kyuki client se required fields missing hai
    });
  }

  // 🔍 Find user
  const user = await UserModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",//400 bad request ka status code use kiya h kyuki email ya password invalid hai  
    });
  }
   if(!user.verified){//otp verify krne ke baad hi login kr payega user agr verified nhi h to login nhi kar payega
    return res.status(400).json({
        message:"Please verify your email before logging in"
    })
   }
  //
  const ispasswordMatch = await bcrypt.compare(password, user.password);

  if (!ispasswordMatch) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  // 
  const refreshtoken = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  // 
  const refreshTokenHash = await bcrypt.hash(refreshtoken, 10);

  // 
  const session = await sessionModel.create({
    userId: user._id,
    refreshToken: refreshTokenHash,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });

  //
  const accessToken = jwt.sign(
    { id: user._id, sessionId: session._id },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  // 
  res.cookie("refreshToken", refreshtoken, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    message: "Logged in successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    accessToken,
  });
}

 async function getMe(req,res){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if(!token){
        return res.status(401).json({
            message:"Unauthorized",
        })
    }
    if(token){
        try{
            const decoded = jwt.verify(token,process.env.JWT_SECRET)
            const user = await UserModel.findById(decoded.id).select("-password")
            console.log(user)
            return res.status(200).json({
                message:"User found",
                user, 
                token
            })

        }
        catch(err){
            return res.status(401).json({
                message:"Unauthorized",
            })}
    }
  }
//iska logic ye h ki jb bhi access token expire hot jaata h tb refreshtoken call ho or naya access token bn jjaye taki user ko baar baar login na karna pade or security bhi badh jaaye kyuki access token ka expiry time kam hota h or refresh token ka expiry time jyada hota h to isse kya hoga ki agar access token expire ho jaata h tb refresh token se naya access token generate ho jaayega or agar refresh token bhi expire ho jaata h tb user ko dobara login karna padega taki naya refresh token aur access token dono generate ho jaaye
//  async function refreshToken(req,res){
//     const refreshToken = req.cookies.refreshToken;

//     if(!refreshToken){
//         return res.status(401).json({
//             message:"refresh token not found, login again",
//         })
//     }

//     const decoded = jwt.verify(refreshToken,process.env.JWT_SECRET)//yaha  pe verify ho raha h ki refresh token valid bhi ya nhi agr valid ho jaaata h tb hm usko decoded ke under daal denge or uske  baad accestoken us decoded id mtlb us id ka jo user h uske liye vapas se access token banayege 

//    const refreshTokenhash = await bcrypt.hash(refreshToken,10)
//    const session =await sessionModel.findOne({
//     refreshTokenhash,
//     revoked:false
//    })

//    if(!session){
//     return res.status(401).json({
//         message:"invalid refresh token"
//     })
// }

//    const accessToken = jwt.sign({
//     id:decoded.id
//    },process.env.JWT_SECRET,{
//     expiresIn:"15m"
//    })
// //yaha pe hm refresh token ko vapas se sign kar ke naya refresh token bana denge taki purana refresh token expire ho jaaye or security badh jaaye ekdum usi time pe jab access token expire ho jaaye or naya access token generate ho jaaye taki user ko baar baar login na karna pade
//    const refreshTokenNew = jwt.sign({
//     id:decoded.id
//    },process.env.JWT_SECRET,{
//     expiresIn:"7d"
//    })

//   const refreshTokenHash = await bcrypt.hash(refreshTokenNew,10)
//   session.refreshToken = refreshTokenHash;
//   await session.save();

//    res.cookie("refreshToken", refreshTokenNew, {
//     httpOnly: true,
//     secure: false, // ✅ IMPORTANT for localhost
//     sameSite: "strict",
//     maxAge: 7 * 24 * 60 * 60 * 1000
//    })

//    res.status(200).json({
//     message:"Access token refreshed successfully",
//     accessToken
//    })
//   }

async function refreshToken(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "refresh token not found, login again",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        message: "invalid or expired refresh token",
      });
    }

    // 🔍 Find matching session (your flow)
    const sessions = await sessionModel.find({ revoked: false });

    let session = null;

    for (let s of sessions) {
      const isMatch = await bcrypt.compare(refreshToken, s.refreshToken);

      if (isMatch) {
        session = s;
        break;
      }
    }

    // ❌ No session found
    if (!session) {
      return res.status(401).json({
        message: "invalid refresh token",
      });
    }

    // 🔐 EXTRA SECURITY: check revoked again (safe side)
    if (session.revoked) {
      return res.status(401).json({
        message: "session revoked",
      });
    }

    // 🔐 Token reuse detection (VERY IMPORTANT)
    const isStillValid = await bcrypt.compare(refreshToken, session.refreshToken);

    if (!isStillValid) {
      await sessionModel.updateMany(
        { userId: session.userId },
        { revoked: true }
      );

      return res.status(403).json({
        message: "token reuse detected",
      });
    }

    // 🔐 New access token
    const accessToken = jwt.sign(
      { id: decoded.id, sessionId: session._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // 🔄 Rotate refresh token
    const refreshTokenNew = jwt.sign(
      { id: decoded.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const refreshTokenHash = await bcrypt.hash(refreshTokenNew, 10);

    session.refreshToken = refreshTokenHash;
    await session.save();

    // 🍪 Set new cookie
    res.cookie("refreshToken", refreshTokenNew, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Access token refreshed successfully",
      accessToken,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "server error",
    });
  }
}
//  async function Logout(req,res){
//     const refreshtoken = req.cookies.refreshToken;

//     if(!refreshtoken){
//         return res.status(401).json({
//             message:"refresh token not found, login again",
//         })
//     }

//     const refreshTokenhash = await bcrypt.hash(refreshtoken,10)
//     // await sessionModel.findOneAndUpdate({refreshToken:refreshTokenhash,revoked:false},{revoked:true})
//     // res.clearCookie("refreshToken")
//     // return res.status(200).json({
//     //     message:"Logged out successfully"
//     // })
//     const session = await sessionModel.findOne({refreshTokenHash,revoked:false})

//     if(!session){
//         return res.status(401).json({
//             message:"invalid refresh token"
//         })
//     }

//     session.revoked = true;
//     await session.save();

//     res.clearCookie("refreshToken")

//     return res.status(200).json({
//         message:"Logged out successfully"
//     })
//  } 

async function Logout(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "refresh token not found, login again",
      });
    }

    // 🔍 Find session (same flow as refresh)
    const sessions = await sessionModel.find({ revoked: false });

    let session = null;

    for (let s of sessions) {
      const isMatch = await bcrypt.compare(refreshToken, s.refreshToken);

      if (isMatch) {
        session = s;
        break;
      }
    }

    if (!session) {
      return res.status(401).json({
        message: "invalid refresh token",
      });
    }

    // 🔐 Revoke session
    session.revoked = true;
    await session.save();

    // 🍪 Clear cookie
    res.clearCookie("refreshToken");

    return res.status(200).json({
      message: "Logged out successfully",
    });

  } catch (err) {
    return res.status(500).json({
      message: "server error",
    });
  }
}
// iska logic ye h ki jb bhi user logout karega tb uska refresh token revoke ho jaayega taki agar koi uska refresh token le bhi
async function LogoutAllSessions(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found, login again",
            });
        }

        // Verify token safely
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                message: "Invalid or expired token",
            });
        }

        // Revoke all sessions
        await sessionModel.updateMany(
            {
                user: decoded.id,
                revoked: false,
            },
            {
                $set: { revoked: true },
            }
        );

        // Clear cookie
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
        });

        return res.status(200).json({
            message: "Logged out from all sessions successfully",
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
async function verifyEmail(req,res){
    const {email,otp} = req.body;

    const otpHash = await bcrypt.hash(otp,10)

    const otpRecord = await OtpModel.findOne({
        email,
        otpHash
    })

    if(!otpRecord){
        return res.status(400).json({
            message:"Invalid OTP"
        })
    }

    const user = await UserModel.findByIdAndUpdate(otpRecord.user,{
        verified:true
    },{new:true}
    )
  await OtpModel.deleteMany({
    user:otpRecord.user
  })
    return res.status(200).json({
        message:"Email verified successfully",
  })
}

 module.exports = {
    register,
    getMe,
    refreshToken,
    Logout,
    LogoutAllSessions,
    login,
    verifyEmail
 }
 