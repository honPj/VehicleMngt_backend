// src/DamageReports/DamageReport.controllers.ts
import type { Context } from "hono";
import * as DamageReportService from "./DamageReport.service.js";

// ✅ Get all damage reports
export const getAllDamageReports = async (c: Context) => {
  try {
    const damageReports = await DamageReportService.getAllDamageReports();
    return c.json(damageReports, 200);
  } catch (error: any) {
    console.error("Error fetching damage reports:", error);
    return c.json({ error: "Failed to fetch damage reports", details: error.message }, 500);
  }
};

// ✅ Get damage report by ID
export const getDamageReportById = async (c: Context) => {
  const id = Number(c.req.param("damage_id"));
  if (isNaN(id)) return c.json({ error: "Invalid damage report ID" }, 400);

  try {
    const report = await DamageReportService.getDamageReportById(id);
    if (!report) return c.json({ error: "Damage report not found" }, 404);
    return c.json(report, 200);
  } catch (error: any) {
    console.error("Error fetching damage report:", error.message);
    return c.json({ error: "Failed to fetch damage report" }, 500);
  }
};

// ✅ Create damage report
export const createDamageReport = async (c: Context) => {
  try {
    const data = await c.req.json();
    
    // Validate required fields
    const requiredFields = ['vehicle_make', 'vehicle_model', 'damage_type', 'damage_location', 'severity_level', 'description'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return c.json({ error: `${field} is required` }, 400);
      }
    }
    
    const result = await DamageReportService.createDamageReport(data);
    
    if (result.includes("Invalid booking ID")) {
      return c.json({ error: result }, 400);
    }
    
    if (result.includes("Failed")) {
      return c.json({ error: result }, 500);
    }
    
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating damage report:", error.message);
    return c.json({ error: "Failed to create damage report" }, 500);
  }
};

// ✅ Update damage report
export const updateDamageReport = async (c: Context) => {
  const id = Number(c.req.param("damage_id"));
  if (isNaN(id)) return c.json({ error: "Invalid damage report ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await DamageReportService.updateDamageReport(id, data);
    
    if (!updated) return c.json({ error: "Damage report not found" }, 404);
    
    return c.json({ 
      message: "Damage report updated successfully", 
      data: updated 
    }, 200);
  } catch (error: any) {
    console.error("Error updating damage report:", error.message);
    
    if (error.message.includes("Invalid booking ID")) {
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ error: "Failed to update damage report" }, 500);
  }
};

// ✅ Delete damage report
export const deleteDamageReport = async (c: Context) => {
  const id = Number(c.req.param("damage_id"));
  if (isNaN(id)) return c.json({ error: "Invalid damage report ID" }, 400);

  try {
    const result = await DamageReportService.deleteDamageReport(id);
    
    if (result.includes("not found") || result.includes("already deleted")) {
      return c.json({ error: result }, 404);
    }
    
    return c.json({ message: result }, 200);
  } catch (error: any) {
    console.error("Error deleting damage report:", error.message);
    return c.json({ error: "Failed to delete damage report" }, 500);
  }
};



