import nodemailer from "nodemailer";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

export const sendEmail = async (to: string, subject: string, text: string) => {
  // Check that required env variables exist
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.error("❌ Missing SMTP environment variables");
    throw new Error("Email configuration missing!");
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false, // Gmail uses TLS with port 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"Vehicle Renting System" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
  });

  console.log("📧 Email sent successfully →", to);
};
