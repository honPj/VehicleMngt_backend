// src/Users/user.services.ts
import { getDbPool } from "../db/config.js";
import bcrypt from "bcrypt";

export interface UserResponse {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone?: string;
  address?: string;
  role: string;
  created_at?: Date;
  updated_at?: Date;
}

// ✅ Get all users
export const getAllUsers = async (): Promise<UserResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT user_id, first_name, last_name, email, contact_phone, address, role, created_at, updated_at
    FROM Users
    ORDER BY user_id DESC
  `;
  const result = await db.request().query(query);
  return result.recordset as UserResponse[];
};

// ✅ Get user by ID
export const getUserById = async (user_id: number): Promise<UserResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT user_id, first_name, last_name, email, contact_phone, address, role, created_at, updated_at
    FROM Users
    WHERE user_id = @user_id
  `;
  const result = await db.request().input("user_id", user_id).query(query);
  if (!result.recordset.length) return null;
  return result.recordset[0] as UserResponse;
};

// ✅ Get user by email (used for login)
export const getUserByEmail = async (email: string): Promise<UserResponse & { password: string } | null> => {
  const db = await getDbPool();
  const query = `SELECT * FROM Users WHERE email = @email`;
  const result = await db.request().input("email", email).query(query);
  if (!result.recordset.length) return null;
  return result.recordset[0];
};

// ✅ Create new user (with hashed password)
export const createUser = async (data: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  contact_phone?: string;
  address?: string;
  role?: string;
}): Promise<string> => {
  const db = await getDbPool();
  const hashedPassword = await bcrypt.hash(data.password, 10);

  const query = `
    INSERT INTO Users (first_name, last_name, email, password, contact_phone, address, role)
    VALUES (@first_name, @last_name, @email, @password, @contact_phone, @address, @role)
  `;

  const result = await db.request()
    .input("first_name", data.first_name)
    .input("last_name", data.last_name)
    .input("email", data.email)
    .input("password", hashedPassword)
    .input("contact_phone", data.contact_phone || "")
    .input("address", data.address || "")
    .input("role", data.role || "user")
    .query(query);

  return result.rowsAffected[0] === 1
    ? "User created successfully ✅"
    : "Failed to create user ❌";
};

// ✅ Update user (password hashed if provided)
export const updateUser = async (
  user_id: number,
  data: {
    first_name?: string;
    last_name?: string;
    email?: string;
    password?: string;
    contact_phone?: string;
    address?: string;
    role?: string;
  }
): Promise<UserResponse | null> => {
  const db = await getDbPool();

  // Hash password if provided
  let hashedPassword: string | null = null;
  if (data.password) {
    hashedPassword = await bcrypt.hash(data.password, 10);
  }

  const query = `
    UPDATE Users
    SET
      first_name = COALESCE(@first_name, first_name),
      last_name = COALESCE(@last_name, last_name),
      email = COALESCE(@email, email),
      password = COALESCE(@password, password),
      contact_phone = COALESCE(@contact_phone, contact_phone),
      address = COALESCE(@address, address),
      role = COALESCE(@role, role),
      updated_at = GETDATE()
    WHERE user_id = @user_id
  `;

  await db.request()
    .input("user_id", user_id)
    .input("first_name", data.first_name ?? null)
    .input("last_name", data.last_name ?? null)
    .input("email", data.email ?? null)
    .input("password", hashedPassword ?? null)
    .input("contact_phone", data.contact_phone ?? null)
    .input("address", data.address ?? null)
    .input("role", data.role ?? null)
    .query(query);

  return await getUserById(user_id);
};

// ✅ Delete user
export const deleteUser = async (user_id: number): Promise<string> => {
  const db = await getDbPool();
  const query = "DELETE FROM Users WHERE user_id = @user_id";
  const result = await db.request().input("user_id", user_id).query(query);

  return result.rowsAffected[0] === 1
    ? "User deleted successfully 🗑️"
    : "Failed to delete user ⚠️";
};
