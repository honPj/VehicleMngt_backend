// src/Bookings/booking.routes.ts
import { Hono } from "hono";
import {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
} from "./Booking.Controller.js";
import { adminRoleAuth } from "../Middleware/BearAuth.js";

const bookingRoutes = new Hono();

bookingRoutes.get("/", getAllBookings);
bookingRoutes.get("/:booking_id", getBookingById);
bookingRoutes.post("/",createBooking);
bookingRoutes.put("/:booking_id", updateBooking);
bookingRoutes.delete("/:booking_id", deleteBooking);

export default bookingRoutes;
