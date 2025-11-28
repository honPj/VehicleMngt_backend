import type { Context } from "hono";
import * as BookingService from "./Booking.Service.js";

export const getAllBookings = async (c: Context) => {
  try {
    const items = await BookingService.getAllBookings();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching bookings:", error.message);
    return c.json({ error: "Failed to fetch bookings" }, 500);
  }
};

export const getBookingById = async (c: Context) => {
  const id = Number(c.req.param("booking_id"));
  if (isNaN(id)) return c.json({ error: "Invalid booking ID" }, 400);

  try {
    const item = await BookingService.getBookingById(id);
    if (!item) return c.json({ error: "Booking not found" }, 404);
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching booking:", error.message);
    return c.json({ error: "Failed to fetch booking" }, 500);
  }
};

export const createBooking = async (c: Context) => {
  try {
    const data = await c.req.json();

    const result = await BookingService.createBooking(data);

    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating booking:", error.message);
    return c.json({ error: "Failed to create booking" }, 500);
  }
};

export const updateBooking = async (c: Context) => {
  const id = Number(c.req.param("booking_id"));
  if (isNaN(id)) return c.json({ error: "Invalid booking ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await BookingService.updateBooking(id, data);
    if (!updated) return c.json({ error: "Booking not found" }, 404);
    return c.json({ message: "Booking updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating booking:", error.message);
    return c.json({ error: "Failed to update booking" }, 500);
  }
};

export const deleteBooking = async (c: Context) => {
  const id = Number(c.req.param("booking_id"));
  if (isNaN(id)) return c.json({ error: "Invalid booking ID" }, 400);

  try {
    const deleted = await BookingService.deleteBooking(id);
    if (deleted.includes("Failed")) return c.json({ error: "Booking not found or failed" }, 404);
    return c.json({ message: deleted }, 200);
  } catch (error: any) {
    console.error("Error deleting booking:", error.message);
    return c.json({ error: "Failed to delete booking" }, 500);
  }
};
