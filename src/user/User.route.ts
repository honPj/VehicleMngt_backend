import { Hono } from "hono";
import * as UserController from "./User.controller.js";
import { BearAuth, adminRoleAuth } from "../Middleware/BearAuth.js";

const user = new Hono();

// Public routes (anyone can access if needed, like registration/login)
user.post("/register", UserController.createUser);

// Protected routes (any logged-in user)
user.get("/profile", BearAuth, async (c) => {
  const user = (c as any).user;
  return c.json({ message: "User Profile", user });
});

// Admin-only routes
user.get("/",  UserController.getAllUsers);
user.get("/:user_id", adminRoleAuth, UserController.getUserById);
user.put("/:user_id", adminRoleAuth, UserController.updateUser);
user.delete("/:user_id", adminRoleAuth, UserController.deleteUser);

export default user;
