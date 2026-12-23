import nodemailer from 'nodemailer';

const sendEmail = async ({ email, subject, message, html }) => {
  try {
    let transporter;
    
    if (process.env.SMTP_HOST) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Fallback to ethereal for testing if no env vars exist
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    const info = await transporter.sendMail({
      from: `"FoodiHub 🍔" <${process.env.SMTP_USER || 'noreply@foodiehub.com'}>`,
      to: email,
      subject,
      text: message,
      html,
    });

    if (!process.env.SMTP_HOST) {
      console.log('✅ Automated Email Sent!');
      console.log('📬 Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error('Email sending failed:', error.message);
  }
};

export default sendEmail;
