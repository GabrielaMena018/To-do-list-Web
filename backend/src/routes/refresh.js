// src/routes/refresh.js
import express from "express";
import refreshController from "../controllers/refreshController.js";

const router = express.Router();

// POST /api/refresh → renueva el Access Token usando la cookie del Refresh Token
router.route("/").post(refreshController.refresh);

export default router;
