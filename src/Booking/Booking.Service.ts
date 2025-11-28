
import { getDbPool } from "../db/config.js";
import { sendEmail } from "../mailer/Mailer.js"; // <-- ADDED

export interface BookingResponse {
  booking_id: number;
  user_id: number;
  vehicle_id: number;
  location_id: number;
  booking_date: Date;
  return_date: Date;
  total_amount: number;
  booking_status: string;
  created_at?: Date;
  updated_at?: Date;
  user?: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_phone?: string;
  } | null;
  vehicle?: {
    vehicle_id: number;
    rental_rate: number;
    availability: boolean;
    spec?: {
      vehicleSpec_id: number;
      manufacturer: string;
      model: string;
    } | null;
  } | null;
  location?: { location_id: number } | null;
}

export const getAllBookings = async (): Promise<BookingResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*, 
      u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, 
      u.email AS u_email, u.contact_phone AS u_contact_phone,

      v.vehicle_id AS v_vehicle_id, v.rental_rate AS v_rental_rate, 
      v.availability AS v_availability, v.vehicleSpec_id AS v_vehicleSpec_id,

      s.vehicleSpec_id AS s_vehicleSpec_id, s.manufacturer AS s_manufacturer, 
      s.model AS s_model

    FROM Bookings b
    LEFT JOIN Users u ON b.user_id = u.user_id
    LEFT JOIN Vehicles v ON b.vehicle_id = v.vehicle_id
    LEFT JOIN VehicleSpecifications s ON v.vehicleSpec_id = s.vehicleSpec_id
    ORDER BY b.booking_id DESC
  `;

  const result = await db.request().query(query);

  return result.recordset.map((row: any) => ({
    booking_id: row.booking_id,
    user_id: row.user_id,
    vehicle_id: row.vehicle_id,
    location_id: row.location_id,
    booking_date: row.booking_date,
    return_date: row.return_date,
    total_amount: row.total_amount,
    booking_status: row.booking_status,
    created_at: row.created_at,
    updated_at: row.updated_at,

    user: row.u_user_id
      ? {
          user_id: row.u_user_id,
          first_name: row.u_first_name,
          last_name: row.u_last_name,
          email: row.u_email,
          contact_phone: row.u_contact_phone,
        }
      : null,

    vehicle: row.v_vehicle_id
      ? {
          vehicle_id: row.v_vehicle_id,
          rental_rate: row.v_rental_rate,
          availability: !!row.v_availability,
          spec: row.s_vehicleSpec_id
            ? {
                vehicleSpec_id: row.s_vehicleSpec_id,
                manufacturer: row.s_manufacturer,
                model: row.s_model,
              }
            : null,
        }
      : null,

    location: row.location_id ? { location_id: row.location_id } : null,
  }));
};

export const getBookingById = async (booking_id: number): Promise<BookingResponse | null> => {
  const db = await getDbPool();

  const query = `
    SELECT 
      b.*, 
      u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name,
      u.email AS u_email, u.contact_phone AS u_contact_phone,

      v.vehicle_id AS v_vehicle_id, v.rental_rate AS v_rental_rate, 
      v.availability AS v_availability, v.vehicleSpec_id AS v_vehicleSpec_id,

      s.vehicleSpec_id AS s_vehicleSpec_id, s.manufacturer AS s_manufacturer, 
      s.model AS s_model

    FROM Bookings b
    LEFT JOIN Users u ON b.user_id = u.user_id
    LEFT JOIN Vehicles v ON b.vehicle_id = v.vehicle_id
    LEFT JOIN VehicleSpecifications s ON v.vehicleSpec_id = s.vehicleSpec_id
    WHERE b.booking_id = @booking_id
  `;

  const result = await db.request().input("booking_id", booking_id).query(query);

  if (!result.recordset.length) return null;

  const row = result.recordset[0];

  return {
    booking_id: row.booking_id,
    user_id: row.user_id,
    vehicle_id: row.vehicle_id,
    location_id: row.location_id,
    booking_date: row.booking_date,
    return_date: row.return_date,
    total_amount: row.total_amount,
    booking_status: row.booking_status,
    created_at: row.created_at,
    updated_at: row.updated_at,

    user: row.u_user_id
      ? {
          user_id: row.u_user_id,
          first_name: row.u_first_name,
          last_name: row.u_last_name,
          email: row.u_email,
          contact_phone: row.u_contact_phone,
        }
      : null,

    vehicle: row.v_vehicle_id
      ? {
          vehicle_id: row.v_vehicle_id,
          rental_rate: row.v_rental_rate,
          availability: !!row.v_availability,
          spec: row.s_vehicleSpec_id
            ? {
                vehicleSpec_id: row.s_vehicleSpec_id,
                manufacturer: row.s_manufacturer,
                model: row.s_model,
              }
            : null,
        }
      : null,

    location: row.location_id ? { location_id: row.location_id } : null,
  };
};

export const createBooking = async (data: any): Promise<string> => {
  const db = await getDbPool();

  const query = `
    INSERT INTO Bookings (user_id, vehicle_id, location_id, booking_date, return_date, total_amount, booking_status)
    VALUES (@user_id, @vehicle_id, @location_id, @booking_date, @return_date, @total_amount, @booking_status)
  `;

  const result = await db.request()
    .input("user_id", data.user_id)
    .input("vehicle_id", data.vehicle_id)
    .input("location_id", data.location_id)
    .input("booking_date", data.booking_date)
    .input("return_date", data.return_date)
    .input("total_amount", data.total_amount)
    .input("booking_status", data.booking_status || "Pending")
    .query(query);

  if (result.rowsAffected[0] !== 1) {
    return "Failed to create booking ❌";
  }

  // ----------------------------------------------
  // 📧 SEND BOOKING CONFIRMATION EMAIL
  // ----------------------------------------------
  try {
    const bookingMsg = `
