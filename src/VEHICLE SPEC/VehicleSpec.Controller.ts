
import type { Context } from "hono";
import { getDbPool } from "../db/config.js"; // correct

import * as SpecService from "./VehicleSpec.Service.js";

// ✅ Get all Vehicle Specs
export const getAllVehicleSpecs = async (c: Context) => {
  try {
    const items = await SpecService.getAllVehicleSpecs();
    return c.json(items, 200);
  } catch (error: any) {
    console.error("Error fetching vehicle specs:", error.message);
    return c.json({ error: "Failed to fetch vehicle specs" }, 500);
  }
};

// ✅ Get Spec by ID
export const getVehicleSpecById = async (c: Context) => {
  const id = Number(c.req.param("vehicleSpec_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicleSpec ID" }, 400);

  try {
    const item = await SpecService.getVehicleSpecById(id);
    if (!item) return c.json({ error: "Vehicle spec not found" }, 404);
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching vehicle spec:", error.message);
    return c.json({ error: "Failed to fetch vehicle spec" }, 500);
  }
};

// ✅ Create Spec

export const createVehicleSpec = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await SpecService.createVehicleSpec(data);
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating VehicleSpec:", error);  // ← SHOW REAL ERROR
    return c.json({ error: error.message || "Failed to create VehicleSpec" }, 500);
  }
};

// ✅ Update Spec
export const updateVehicleSpec = async (c: Context) => {
  const id = Number(c.req.param("vehicleSpec_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicleSpec ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await SpecService.updateVehicleSpec(id, data);
    if (!updated) return c.json({ error: "Vehicle spec not found" }, 404);
    return c.json({ message: "Vehicle spec updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating vehicle spec:", error.message);
    return c.json({ error: "Failed to update vehicle spec" }, 500);
  }
};



export const deleteVehicleSpec = async (c: Context) => {
  const id = Number(c.req.param("vehicleSpec_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicleSpec ID" }, 400);

  try {
    const message = await SpecService.deleteVehicleSpec(id);

    if (message.includes("Cannot delete")) {
      return c.json({ error: message }, 400);
    }

    if (message.includes("not found")) {
      return c.json({ error: message }, 404);
    }

    return c.json({ message }, 200);

  } catch (error: any) {
    console.error("Error deleting vehicle spec:", error);
    return c.json({ error: error.message || "Failed to delete vehicle spec" }, 500);
  }
};
