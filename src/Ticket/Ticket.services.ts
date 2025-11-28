// src/Tickets/ticket.services.ts
import { getDbPool } from "../db/config.js";

export interface TicketResponse {
  ticket_id: number;
  user_id: number;
  subject: string;
  description: string;
  status: string;
  created_at?: Date;
  updated_at?: Date;
  user?: {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
  } | null;
}

// ✅ Get all tickets
export const getAllTickets = async (): Promise<TicketResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT t.ticket_id, t.user_id, t.subject, t.description, t.status, t.created_at, t.updated_at,
           u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email
    FROM SupportTickets t
    LEFT JOIN Users u ON t.user_id = u.user_id
    ORDER BY t.ticket_id DESC
  `;

  try {
    const result = await db.request().query(query);
    return result.recordset.map((row: any) => ({
      ticket_id: row.ticket_id,
      user_id: row.user_id,
      subject: row.subject,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      user: row.u_user_id
        ? {
            user_id: row.u_user_id,
            first_name: row.u_first_name,
            last_name: row.u_last_name,
            email: row.u_email,
          }
        : null,
    }));
  } catch (error: any) {
    throw new Error(`Failed to fetch tickets: ${error.message}`);
  }
};

// ✅ Get ticket by ID
export const getTicketById = async (ticket_id: number): Promise<TicketResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT t.ticket_id, t.user_id, t.subject, t.description, t.status, t.created_at, t.updated_at,
           u.user_id AS u_user_id, u.first_name AS u_first_name, u.last_name AS u_last_name, u.email AS u_email
    FROM SupportTickets t
    LEFT JOIN Users u ON t.user_id = u.user_id
    WHERE t.ticket_id = @ticket_id
  `;

  try {
    const result = await db.request().input("ticket_id", ticket_id).query(query);
    if (!result.recordset.length) return null;

    const row = result.recordset[0];
    return {
      ticket_id: row.ticket_id,
      user_id: row.user_id,
      subject: row.subject,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      user: row.u_user_id
        ? {
            user_id: row.u_user_id,
            first_name: row.u_first_name,
            last_name: row.u_last_name,
            email: row.u_email,
          }
        : null,
    };
  } catch (error: any) {
    throw new Error(`Failed to fetch ticket: ${error.message}`);
  }
};

// ✅ Create ticket
export const createTicket = async (data: {
  user_id: number;
  subject: string;
  description: string;
  status?: string;
}): Promise<string> => {
  const db = await getDbPool();
  const query = `
    INSERT INTO SupportTickets (user_id, subject, description, status)
    VALUES (@user_id, @subject, @description, @status)
  `;

  try {
    const result = await db.request()
      .input("user_id", data.user_id)
      .input("subject", data.subject)
      .input("description", data.description)
      .input("status", data.status || "Open")
      .query(query);

    return result.rowsAffected[0] === 1
      ? "Ticket created successfully ✅"
      : "Failed to create ticket ❌";
  } catch (error: any) {
    return `Failed to create ticket: ${error.message}`;
  }
};

// ✅ Update ticket
export const updateTicket = async (
  ticket_id: number,
  data: Partial<{ user_id: number; subject: string; description: string; status: string }>
): Promise<TicketResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE SupportTickets
    SET
      user_id = COALESCE(@user_id, user_id),
      subject = COALESCE(@subject, subject),
      description = COALESCE(@description, description),
      status = COALESCE(@status, status),
      updated_at = GETDATE()
    WHERE ticket_id = @ticket_id
  `;

  try {
    await db.request()
      .input("ticket_id", ticket_id)
      .input("user_id", data.user_id ?? null)
      .input("subject", data.subject ?? null)
      .input("description", data.description ?? null)
      .input("status", data.status ?? null)
      .query(query);

    return await getTicketById(ticket_id);
  } catch (error: any) {
    throw new Error(`Failed to update ticket: ${error.message}`);
  }
};

// ✅ Delete ticket
export const deleteTicket = async (ticket_id: number): Promise<string> => {
  const db = await getDbPool();
  const query = "DELETE FROM SupportTickets WHERE ticket_id = @ticket_id";

  try {
    const result = await db.request().input("ticket_id", ticket_id).query(query);
    return result.rowsAffected[0] === 1
      ? "Ticket deleted successfully 🗑️"
      : "Failed to delete ticket ⚠️";
  } catch (error: any) {
    if (error.message.includes("REFERENCE constraint")) {
      return "Cannot delete ticket: it is used in other records";
    }
    return `Failed to delete ticket: ${error.message}`;
  }
};
