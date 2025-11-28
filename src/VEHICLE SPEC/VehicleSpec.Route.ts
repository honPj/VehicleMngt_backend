// src/VehicleSpec/vehicleSpec.routes.ts
import { Hono } from "hono";
import * as VehicleSpecController from "./VehicleSpec.Controller.js";
import { adminRoleAuth } from "../Middleware/BearAuth.js";

const vehicleSpecRoutes = new Hono();

vehicleSpecRoutes.get("/", VehicleSpecController.getAllVehicleSpecs);
vehicleSpecRoutes.get("/:vehicleSpec_id", VehicleSpecController.getVehicleSpecById);
vehicleSpecRoutes.post("/", VehicleSpecController.createVehicleSpec);
vehicleSpecRoutes.put("/:vehicleSpec_id", VehicleSpecController.updateVehicleSpec);
vehicleSpecRoutes.delete("/:vehicleSpec_id", VehicleSpecController.deleteVehicleSpec);

export default vehicleSpecRoutes;
