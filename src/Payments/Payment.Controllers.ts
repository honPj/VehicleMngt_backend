// src/Payments/payment.controllers.ts
import type { Context } from "hono";
import * as PaymentService from "./Payment.Services.js";

// ✅ Get all Payments
export const getAllPayments = async (c: Context) => {
  try {
    const items = await PaymentService.getAllPayments();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching payments:", error.message);
    return c.json({ error: "Failed to fetch payments" }, 500);
  }
};

// ✅ Get Payment by ID
export const getPaymentById = async (c: Context) => {
  const id = Number(c.req.param("payment_id"));
  if (isNaN(id)) return c.json({ error: "Invalid payment ID" }, 400);

  try {
    const item = await PaymentService.getPaymentById(id);
    if (!item) return c.json({ error: "Payment not found" }, 404);
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching payment:", error.message);
    return c.json({ error: "Failed to fetch payment" }, 500);
  }
};

// ✅ Create Payment
export const createPayment = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await PaymentService.createPayment(data);
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating payment:", error.message);
    return c.json({ error: "Failed to create payment" }, 500);
  }
};

// ✅ Update Payment
export const updatePayment = async (c: Context) => {
  const id = Number(c.req.param("payment_id"));
  if (isNaN(id)) return c.json({ error: "Invalid payment ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await PaymentService.updatePayment(id, data);
    if (!updated) return c.json({ error: "Payment not found" }, 404);
    return c.json({ message: "Payment updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating payment:", error.message);
    return c.json({ error: "Failed to update payment" }, 500);
  }
};

// ✅ Delete Payment
export const deletePayment = async (c: Context) => {
  const id = Number(c.req.param("payment_id"));
  if (isNaN(id)) return c.json({ error: "Invalid payment ID" }, 400);

  try {
    const deleted = await PaymentService.deletePayment(id);
    if (deleted.includes("Failed")) return c.json({ error: "Payment not found or failed" }, 404);
    return c.json({ message: deleted }, 200);
  } catch (error: any) {
    console.error("Error deleting payment:", error.message);
    return c.json({ error: "Failed to delete payment" }, 500);
  }
};
