// src/Tickets/ticket.routes.ts
import { Hono } from "hono";
import {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
} from "./Ticket.controller.js";
import { adminRoleAuth } from "../Middleware/BearAuth.js";

const ticketRoutes = new Hono();

ticketRoutes.get("/", getAllTickets);
ticketRoutes.get("/:ticket_id", getTicketById);
ticketRoutes.post("/", createTicket);
ticketRoutes.put("/:ticket_id", updateTicket);
ticketRoutes.delete("/:ticket_id", deleteTicket);

export default ticketRoutes;
