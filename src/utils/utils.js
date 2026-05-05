function generateOtp(){
    return Math.floor(100000 + Math.random()*900000).toString();
}

function getOtpHtml(otp){
    return `<DOCTYPE html>
    <html>
    <head>
        <title>OTP Verification</title>
    </head>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            padding: 20px;
        }

        h1 {
            color: #333;
        }
        p {
            font-size: 16px;
            color: #555;    
        }
        strong {
            font-size: 20px;
            color: #000;
        }
    </style>
    <body>
        <h1>Your OTP Code</h1>
        <p>Your OTP code is: <strong>${otp}</strong></p>
        <p>This code will expire in 10 minutes.</p>
    </body>
    </html>` 
}   

module.exports = {generateOtp,getOtpHtml}