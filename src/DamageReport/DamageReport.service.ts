// src/DamageReports/DamageReport.service.ts
import { getDbPool } from "../db/config.js";

export interface DamageReport {
  damage_id: number;
  booking_id: number | null;
  vehicle_make: string;
  vehicle_model: string;
  damage_type: string;
  damage_location: string;
  severity_level: string;
  description: string;
  photo_path: string | null;
  reported_date: Date;
}

export interface CreateDamageReportDTO {
  booking_id?: number | null;
  vehicle_make: string;
  vehicle_model: string;
  damage_type: string;
  damage_location: string;
  severity_level: string;
  description: string;
  photo_path?: string | null;
}

export interface UpdateDamageReportDTO {
  booking_id?: number | null;
  vehicle_make?: string;
  vehicle_model?: string;
  damage_type?: string;
  damage_location?: string;
  severity_level?: string;
  description?: string;
  photo_path?: string | null;
}

// ✅ Get all damage reports
export const getAllDamageReports = async (): Promise<DamageReport[]> => {
  const db = await getDbPool();
  const query = `
    SELECT * FROM VehicleDamageReports 
    ORDER BY reported_date DESC
  `;
  const result = await db.request().query(query);
  return result.recordset;
};

// ✅ Get damage report by ID
export const getDamageReportById = async (damage_id: number): Promise<DamageReport | null> => {
  const db = await getDbPool();
  const query = `
    SELECT * FROM VehicleDamageReports 
    WHERE damage_id = @damage_id
  `;
  const result = await db.request()
    .input("damage_id", damage_id)
    .query(query);
  
  if (!result.recordset.length) return null;
  return result.recordset[0];
};

// ✅ Create damage report
export const createDamageReport = async (data: CreateDamageReportDTO): Promise<string> => {
  const db = await getDbPool();
  const query = `
    INSERT INTO VehicleDamageReports 
    (booking_id, vehicle_make, vehicle_model, damage_type, damage_location, 
     severity_level, description, photo_path, reported_date)
    VALUES 
    (@booking_id, @vehicle_make, @vehicle_model, @damage_type, @damage_location,
     @severity_level, @description, @photo_path, GETDATE())
  `;
  
  try {
    const result = await db.request()
      .input("booking_id", data.booking_id ?? null)
      .input("vehicle_make", data.vehicle_make)
      .input("vehicle_model", data.vehicle_model)
      .input("damage_type", data.damage_type)
      .input("damage_location", data.damage_location)
      .input("severity_level", data.severity_level)
      .input("description", data.description)
      .input("photo_path", data.photo_path ?? null)
      .query(query);

    return result.rowsAffected[0] === 1
      ? "Damage report created successfully ✅"
      : "Failed to create damage report ❌";
  } catch (error: any) {
    // Check for foreign key constraint violation
    if (error.message.includes("foreign key constraint") || error.message.includes("547")) {
      return `Invalid booking ID: ${data.booking_id}`;
    }
    return `Failed to create damage report: ${error.message}`;
  }
};

// ✅ Update damage report
export const updateDamageReport = async (
  damage_id: number,
  data: UpdateDamageReportDTO
): Promise<DamageReport | null> => {
  const db = await getDbPool();
  const query = `
    UPDATE VehicleDamageReports
    SET
      booking_id = COALESCE(@booking_id, booking_id),
      vehicle_make = COALESCE(@vehicle_make, vehicle_make),
      vehicle_model = COALESCE(@vehicle_model, vehicle_model),
      damage_type = COALESCE(@damage_type, damage_type),
      damage_location = COALESCE(@damage_location, damage_location),
      severity_level = COALESCE(@severity_level, severity_level),
      description = COALESCE(@description, description),
      photo_path = COALESCE(@photo_path, photo_path),
      reported_date = reported_date
    WHERE damage_id = @damage_id
  `;
  
  try {
    const result = await db.request()
      .input("damage_id", damage_id)
      .input("booking_id", data.booking_id ?? null)
      .input("vehicle_make", data.vehicle_make ?? null)
      .input("vehicle_model", data.vehicle_model ?? null)
      .input("damage_type", data.damage_type ?? null)
      .input("damage_location", data.damage_location ?? null)
      .input("severity_level", data.severity_level ?? null)
      .input("description", data.description ?? null)
      .input("photo_path", data.photo_path ?? null)
      .query(query);

    if (result.rowsAffected[0] === 0) return null;
    return await getDamageReportById(damage_id);
  } catch (error: any) {
    if (error.message.includes("foreign key constraint") || error.message.includes("547")) {
      throw new Error(`Invalid booking ID: ${data.booking_id}`);
    }
    throw error;
  }
};

// ✅ Delete damage report
export const deleteDamageReport = async (damage_id: number): Promise<string> => {
  const db = await getDbPool();
  const query = "DELETE FROM VehicleDamageReports WHERE damage_id = @damage_id";

  try {
    const result = await db.request()
      .input("damage_id", damage_id)
      .query(query);
    
    return result.rowsAffected[0] === 1
      ? "Damage report deleted successfully 🗑️"
      : "Damage report not found or already deleted ⚠️";
  } catch (error: any) {
    return `Failed to delete damage report: ${error.message}`;
  }
};



  
