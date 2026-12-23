import express from "express";
import { getFeedback, submitFeedback, acknowledgeFeedback } from "../controllers/feedbackController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getFeedback);
router.post("/", optionalAuth, submitFeedback);
router.put("/:id/acknowledge", optionalAuth, acknowledgeFeedback);

export default router;
