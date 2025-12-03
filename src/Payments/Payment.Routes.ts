// src/Payments/payment.routes.ts - UPDATED VERSION
import { Hono } from "hono";
import {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  // New Paystack functions
  initializePaystackPayment,
  verifyPaystackPayment,
  handlePaystackWebhook,
  getPaymentByReference,
  getPaymentStatusByBooking
} from "./Payment.Controllers.js";
import { adminRoleAuth, userRoleAuth } from "../Middleware/BearAuth.js";

const paymentRoutes = new Hono();

// ================== ADMIN ROUTES ==================
paymentRoutes.get("/", adminRoleAuth, getAllPayments);
paymentRoutes.get("/:payment_id", adminRoleAuth, getPaymentById);
paymentRoutes.post("/", adminRoleAuth, createPayment);
paymentRoutes.put("/:payment_id", adminRoleAuth, updatePayment);
paymentRoutes.delete("/:payment_id", adminRoleAuth, deletePayment);

// ================== PAYSTACK ROUTES ==================

// Webhook (NO AUTH - Paystack calls this)
paymentRoutes.post("/paystack/webhook", handlePaystackWebhook);

// User payment routes
paymentRoutes.post("/paystack/initialize", userRoleAuth, initializePaystackPayment);
paymentRoutes.post("/paystack/verify", userRoleAuth, verifyPaystackPayment);
paymentRoutes.get("/paystack/reference/:reference", userRoleAuth, getPaymentByReference);
paymentRoutes.post("/paystack/status", userRoleAuth, getPaymentStatusByBooking);

export default paymentRoutes;