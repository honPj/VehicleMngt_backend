// src/Vehicles/vehicle.controllers.ts
import type { Context } from "hono";
import * as VehicleService from "./Vehicle.service.js";

// ✅ Get all Vehicles
export const getAllVehicles = async (c: Context) => {
  try {
    const vehicles = await VehicleService.getAllVehicles();
    return c.json(vehicles, 200);
  } catch (error: any) {
    console.error("Real SQL Error:", error);  // <-- log full error
    return c.json({ error: "Failed to fetch vehicles", details: error.message }, 500);
  }
};


// ✅ Get Vehicle by ID
export const getVehicleById = async (c: Context) => {
  const id = Number(c.req.param("vehicle_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicle ID" }, 400);

  try {
    const item = await VehicleService.getVehicleById(id);
    if (!item) return c.json({ error: "Vehicle not found" }, 404);
    return c.json(item, 200);
  } catch (error: any) {
    console.error("Error fetching vehicle:", error.message);
    return c.json({ error: "Failed to fetch vehicle" }, 500);
  }
};

// ✅ Create Vehicle
export const createVehicle = async (c: Context) => {
  try {
    const data = await c.req.json();
    const result = await VehicleService.createVehicle(data);
    return c.json({ message: result }, 201);
  } catch (error: any) {
    console.error("Error creating vehicle:", error.message);
    return c.json({ error: "Failed to create vehicle" }, 500);
  }
};

// ✅ Update Vehicle
export const updateVehicle = async (c: Context) => {
  const id = Number(c.req.param("vehicle_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicle ID" }, 400);

  try {
    const data = await c.req.json();
    const updated = await VehicleService.updateVehicle(id, data);
    if (!updated) return c.json({ error: "Vehicle not found" }, 404);
    return c.json({ message: "Vehicle updated successfully" }, 200);
  } catch (error: any) {
    console.error("Error updating vehicle:", error.message);
    return c.json({ error: "Failed to update vehicle" }, 500);
  }
};

// ✅ Delete Vehicle
export const deleteVehicle = async (c: Context) => {
  const id = Number(c.req.param("vehicle_id"));
  if (isNaN(id)) return c.json({ error: "Invalid vehicle ID" }, 400);

  try {
    const deleted = await VehicleService.deleteVehicle(id);
    if (deleted.includes("Failed")) return c.json({ error: "Vehicle not found or failed" }, 404);
    return c.json({ message: deleted }, 200);
  } catch (error: any) {
    console.error("Error deleting vehicle:", error.message);
    return c.json({ error: "Failed to delete vehicle" }, 500);
  }
};
