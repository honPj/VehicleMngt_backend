import { Hono } from "hono";
import * as AuthController from "./Auth.controller.js";
import { BearAuth, adminRoleAuth } from "../Middleware/BearAuth.js";

const auth = new Hono();

// Public routes (no authentication required)
auth.post("/register", AuthController.registerUser);
auth.post("/login", AuthController.loginUser);

// Example protected route: any logged-in user
auth.get("/user-profile", BearAuth, async (c) => {
  const user = (c as any).user;
  return c.json({ message: "Hello User!", user });
});

// Example protected route: admin only
auth.get("/admin-only", adminRoleAuth, async (c) => {
  return c.json({ message: "Hello Admin!" });
});

export default auth;
