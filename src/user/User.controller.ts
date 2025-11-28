// src/Users/user.controllers.ts
import type { Context } from "hono";
import * as UserService from "./User.service.js";

// ✅ Get all Users
export const getAllUsers = async (c: Context) => {
  try {
    const items = await UserService.getAllUsers();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching users:", error.message);
    return c.json({ error: "Failed to fetch users" }, 500);
  }
};

// ✅ Get User by ID
export const getUserById = async (c: Context) => {
  const userId = Number(c.req.param("user_id"));
  if (isNaN(userId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const item = await UserService.getUserById(userId);
    if (!item) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching user:", error.message);
    return c.json({ error: "Failed to fetch user" }, 500);
  }
};

// Create User
export const createUser = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await UserService.createUser(data);
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating user:", error);  // ← SHOW REAL ERROR
    return c.json({ error: error.message || "Failed to create user" }, 500);
  }
};


// ✅ Update User
export const updateUser = async (c: Context) => {
  const userId = Number(c.req.param("user_id"));
  if (isNaN(userId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const data = await c.req.json();
    const updated = await UserService.updateUser(userId, data);
    if (!updated) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json({ message: "User updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating user:", error.message);
    return c.json({ error: "Failed to update user" }, 500);
  }
};

// ✅ Delete User
export const deleteUser = async (c: Context) => {
  const userId = Number(c.req.param("user_id"));
  if (isNaN(userId)) {
    return c.json({ error: "Invalid user ID" }, 400);
  }

  try {
    const deleted = await UserService.deleteUser(userId);
    if (deleted.includes("Failed")) {
      return c.json({ error: "User not found or failed to delete" }, 404);
    }
    return c.json({ message: deleted }, 200);
  } catch (error: any) {
    console.error("Error deleting user:", error.message);
    return c.json({ error: "Failed to delete user" }, 500);
  }
};