Your booking was successful! 🚗✨

Booking Details:
- Vehicle ID: ${data.vehicle_id}
- Pickup Date: ${data.booking_date}
- Return Date: ${data.return_date}
- Total Amount: ${data.total_amount}
- Status: Pending

Thank you for choosing our Vehicle Renting System!
    `;

    await sendEmail(data.user_email, "Booking Confirmation ✔", bookingMsg);
    console.log("📧 Booking confirmation email sent.");
  } catch (err) {
    console.error("❌ Failed to send booking confirmation email:", err);
  }

  return "Booking created successfully ✅";
};

export const updateBooking = async (booking_id: number, data: any): Promise<BookingResponse | null> => {
  const db = await getDbPool();

  const query = `
    UPDATE Bookings
    SET
      user_id = COALESCE(@user_id, user_id),
      vehicle_id = COALESCE(@vehicle_id, vehicle_id),
      location_id = COALESCE(@location_id, location_id),
      booking_date = COALESCE(@booking_date, booking_date),
      return_date = COALESCE(@return_date, return_date),
      total_amount = COALESCE(@total_amount, total_amount),
      booking_status = COALESCE(@booking_status, booking_status)
    WHERE booking_id = @booking_id
  `;

  await db.request()
    .input("booking_id", booking_id)
    .input("user_id", data.user_id ?? null)
    .input("vehicle_id", data.vehicle_id ?? null)
    .input("location_id", data.location_id ?? null)
    .input("booking_date", data.booking_date ?? null)
    .input("return_date", data.return_date ?? null)
    .input("total_amount", data.total_amount ?? null)
    .input("booking_status", data.booking_status ?? null)
    .query(query);

  return await getBookingById(booking_id);
};

export const deleteBooking = async (booking_id: number): Promise<string> => {
  const db = await getDbPool();

  const query = "DELETE FROM Bookings WHERE booking_id = @booking_id";

  const result = await db.request().input("booking_id", booking_id).query(query);

  return result.rowsAffected[0] === 1
    ? "Booking deleted successfully 🗑️"
    : "Failed to delete booking ⚠️";
};
