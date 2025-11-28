// src/Payments/payment.routes.ts
import { Hono } from "hono";
import {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
} from "./Payment.Controllers.js";
import { adminRoleAuth } from "../Middleware/BearAuth.js";

const paymentRoutes = new Hono();

paymentRoutes.get("/", adminRoleAuth, getAllPayments);
paymentRoutes.get("/:payment_id", adminRoleAuth, getPaymentById);
paymentRoutes.post("/", adminRoleAuth, createPayment);
paymentRoutes.put("/:payment_id", adminRoleAuth, updatePayment);
paymentRoutes.delete("/:payment_id", adminRoleAuth, deletePayment);

export default paymentRoutes;
