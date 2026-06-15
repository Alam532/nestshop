const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOtpEmail = async (toEmail, otp, name) => {
  await transporter.sendMail({
    from: `"ShopNest" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your ShopNest Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0a0a18; color: #fff; border-radius: 16px; overflow: hidden; border: 1px solid rgba(124,58,237,0.3);">
        <div style="background: linear-gradient(135deg, #7c3aed, #ec4899); padding: 32px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 900; letter-spacing: -1px;">ShopNest</h1>
          <p style="margin: 8px 0 0; opacity: 0.85; font-size: 14px;">Email Verification</p>
        </div>
        <div style="padding: 32px;">
          <p style="color: #94a3b8; margin: 0 0 8px;">Hi <strong style="color: #fff;">${name}</strong>,</p>
          <p style="color: #94a3b8; margin: 0 0 28px; line-height: 1.6;">Use the code below to verify your email address. This code expires in <strong style="color: #fff;">10 minutes</strong>.</p>
          <div style="background: rgba(124,58,237,0.12); border: 1px solid rgba(124,58,237,0.3); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 28px;">
            <p style="margin: 0 0 8px; font-size: 12px; color: #7c3aed; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;">Verification Code</p>
            <p style="margin: 0; font-size: 42px; font-weight: 900; letter-spacing: 12px; color: #fff;">${otp}</p>
          </div>
          <p style="color: #475569; font-size: 12px; margin: 0; line-height: 1.6;">If you did not create an account on ShopNest, you can safely ignore this email.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendOtpEmail };
