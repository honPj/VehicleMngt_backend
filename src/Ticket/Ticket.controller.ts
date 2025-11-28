// src/Tickets/ticket.controllers.ts
import type { Context } from "hono";
import * as TicketService from "./Ticket.services.js";

// ✅ Get all Tickets
export const getAllTickets = async (c: Context) => {
  try {
    const items = await TicketService.getAllTickets();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching tickets:", error.message);
    return c.json({ error: "Failed to fetch tickets" }, 500);
  }
};

// ✅ Get Ticket by ID
export const getTicketById = async (c: Context) => {
  const id = Number(c.req.param("ticket_id"));
  if (isNaN(id)) return c.json({ error: "Invalid ticket ID" }, 400);

  try {
    const item = await TicketService.getTicketById(id);
    if (!item) return c.json({ error: "Ticket not found" }, 404);
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching ticket:", error.message);
    return c.json({ error: "Failed to fetch ticket" }, 500);
  }
};

// ✅ Create Ticket
export const createTicket = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await TicketService.createTicket(data);
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating ticket:", error.message);
    return c.json({ error: "Failed to create ticket" }, 500);
  }
};

// ✅ Update Ticket
export const updateTicket = async (c: Context) => {
  const id = Number(c.req.param("ticket_id"));
  if (isNaN(id)) return c.json({ error: "Invalid ticket ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await TicketService.updateTicket(id, data);
    if (!updated) return c.json({ error: "Ticket not found" }, 404);
    return c.json({ message: "Ticket updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating ticket:", error.message);
    return c.json({ error: "Failed to update ticket" }, 500);
  }
};

// ✅ Delete Ticket
export const deleteTicket = async (c: Context) => {
  const id = Number(c.req.param("ticket_id"));
  if (isNaN(id)) return c.json({ error: "Invalid ticket ID" }, 400);

  try {
    const deleted = await TicketService.deleteTicket(id);
    if (deleted.includes("Failed")) return c.json({ error: "Ticket not found or failed" }, 404);
    return c.json({ message: deleted }, 200);
  } catch (error: any) {
    console.error("Error deleting ticket:", error.message);
    return c.json({ error: "Failed to delete ticket" }, 500);
  }
};
