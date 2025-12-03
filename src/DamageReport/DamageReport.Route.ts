
import { Hono } from "hono";
import * as DamageReportController from "./DamageReport.controller.js";

const damageReportRoutes = new Hono();

damageReportRoutes.get("/", DamageReportController.getAllDamageReports);
damageReportRoutes.get("/:damage_id", DamageReportController.getDamageReportById);
damageReportRoutes.post("/",  DamageReportController.createDamageReport);
damageReportRoutes.put("/:damage_id",  DamageReportController.updateDamageReport);
damageReportRoutes.delete("/:damage_id",  DamageReportController.deleteDamageReport);



export default damageReportRoutes;