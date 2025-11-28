// src/Payments/payment.services.ts
import { getDbPool } from "../db/config.js";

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

export const getAllPayments = async (): Promise<PaymentResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT p.payment_id, p.booking_id, p.amount, p.payment_status, p.payment_date, p.payment_method, p.transaction_id, p.created_at, p.updated_at,
           b.booking_id AS b_booking_id, b.user_id AS b_user_id, b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, b.return_date AS b_return_date, b.total_amount AS b_total_amount, b.booking_status AS b_booking_status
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
    booking: row.b_booking_id ? {
      booking_id: row.b_booking_id,
      user_id: row.b_user_id,
      vehicle_id: row.b_vehicle_id,
      booking_date: row.b_booking_date,
      return_date: row.b_return_date,
      total_amount: row.b_total_amount,
      booking_status: row.b_booking_status,
    } : null,
  }));
};

export const getPaymentById = async (payment_id: number): Promise<PaymentResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT p.payment_id, p.booking_id, p.amount, p.payment_status, p.payment_date, p.payment_method, p.transaction_id, p.created_at, p.updated_at,
           b.booking_id AS b_booking_id, b.user_id AS b_user_id, b.vehicle_id AS b_vehicle_id, b.booking_date AS b_booking_date, b.return_date AS b_return_date, b.total_amount AS b_total_amount, b.booking_status AS b_booking_status
    FROM Payments p
    LEFT JOIN Bookings b ON p.booking_id = b.booking_id
    WHERE p.payment_id = @payment_id
  `;
  const result = await db.request().input("payment_id", payment_id).query(query);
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
    booking: row.b_booking_id ? {
      booking_id: row.b_booking_id,
      user_id: row.b_user_id,
      vehicle_id: row.b_vehicle_id,
      booking_date: row.b_booking_date,
      return_date: row.b_return_date,
      total_amount: row.b_total_amount,
      booking_status: row.b_booking_status,
    } : null,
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
  const result = await db.request()
    .input("booking_id", data.booking_id)
    .input("amount", data.amount)
    .input("payment_status", data.payment_status || "Pending")
    .input("payment_date", data.payment_date ?? null)
    .input("payment_method", data.payment_method ?? "")
    .input("transaction_id", data.transaction_id ?? "")
    .query(query);

  return result.rowsAffected[0] === 1 ? "Payment created successfully ✅" : "Failed to create payment ❌";
};
export const updatePayment = async (payment_id: number, data: any) => {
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

    const result = await db.request()
      .input("payment_id", payment_id)
      .input("booking_id", data.booking_id ?? null)
      .input("amount", data.amount ?? null)
      .input("payment_status", data.payment_status ?? null)
      .input("payment_date", data.payment_date ?? null)
      .input("payment_method", data.payment_method ?? null)
      .input("transaction_id", data.transaction_id ?? null)
      .query(query);

    return result.rowsAffected[0] === 1;
  } catch (error) {
    return { error: error.message };
  }
};

export const deletePayment = async (payment_id: number): Promise<string> => {
  const db = await getDbPool();
  const query = "DELETE FROM Payments WHERE payment_id = @payment_id";
  const result = await db.request().input("payment_id", payment_id).query(query);
  return result.rowsAffected[0] === 1 ? "Payment deleted successfully 🗑️" : "Failed to delete payment ⚠️";
};
