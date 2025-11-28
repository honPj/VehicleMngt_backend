import { getDbPool } from "../db/config.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config(); // ✅ Load environment variables

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRES_IN = "30m"; // 30 minutes
const SALT_ROUNDS = 10;

// ✅ REGISTER (Hashes password + sends email)
export const registerUser = async (data: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role?: string; // default: user
}) => {
  const db = await getDbPool();

  // Hash the password
  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

  const query = `
      INSERT INTO Users (first_name, last_name, email, password, role)
      VALUES (@first_name, @last_name, @email, @password, @role)
  `;

  const result = await db.request()
    .input("first_name", data.first_name)
    .input("last_name", data.last_name)
    .input("email", data.email)
    .input("password", hashedPassword)
    .input("role", data.role || "user")
    .query(query);

  if (result.rowsAffected[0] !== 1) {
    return "Failed to register user ❌";
  }

  // 🔔 Send welcome email
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"Vehicle Renting System" <${process.env.SMTP_USER}>`,
      to: data.email,
      subject: "Welcome to Vehicle Renting System!",
      text: `Hello ${data.first_name},\n\nWelcome! Your account has been successfully registered.\n\nThanks!`,
      html: `<p>Hello <strong>${data.first_name}</strong>,</p><p>Welcome! Your account has been successfully registered.</p><p>Thanks!</p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Welcome email sent to ${data.email}`);
  } catch (err) {
    console.error("❌ Error sending email:", err);
  }

  return "User registered successfully ✅ check your email";
};

// ✅ LOGIN USER
export const loginUser = async (email: string, password: string) => {
  const db = await getDbPool();

  // ✔ Check whether user exists
  const result = await db.request()
    .input("email", email)
    .query("SELECT * FROM Users WHERE email = @email");

  if (result.recordset.length === 0) {
    return { error: "User not found ❌" };
  }

  const user = result.recordset[0];

  // ✔ Validate password
  // const isMatch = await bcrypt.compare(password, user.password);
  // if (!isMatch) {
  //   return { error: "Invalid email or password ❌" };
  // }

  // ✔ Generate JWT token
  const token = jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    message: "Login successful ✅",
    token,
    user: {
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
    },
  };
};
