
import { getDbPool } from "../db/config.js";

export interface VehicleSpecResponse {
  vehicleSpec_id: number;
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: string;
  transmission: string;
  seating_capacity: number;
  color: string;
  features?: string;
}

export const getAllVehicleSpecs = async (): Promise<VehicleSpecResponse[]> => {
  const db = await getDbPool();

  const query = `
    SELECT vehicleSpec_id, manufacturer, model, year, fuel_type, engine_capacity, transmission, seating_capacity, color, features
    FROM VehicleSpecifications
    ORDER BY vehicleSpec_id DESC
  `;

  const result = await db.request().query(query);
  return result.recordset as VehicleSpecResponse[];
};

export const getVehicleSpecById = async (vehicleSpec_id: number): Promise<VehicleSpecResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT vehicleSpec_id, manufacturer, model, year, fuel_type, engine_capacity, transmission, seating_capacity, color, features
    FROM VehicleSpecifications
    WHERE vehicleSpec_id = @vehicleSpec_id
  `;
  const result = await db.request().input("vehicleSpec_id", vehicleSpec_id).query(query);
  if (!result.recordset.length) return null;
  return result.recordset[0] as VehicleSpecResponse;
};

export const createVehicleSpec = async (data: {
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: string;
  transmission: string;
  seating_capacity: number;
  color: string;
  features?: string;
}): Promise<string> => {
  const db = await getDbPool();
  const query = `
    INSERT INTO VehicleSpecifications (manufacturer, model, year, fuel_type, engine_capacity, transmission, seating_capacity, color, features)
    VALUES (@manufacturer, @model, @year, @fuel_type, @engine_capacity, @transmission, @seating_capacity, @color, @features)
  `;
  const result = await db.request()
    .input("manufacturer", data.manufacturer)
    .input("model", data.model)
    .input("year", data.year)
    .input("fuel_type", data.fuel_type)
    .input("engine_capacity", data.engine_capacity)
    .input("transmission", data.transmission)
    .input("seating_capacity", data.seating_capacity)
    .input("color", data.color)
    .input("features", data.features || "")
    .query(query);

  return result.rowsAffected[0] === 1
    ? "Vehicle spec created successfully ✅"
    : "Failed to create vehicle spec ❌";
};

export const updateVehicleSpec = async (
  vehicleSpec_id: number,
  data: Partial<{
    manufacturer: string;
    model: string;
    year: number;
    fuel_type: string;
    engine_capacity: string;
    transmission: string;
    seating_capacity: number;
    color: string;
    features?: string;
  }>
): Promise<VehicleSpecResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE VehicleSpecifications
    SET
      manufacturer = COALESCE(@manufacturer, manufacturer),
      model = COALESCE(@model, model),
      year = COALESCE(@year, year),
      fuel_type = COALESCE(@fuel_type, fuel_type),
      engine_capacity = COALESCE(@engine_capacity, engine_capacity),
      transmission = COALESCE(@transmission, transmission),
      seating_capacity = COALESCE(@seating_capacity, seating_capacity),
      color = COALESCE(@color, color),
      features = COALESCE(@features, features)
    WHERE vehicleSpec_id = @vehicleSpec_id
  `;
  await db.request()
    .input("vehicleSpec_id", vehicleSpec_id)
    .input("manufacturer", data.manufacturer ?? null)
    .input("model", data.model ?? null)
    .input("year", data.year ?? null)
    .input("fuel_type", data.fuel_type ?? null)
    .input("engine_capacity", data.engine_capacity ?? null)
    .input("transmission", data.transmission ?? null)
    .input("seating_capacity", data.seating_capacity ?? null)
    .input("color", data.color ?? null)
    .input("features", data.features ?? null)
    .query(query);

  return await getVehicleSpecById(vehicleSpec_id);
};


export const deleteVehicleSpec = async (vehicleSpec_id: number): Promise<string> => {
  const db = await getDbPool();

  // 1️⃣ Check if any vehicles reference this spec
  const check = await db.request()
    .input("vehicleSpec_id", vehicleSpec_id)
    .query("SELECT COUNT(*) AS count FROM Vehicles WHERE vehicleSpec_id = @vehicleSpec_id");

  if (check.recordset[0].count > 0) {
    return `Cannot delete vehicle spec: ${check.recordset[0].count} vehicle(s) are using this spec`;
  }

  // 2️⃣ Delete the vehicle spec if no vehicles reference it
  const result = await db.request()
    .input("vehicleSpec_id", vehicleSpec_id)
    .query("DELETE FROM VehicleSpecifications WHERE vehicleSpec_id = @vehicleSpec_id");

  return result.rowsAffected[0] === 1
    ? "Vehicle spec deleted successfully 🗑️"
    : "Vehicle spec not found or failed to delete ⚠️";
};
;