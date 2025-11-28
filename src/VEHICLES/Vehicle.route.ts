// src/Vehicles/vehicle.routes.ts
import { Hono } from "hono";
import * as VehicleCotroller from "./Vehicle.Controller.js";
import { adminRoleAuth } from "../Middleware/BearAuth.js";

const vehicleRoutes = new Hono();

vehicleRoutes.get("/", VehicleCotroller.getAllVehicles);
vehicleRoutes.get("/:vehicle_id", VehicleCotroller.getVehicleById);
vehicleRoutes.post("/", VehicleCotroller.createVehicle);
vehicleRoutes.put("/:vehicle_id", VehicleCotroller.updateVehicle);
vehicleRoutes.delete("/:vehicle_id", VehicleCotroller.deleteVehicle);

export default vehicleRoutes;
