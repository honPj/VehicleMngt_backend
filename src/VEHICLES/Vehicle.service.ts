import { getDbPool } from "../db/config.js";

export interface VehicleSpec {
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

export interface VehicleResponse {
  vehicle_id: number;
  vehicleSpec_id: number;
  rental_rate: number;
  availability: boolean;
  created_at?: Date;
  updated_at?: Date;
  spec: VehicleSpec | null;
}

// ✅ Get all vehicles
export const getAllVehicles = async (): Promise<VehicleResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT v.vehicle_id, v.vehicleSpec_id, v.rental_rate, v.availability, v.created_at, v.updated_at,
           s.vehicleSpec_id AS spec_vehicleSpec_id, s.manufacturer, s.model, s.year, s.fuel_type, 
           s.engine_capacity, s.transmission, s.seating_capacity, s.color, s.features
    FROM Vehicles v
    LEFT JOIN VehicleSpecifications s ON v.vehicleSpec_id = s.vehicleSpec_id
    ORDER BY v.vehicle_id DESC
  `;
  const result = await db.request().query(query);

  return result.recordset.map((row: any) => ({
    vehicle_id: row.vehicle_id,
    vehicleSpec_id: row.vehicleSpec_id,
    rental_rate: row.rental_rate,
    availability: !!row.availability,
    created_at: row.created_at,
    updated_at: row.updated_at,
    spec: row.spec_vehicleSpec_id
      ? {
          vehicleSpec_id: row.spec_vehicleSpec_id,
          manufacturer: row.manufacturer,
          model: row.model,
          year: row.year,
          fuel_type: row.fuel_type,
          engine_capacity: row.engine_capacity,
          transmission: row.transmission,
          seating_capacity: row.seating_capacity,
          color: row.color,
          features: row.features,
        }
      : null,
  }));
};

// ✅ Get vehicle by ID
export const getVehicleById = async (vehicle_id: number): Promise<VehicleResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT v.vehicle_id, v.vehicleSpec_id, v.rental_rate, v.availability, v.created_at, v.updated_at,
           s.vehicleSpec_id AS spec_vehicleSpec_id, s.manufacturer, s.model, s.year, s.fuel_type, 
           s.engine_capacity, s.transmission, s.seating_capacity, s.color, s.features
    FROM Vehicles v
    LEFT JOIN VehicleSpecifications s ON v.vehicleSpec_id = s.vehicleSpec_id
    WHERE v.vehicle_id = @vehicle_id
  `;
  const result = await db.request().input("vehicle_id", vehicle_id).query(query);
  if (!result.recordset.length) return null;

  const row = result.recordset[0];
  return {
    vehicle_id: row.vehicle_id,
    vehicleSpec_id: row.vehicleSpec_id,
    rental_rate: row.rental_rate,
    availability: !!row.availability,
    created_at: row.created_at,
    updated_at: row.updated_at,
    spec: row.spec_vehicleSpec_id
      ? {
          vehicleSpec_id: row.spec_vehicleSpec_id,
          manufacturer: row.manufacturer,
          model: row.model,
          year: row.year,
          fuel_type: row.fuel_type,
          engine_capacity: row.engine_capacity,
          transmission: row.transmission,
          seating_capacity: row.seating_capacity,
          color: row.color,
          features: row.features,
        }
      : null,
  };
};

// ✅ Create vehicle
export const createVehicle = async (data: {
  vehicleSpec_id: number;
  rental_rate: number;
  availability?: boolean;
}): Promise<string> => {
  const db = await getDbPool();
  const query = `
    INSERT INTO Vehicles (vehicleSpec_id, rental_rate, availability)
    VALUES (@vehicleSpec_id, @rental_rate, @availability)
  `;
  try {
    const result = await db.request()
      .input("vehicleSpec_id", data.vehicleSpec_id)
      .input("rental_rate", data.rental_rate)
      .input("availability", data.availability ?? 1)
      .query(query);

    return result.rowsAffected[0] === 1
      ? "Vehicle created successfully ✅"
      : "Failed to create vehicle ❌";
  } catch (error: any) {
    return `Failed to create vehicle: ${error.message}`;
  }
};

// ✅ Update vehicle
export const updateVehicle = async (
  vehicle_id: number,
  data: Partial<{ vehicleSpec_id: number; rental_rate: number; availability: boolean; }>
): Promise<VehicleResponse | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE Vehicles
    SET
      vehicleSpec_id = COALESCE(@vehicleSpec_id, vehicleSpec_id),
      rental_rate = COALESCE(@rental_rate, rental_rate),
      availability = COALESCE(@availability, availability)
    WHERE vehicle_id = @vehicle_id
  `;
  await db.request()
    .input("vehicle_id", vehicle_id)
    .input("vehicleSpec_id", data.vehicleSpec_id ?? null)
    .input("rental_rate", data.rental_rate ?? null)
    .input("availability", data.availability ?? null)
    .query(query);

  return await getVehicleById(vehicle_id);
};

// ✅ Delete vehicle
export const deleteVehicle = async (vehicle_id: number): Promise<string> => {
  const db = await getDbPool();
  const query = "DELETE FROM Vehicles WHERE vehicle_id = @vehicle_id";

  try {
    const result = await db.request().input("vehicle_id", vehicle_id).query(query);
    return result.rowsAffected[0] === 1
      ? "Vehicle deleted successfully 🗑️"
      : "Failed to delete vehicle ⚠️";
  } catch (error: any) {
    if (error.message.includes("REFERENCE constraint")) {
      return `Cannot delete vehicle: it is used in other records (e.g., bookings)`;
    }
    return `Failed to delete vehicle: ${error.message}`;
  }
};
