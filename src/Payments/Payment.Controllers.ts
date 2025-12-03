// src/Payments/payment.controller.ts - UPDATED VERSION
import type { Context } from "hono";
import * as PaymentService from "./Payment.Services.js";

// ================== ORIGINAL FUNCTIONS ==================

export const getAllPayments = async (c: Context) => {
  try {
    const items = await PaymentService.getAllPayments();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching payments:", error.message);
    return c.json({ error: "Failed to fetch payments" }, 500);
  }
};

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

// ================== PAYSTACK FUNCTIONS ==================

/**
 * Initialize Paystack payment
 */
export const initializePaystackPayment = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    if (!data.booking_id || !data.amount || !data.customer_email) {
      return c.json({ 
        success: false, 
        error: "Missing required fields: booking_id, amount, customer_email" 
      }, 400);
    }

    const result = await PaymentService.initializePaystackPayment(data);
    
    if (result.success) {
      return c.json(result, 200);
    } else {
      return c.json(result, 400);
    }
  } catch (error: any) {
    console.error("Error initializing Paystack payment:", error.message);
    return c.json({ 
      success: false, 
      error: "Failed to initialize payment",
      details: error.message 
    }, 500);
  }
};

/**
 * Verify Paystack payment
 */
export const verifyPaystackPayment = async (c: Context) => {
  try {
    const { reference } = await c.req.json();
    
    if (!reference) {
      return c.json({ 
        success: false, 
        error: "Payment reference is required" 
      }, 400);
    }

    const result = await PaymentService.verifyPaystackPayment(reference);
    
    if (result.success) {
      return c.json(result, 200);
    } else {
      return c.json(result, 400);
    }
  } catch (error: any) {
    console.error("Error verifying Paystack payment:", error.message);
    return c.json({ 
      success: false, 
      error: "Failed to verify payment",
      details: error.message 
    }, 500);
  }
};

/**
 * Handle Paystack webhook
 */
export const handlePaystackWebhook = async (c: Context) => {
  try {
    const payload = await c.req.json();
    const signature = c.req.header('x-paystack-signature');
    
    if (!signature) {
      return c.json({ 
        success: false, 
        error: "Missing Paystack signature" 
      }, 401);
    }

    const result = await PaymentService.handlePaystackWebhook(payload, signature);
    
    if (result.success) {
      return c.text("Webhook processed successfully", 200);
    } else {
      return c.json(result, 400);
    }
  } catch (error: any) {
    console.error("Error processing webhook:", error.message);
    return c.json({ 
      success: false, 
      error: "Failed to process webhook",
      details: error.message 
    }, 500);
  }
};

/**
 * Get payment by reference
 */
export const getPaymentByReference = async (c: Context) => {
  try {
    const reference = c.req.param("reference");
    
    if (!reference) {
      return c.json({ 
        success: false, 
        error: "Payment reference is required" 
      }, 400);
    }

    const payment = await PaymentService.getPaymentByReference(reference);
    
    if (!payment) {
      return c.json({ 
        success: false, 
        error: "Payment not found" 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: payment 
    }, 200);
  } catch (error: any) {
    console.error("Error fetching payment by reference:", error.message);
    return c.json({ 
      success: false, 
      error: "Failed to fetch payment",
      details: error.message 
    }, 500);
  }
};

/**
 * Get payment status by booking ID
 */
export const getPaymentStatusByBooking = async (c: Context) => {
  try {
    const { booking_id } = await c.req.json();
    
    if (!booking_id) {
      return c.json({ 
        success: false, 
        error: "Booking ID is required" 
      }, 400);
    }

    const result = await PaymentService.getPaymentStatusByBooking(booking_id);
    
    if (result.success) {
      return c.json(result, 200);
    } else {
      return c.json({ 
        success: false, 
        error: result.error || "Payment not found" 
      }, 404);
    }
  } catch (error: any) {
    console.error("Error getting payment status:", error.message);
    return c.json({ 
      success: false, 
      error: "Failed to get payment status",
      details: error.message 
    }, 500);
  }
};