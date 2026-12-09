require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const connectDb = require('./config/connectDb');
const User = require('./model/user');
const jwt = require('jsonwebtoken');
const nodemailer = require("nodemailer");


connectDb();

app.get('/', (req, res) => {
    res.send({ message: "Hello, World!" });
});

app.post('/registration', async (req, res) => {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
        return res.json({
            success: false,
            message: "Please fill all the fields"
        });
    }

    if (password !== confirmPassword) {
        return res.json({
            success: false,
            message: "Passwords do not match"
        });
    }

    let existingUser = new User({
        name: name,
        email: email,
        password: password,
        confirmPassword: confirmPassword
    });

    await existingUser.save();

    let token = jwt.sign({
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role
    }, process.env.JWT_SECRET, { expiresIn: '1d' });

    // Here you would typically save the user to the database   

    // Send a welcome email to the user
    let transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });


    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER || 'md.mohiuddin.cit.bd@gmail.com', // sender address
            to: email, // list of recipients
            subject: "Hello", // subject line
            text: "Hello world?", // plain text body
            html: `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verify Your Email</title></head><body style="margin:0;padding:0;background:#f4f5fa;font-family:Arial,Helvetica,sans-serif"><table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5fa;padding:40px 15px"><tr><td align="center"><table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden"><tr><td align="center" style="padding:35px 25px 20px"><div style="width:55px;height:55px;line-height:55px;background:#5b5ce2;color:#fff;border-radius:14px;font-size:27px;font-weight:700">✓</div><h1 style="color:#202033;font-size:26px;margin:20px 0 5px">Verify Your Email</h1><p style="color:#999;font-size:12px;letter-spacing:2px">WELCOME TO OUR COMMUNITY</p></td></tr><tr><td style="padding:20px 35px 30px"><h2 style="color:#202033;font-size:21px">Hello, {{name}}! 👋</h2><p style="color:#606070;font-size:15px;line-height:1.8">Thank you for creating an account. We're excited to have you on board!</p><p style="color:#606070;font-size:15px;line-height:1.8">Please verify your email address to activate your account and get started.</p><div style="background:#f2f1ff;padding:25px;border-radius:12px;text-align:center;margin:25px 0"><p style="color:#6262c8;font-size:12px;font-weight:700;letter-spacing:1.5px">YOUR VERIFICATION CODE</p><h1 style="color:#5145e5;font-size:34px;letter-spacing:8px;margin:15px 0">{{verification_code}}</h1><p style="color:#888;font-size:12px;margin:0">This code expires in 10 minutes.</p></div><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><a href="{{verification_link}}" style="display:inline-block;background:#5b5ce2;color:#fff;text-decoration:none;padding:16px 30px;border-radius:9px;font-size:15px;font-weight:700">Verify My Email Address →</a></td></tr></table><p style="color:#888;font-size:13px;line-height:1.7;margin-top:25px">If the button doesn't work, copy and paste this link into your browser:</p><p style="font-size:12px;word-break:break-all"><a href="{{verification_link}}" style="color:#5b5ce2">{{verification_link}}</a></p><p style="color:#888;font-size:13px;line-height:1.7">If you didn't create an account, you can safely ignore this email.</p></td></tr><tr><td align="center" style="background:#fafaff;padding:25px;border-top:1px solid #eeeef5"><p style="color:#888;font-size:12px">© 2026 {{brand_name}}. All rights reserved.</p><p style="color:#aaa;font-size:11px">This is an automated email. Please do not reply.</p></td></tr></table></td></tr></table></body></html>`
        });

        console.log("Message sent: %s", info.messageId);
        // Preview URL is only available when using an Ethereal test account
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    } catch (err) {
        console.error("Error while sending mail:", err);
    }

    res.json({
        success: true,
        message: "Registration successful",
        token: token
    });

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`localhost:${PORT}`);
});
