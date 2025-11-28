import type { Context } from "hono";
import * as AuthService from "./Auth.service.js";

// ✅ Register User (Default role = user)
export const registerUser = async (c: Context) => {
  try {
    const data = await c.req.json();

    const message = await AuthService.registerUser({
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password: data.password,
      role: data.role || "user", // allow admin creation if provided
    });

    return c.json({ message }, 201);
  } catch (error: any) {
    return c.json(
      { error: error.message || "Failed to register user" },
      500
    );
  }
};

// ✅ Login User
export const loginUser = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();
    const result = await AuthService.loginUser(email, password);
    return c.json(result, 200);
  } catch (error: any) {
    return c.json(
      { error: error.message || "Failed to login" },
      401
    );
  }
};
