import { FeedbackRepository } from "../models/Feedback.js";
import { ComplaintRepository } from "../models/Complaint.js";

// @desc    Get feedback list (filter by department or complaint)
// @route   GET /api/feedback
// @access  Public
export const getFeedback = async (req, res) => {
  try {
    const { department, complaintId, citizenId } = req.query;
    const feedbackList = await FeedbackRepository.find({
      department,
      complaintId,
      citizenId
    });

    res.json({
      success: true,
      count: feedbackList.length,
      data: feedbackList
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch feedback: " + err.message
    });
  }
};

// @desc    Submit citizen feedback on resolved grievance
// @route   POST /api/feedback
// @access  Public / Authenticated
export const submitFeedback = async (req, res) => {
  try {
    const {
      complaintId,
      rating,
      comment,
      department,
      resolutionSatisfaction,
      speedSatisfaction,
      officerPoliteness,
      citizenName
    } = req.body;

    if (!complaintId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Complaint ID, rating (1-5), and feedback comment are required."
      });
    }

    // Attempt to lookup complaint for department context
    const complaint = await ComplaintRepository.findById(complaintId);
    const resolvedDept = department || complaint?.department || "Bhubaneswar Municipal Corporation (BMC)";

    const feedback = await FeedbackRepository.create({
      complaintId,
      citizenId: req.user ? (req.user._id || req.user.id || req.user.citizenId) : "",
      citizenName: req.user?.fullName || citizenName || "Citizen User",
      citizenEmail: req.user?.email || "",
      department: resolvedDept,
      rating: Number(rating),
      comment,
      resolutionSatisfaction: resolutionSatisfaction || "Satisfied",
      speedSatisfaction: speedSatisfaction || "Fast",
      officerPoliteness: officerPoliteness || "Helpful",
      acknowledgedByOfficer: false
    });

    res.status(201).json({
      success: true,
      message: "Thank you! Your feedback has been recorded and submitted to the department.",
      data: feedback
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Feedback submission failed: " + err.message
    });
  }
};

// @desc    Acknowledge citizen feedback (Authority)
// @route   PUT /api/feedback/:id/acknowledge
// @access  Private (Authority)
export const acknowledgeFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { officerRemark } = req.body;

    const existing = await FeedbackRepository.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Feedback entry not found."
      });
    }

    const officerName = req.user?.fullName || "Assigned Officer";
    const officerDesignation = req.user?.designation || "Department Official";

    const updated = await FeedbackRepository.update(id, {
      acknowledgedByOfficer: true,
      officerRemark: officerRemark || "Acknowledged with thanks. Feedback reviewed by department.",
      officerName,
      officerDesignation
    });

    res.json({
      success: true,
      message: "Feedback acknowledged successfully.",
      data: updated
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to acknowledge feedback: " + err.message
    });
  }
};
