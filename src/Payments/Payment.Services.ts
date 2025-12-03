// src/Payments/payment.services.ts - UPDATED VERSION
import { getDbPool } from "../db/config.js";
import axios from "axios";

export interface PaymentResponse {
  payment_id: number;
  booking_id: number;
  amount: number;
  payment_status: string;
  payment_date?: Date;
  payment_method?: string;
  transaction_id?: string;
  created_at?: Date;
  updated_at?: Date;
  booking?: {
    booking_id: number;
    user_id: number;
    vehicle_id: number;
    booking_date: Date;
    return_date: Date;
    total_amount: number;
    booking_status: string;
  } | null;
}

// Paystack Configuration
const PAYSTACK_SECRET_KEY =
  process.env.PAYSTACK_SECRET_KEY ||
  "sk_test_6a5c6e1c1848f1223207acdee1996fdb4f9b0c96";
const PAYSTACK_PUBLIC_KEY =
  process.env.PAYSTACK_PUBLIC_KEY ||
  "pk_test_b2a2f52ec6ae59beb9daa044090f6b9ae93640ad";

// ================== PAYSTACK FUNCTIONS ==================

/**
 * Initialize Paystack payment
 */
export const initializePaystackPayment = async (data: {
  booking_id: number;
  amount: number;
  customer_email: string;
  customer_name?: string;
  phone?: string;
  vehicle_details?: string;
}): Promise<{
  success: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
    payment_id: number;
  };
  error?: string;
}> => {
  try {
    const db = await getDbPool();

    const reference = `TORGIDS_${data.booking_id}_${Date.now()}`;

    const createPaymentQuery = `
      INSERT INTO Payments (booking_id, amount, payment_status, payment_method, transaction_id)
      VALUES (@booking_id, @amount, @payment_status, @payment_method, @transaction_id);
      SELECT SCOPE_IDENTITY() AS payment_id;
    `;

    const result = await db
      .request()
      .input("booking_id", data.booking_id)
      .input("amount", data.amount)
      .input("payment_status", "Pending")
      .input("payment_method", "Paystack")
      .input("transaction_id", reference)
      .query(createPaymentQuery);

    const payment_id = result.recordset[0].payment_id;

    const paystackData = {
      email: data.customer_email,
      amount: Math.round(data.amount * 100),
      currency: "KES",
      channels: ["card", "bank", "mobile_money"],
      reference,
      callback_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment/callback`,
      metadata: {
        booking_id: data.booking_id,
        payment_id,
        customer_name: data.customer_name || "Customer",
        vehicle_details: data.vehicle_details || "Car Rental",
        phone: data.phone || "",
      },
    };

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      paystackData,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.status) {
      return {
        success: true,
        message: "Payment initialized successfully",
        data: {
          authorization_url: response.data.data.authorization_url,
          access_code: response.data.data.access_code,
          reference,
          payment_id,
        },
      };
    }

    await db
      .request()
      .input("payment_id", payment_id)
      .input("payment_status", "Failed")
      .query(
        "UPDATE Payments SET payment_status = @payment_status WHERE payment_id = @payment_id"
      );

    return {
      success: false,
      message: "Failed to initialize payment with Paystack",
      error: response.data.message,
    };
  } catch (error: any) {
    return {
      success: false,
      message: "Payment creation failed",
      error: error.response?.data?.message || error.message,
    };
  }
};

/**
 * Verify Paystack payment
 */
export const verifyPaystackPayment = async (
  reference: string
): Promise<{
  success: boolean;
  message: string;
  data?: {
    payment_id: number;
    booking_id: number;
    amount: number;
    status: string;
    reference: string;
    payment_date: Date;
  };
  error?: string;
}> => {
  try {
    const db = await getDbPool();

    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      }
    );

    const paystackData = response.data.data;

    if (!response.data.status || paystackData.status !== "success") {
      return {
        success: false,
        message: "Payment verification failed",
        error:
          paystackData.gateway_response ||
          "Payment not successful",
      };
    }

    const updateQuery = `
      UPDATE Payments
      SET payment_status = 'Paid',
          payment_date = GETDATE(),
          transaction_id = @reference
      WHERE transaction_id = @reference;

      SELECT p.*, b.*
      FROM Payments p
      JOIN Bookings b ON p.booking_id = b.booking_id
      WHERE p.transaction_id = @reference;
    `;

    const result = await db
      .request()
      .input("reference", reference)
      .query(updateQuery);

    if (!result.recordset.length) {
      return {
        success: false,
        message: "Payment record not found",
      };
    }

    const payment = result.recordset[0];

    await db
      .request()
      .input("booking_id", payment.booking_id)
      .input("booking_status", "Confirmed")
      .query(
        "UPDATE Bookings SET booking_status = @booking_status WHERE booking_id = @booking_id"
      );

    return {
      success: true,
      message: "Payment verified successfully",
      data: {
        payment_id: payment.payment_id,
        booking_id: payment.booking_id,
        amount: payment.amount,
        status: "Paid",
        reference,
        payment_date: new Date(),
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: "Payment verification failed",
      error: error.response?.data?.message || error.message,
    };
  }
};

/**
 * Handle Paystack webhook
 */
export const handlePaystackWebhook = async (
  payload: any,
  signature: string
): Promise<{
  success: boolean;
  message: string;
  error?: string;
}> => {
  try {
    const event = payload.event;
    const data = payload.data;

    if (event === "charge.success") {
      const reference = data.reference;
      const verified = await verifyPaystackPayment(reference);

      if (verified.success) {
        return {
          success: true,
          message: "Webhook processed successfully",
        };
      }
    }

    return {
      success: false,
      message: `Unhandled event: ${event}`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: "Webhook processing failed",
      error: error.message,
    };
  }
};

/**
 * Get payment by reference
 */
export const getPaymentByReference = async (
  reference: string
): Promise<PaymentResponse | null> => {
  const db = await getDbPool();

  const query = `
    SELECT p.*, 
           b.booking_id AS b_booking_id, b.user_id AS b_user_id, 
           b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, 
           b.return_date AS b_return_date, b.total_amount AS b_total_amount, 
           b.booking_status AS b_booking_status
    FROM Payments p
    LEFT JOIN Bookings b ON p.booking_id = b.booking_id
    WHERE p.transaction_id = @reference
  `;

  const result = await db
    .request()
    .input("reference", reference)
    .query(query);

  if (!result.recordset.length) return null;

  const row = result.recordset[0];
  return {
    payment_id: row.payment_id,
    booking_id: row.booking_id,
    amount: row.amount,
    payment_status: row.payment_status,
    payment_date: row.payment_date,
    payment_method: row.payment_method,
    transaction_id: row.transaction_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    booking: row.b_booking_id
      ? {
          booking_id: row.b_booking_id,
          user_id: row.b_user_id,
          vehicle_id: row.b_vehicle_id,
          booking_date: row.b_booking_date,
          return_date: row.b_return_date,
          total_amount: row.b_total_amount,
          booking_status: row.b_booking_status,
        }
      : null,
  };
};

/**
 * Get payment status by booking ID
 */
export const getPaymentStatusByBooking = async (
  booking_id: number
): Promise<{
  success: boolean;
  data?: PaymentResponse;
  error?: string;
}> => {
  try {
    const db = await getDbPool();

    const query = `
      SELECT p.*, 
             b.booking_id AS b_booking_id, b.user_id AS b_user_id, 
             b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, 
             b.return_date AS b_return_date, b.total_amount AS b_total_amount, 
             b.booking_status AS b_booking_status
      FROM Payments p
      LEFT JOIN Bookings b ON p.booking_id = b.booking_id
      WHERE p.booking_id = @booking_id
      ORDER BY p.created_at DESC
    `;

    const result = await db
      .request()
      .input("booking_id", booking_id)
      .query(query);

    if (!result.recordset.length) {
      return {
        success: false,
        error: "No payment found for this booking",
      };
    }

    const row = result.recordset[0];

    const payment: PaymentResponse = {
      payment_id: row.payment_id,
      booking_id: row.booking_id,
      amount: row.amount,
      payment_status: row.payment_status,
      payment_date: row.payment_date,
      payment_method: row.payment_method,
      transaction_id: row.transaction_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      booking: row.b_booking_id
        ? {
            booking_id: row.b_booking_id,
            user_id: row.b_user_id,
            vehicle_id: row.b_vehicle_id,
            booking_date: row.b_booking_date,
            return_date: row.b_return_date,
            total_amount: row.b_total_amount,
            booking_status: row.b_booking_status,
          }
        : null,
    };

    return {
      success: true,
      data: payment,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// ================== ORIGINAL FUNCTIONS (KEEP AS IS) ==================

export const getAllPayments = async (): Promise<PaymentResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT p.*, 
           b.booking_id AS b_booking_id, b.user_id AS b_user_id, 
           b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, 
           b.return_date AS b_return_date, b.total_amount AS b_total_amount, 
           b.booking_status AS b_booking_status
    FROM Payments p
    LEFT JOIN Bookings b ON p.booking_id = b.booking_id
    ORDER BY p.payment_id DESC
  `;

  const result = await db.request().query(query);

  return result.recordset.map((row: any) => ({
    payment_id: row.payment_id,
    booking_id: row.booking_id,
    amount: row.amount,
    payment_status: row.payment_status,
    payment_date: row.payment_date,
    payment_method: row.payment_method,
    transaction_id: row.transaction_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    booking: row.b_booking_id
      ? {
          booking_id: row.b_booking_id,
          user_id: row.b_user_id,
          vehicle_id: row.b_vehicle_id,
          booking_date: row.b_booking_date,
          return_date: row.b_return_date,
          total_amount: row.b_total_amount,
          booking_status: row.b_booking_status,
        }
      : null,
  }));
};

export const getPaymentById = async (
  payment_id: number
): Promise<PaymentResponse | null> => {
  const db = await getDbPool();

  const query = `
    SELECT p.*, 
           b.booking_id AS b_booking_id, b.user_id AS b_user_id, 
           b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, 
           b.return_date AS b_return_date, b.total_amount AS b_total_amount, 
           b.booking_status AS b_booking_status
    FROM Payments p
    LEFT JOIN Bookings b ON p.booking_id = b.booking_id
    WHERE p.payment_id = @payment_id
  `;

  const result = await db
    .request()
    .input("payment_id", payment_id)
    .query(query);

  if (!result.recordset.length) return null;

  const row = result.recordset[0];

  return {
    payment_id: row.payment_id,
    booking_id: row.booking_id,
    amount: row.amount,
    payment_status: row.payment_status,
    payment_date: row.payment_date,
    payment_method: row.payment_method,
    transaction_id: row.transaction_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    booking: row.b_booking_id
      ? {
          booking_id: row.b_booking_id,
          user_id: row.b_user_id,
          vehicle_id: row.b_vehicle_id,
          booking_date: row.b_booking_date,
          return_date: row.b_return_date,
          total_amount: row.b_total_amount,
          booking_status: row.b_booking_status,
        }
      : null,
  };
};

export const createPayment = async (data: {
  booking_id: number;
  amount: number;
  payment_status?: string;
  payment_date?: string | Date;
  payment_method?: string;
  transaction_id?: string;
}): Promise<string> => {
  const db = await getDbPool();

  const query = `
    INSERT INTO Payments (booking_id, amount, payment_status, payment_date, payment_method, transaction_id)
    VALUES (@booking_id, @amount, @payment_status, @payment_date, @payment_method, @transaction_id)
  `;

  const result = await db
    .request()
    .input("booking_id", data.booking_id)
    .input("amount", data.amount)
    .input("payment_status", data.payment_status || "Pending")
    .input("payment_date", data.payment_date ?? null)
    .input("payment_method", data.payment_method ?? "")
    .input("transaction_id", data.transaction_id ?? "")
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Payment created successfully"
    : "Failed to create payment";
};

export const updatePayment = async (
  payment_id: number,
  data: any
) => {
  try {
    const db = await getDbPool();

    const query = `
      UPDATE Payments SET
        booking_id = COALESCE(@booking_id, booking_id),
        amount = COALESCE(@amount, amount),
        payment_status = COALESCE(@payment_status, payment_status),
        payment_date = COALESCE(@payment_date, payment_date),
        payment_method = COALESCE(@payment_method, payment_method),
        transaction_id = COALESCE(@transaction_id, transaction_id),
        updated_at = GETDATE()
      WHERE payment_id = @payment_id
    `;

    const result = await db
      .request()
      .input("payment_id", payment_id)
      .input("booking_id", data.booking_id ?? null)
      .input("amount", data.amount ?? null)
      .input("payment_status", data.payment_status ?? null)
      .input("payment_date", data.payment_date ?? null)
      .input("payment_method", data.payment_method ?? null)
      .input("transaction_id", data.transaction_id ?? null)
      .query(query);

    return result.rowsAffected[0] === 1;
  } catch (error: any) {
    return { error: error.message };
  }
};

export const deletePayment = async (
  payment_id: number
): Promise<string> => {
  const db = await getDbPool();

  const query = "DELETE FROM Payments WHERE payment_id = @payment_id";

  const result = await db
    .request()
    .input("payment_id", payment_id)
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Payment deleted successfully"
    : "Failed to delete payment";
};
