import express from "express";
import {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
  getStats,
  analyzeGrievanceAI
} from "../controllers/complaintController.js";
import { protect, optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats/summary", getStats);
router.post("/ai-analyze", optionalAuth, analyzeGrievanceAI);
router.get("/", getComplaints);
router.get("/:id", getComplaintById);
router.post("/", optionalAuth, createComplaint);
router.put("/:id/status", optionalAuth, updateComplaintStatus);
router.delete("/:id", protect, deleteComplaint);

export default router;
