import { ComplaintRepository, buildDefaultTimeline } from "../models/Complaint.js";
import { analyzeAndTranslateGrievance } from "../services/aiService.js";

// Helper to generate official complaint tracking ID with dynamic state jurisdiction prefix
const generateGovtComplaintId = (department, detectedLocation = {}) => {
  let statePrefix = detectedLocation?.stateCode || "";
  const dept = (department || "").toLowerCase();
  const stateStr = (detectedLocation?.state || "").toLowerCase();
  const cityStr = (detectedLocation?.city || "").toLowerCase();

  if (!statePrefix) {
    if (dept.includes("jalandhar") || dept.includes("punjab") || dept.includes("mcj") || dept.includes("pspcl") || stateStr.includes("punjab") || cityStr.includes("jalandhar")) {
      statePrefix = "PB";
    } else if (dept.includes("delhi") || dept.includes("mcd") || dept.includes("djb") || stateStr.includes("delhi")) {
      statePrefix = "DL";
    } else if (dept.includes("mumbai") || dept.includes("bmc - mumbai") || dept.includes("pune") || stateStr.includes("maharashtra")) {
      statePrefix = "MH";
    } else if (dept.includes("bengaluru") || dept.includes("bbmp") || stateStr.includes("karnataka")) {
      statePrefix = "KA";
    } else if (dept.includes("odisha") || dept.includes("bmc") || dept.includes("watco") || dept.includes("tpcodl") || stateStr.includes("odisha") || cityStr.includes("bhubaneswar")) {
      statePrefix = "OD";
    } else {
      statePrefix = "IN";
    }
  }

  let code = "GEN";
  if (dept.includes("mcj")) code = "MCJ";
  else if (dept.includes("mcd")) code = "MCD";
  else if (dept.includes("bbmp")) code = "BBMP";
  else if (dept.includes("bmc")) code = "BMC";
  else if (dept.includes("watco") || dept.includes("water") || dept.includes("pwssb")) code = "WAT";
  else if (dept.includes("electric") || dept.includes("power") || dept.includes("pspcl") || dept.includes("tpcodl")) code = "ELE";
  else if (dept.includes("road") || dept.includes("pwd") || dept.includes("works")) code = "PWD";
  else if (dept.includes("drain") || dept.includes("sewer") || dept.includes("sanitat")) code = "SAN";
  else if (dept.includes("municipal")) code = "MUN";

  const num = Math.floor(1000 + Math.random() * 9000);
  return `${statePrefix}-${code}-2026-${num}`;
};

// @desc    Get all complaints with filters
// @route   GET /api/complaints
// @access  Public / Optional Auth
export const getComplaints = async (req, res) => {
  try {
    const { department, status, citizenId, search } = req.query;
    const complaints = await ComplaintRepository.find({
      department,
      status,
      citizenId,
      search
    });

    res.json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch complaints: " + err.message
    });
  }
};

// @desc    Get single complaint by ID or Tracking ID
// @route   GET /api/complaints/:id
// @access  Public
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await ComplaintRepository.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint not found with ID: ${req.params.id}`
      });
    }

    res.json({
      success: true,
      data: complaint
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving complaint: " + err.message
    });
  }
};

// @desc    Pre-submission AI Analysis: translate grievance & auto-route to department
// @route   POST /api/complaints/ai-analyze
// @access  Public
export const analyzeGrievanceAI = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title && !description) {
      return res.status(400).json({
        success: false,
        message: "Title or description is required for AI analysis."
      });
    }

    const analysis = await analyzeAndTranslateGrievance({ title, description, category });
    res.json({
      success: true,
      data: analysis
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "AI analysis failed: " + err.message
    });
  }
};

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Public / Authenticated
export const createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      department,
      priority,
      location,
      attachments,
      aiClassification,
      citizen,
      originalLanguage,
      originalTitle,
      originalDescription
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Complaint title and detailed description are required."
      });
    }

    // Run AI analysis if not explicitly provided or if user asks for auto-triage
    let finalTitle = title;
    let finalDescription = description;
    let finalCategory = category;
    let finalDept = department;
    let finalPriority = priority;
    let finalAI = aiClassification;
    let origLang = originalLanguage || "English";
    let origTitle = originalTitle || title;
    let origDesc = originalDescription || description;
    let detectedLoc = aiClassification?.detectedLocation || null;

    // If aiClassification not supplied or department not explicit, run AI analysis
    if (!aiClassification || !department || department === "Auto-Detect (JanSamadhan AI)") {
      try {
        const aiResult = await analyzeAndTranslateGrievance({ title, description, category });
        if (aiResult) {
          finalTitle = aiResult.translatedTitle || title;
          finalDescription = aiResult.translatedDescription || description;
          finalCategory = aiResult.category || category || "General Public Grievance";
          finalDept = aiResult.department || department;
          finalPriority = aiResult.priority || priority || "Medium";
          origLang = aiResult.originalLanguage || "English";
          origTitle = title;
          origDesc = description;
          detectedLoc = aiResult.detectedLocation || null;
          finalAI = {
            category: finalCategory,
            department: finalDept,
            urgency: finalPriority,
            confidence: aiResult.confidence || 0.96,
            reasoning: aiResult.reasoning || "Classified and geo-routed by JanSamadhan AI Engine.",
            detectedLanguage: origLang,
            detectedLocation: detectedLoc
          };
        }
      } catch (e) {
        console.warn("[Complaint Controller] AI triage warning:", e.message);
      }
    }

    const dept = finalDept || (detectedLoc?.city ? `Municipal Corporation ${detectedLoc.city}` : "Municipal Corporation (Local Urban Body)");
    const complaintId = generateGovtComplaintId(dept, detectedLoc);

    // Citizen details from auth or body
    const citizenInfo = req.user
      ? {
          id: req.user._id || req.user.id || req.user.citizenId,
          name: req.user.fullName || "Citizen",
          email: req.user.email || "",
          phone: req.user.phone || req.user.mobile || ""
        }
      : citizen || {
          id: "guest-" + Date.now().toString(36),
          name: "Anonymous Citizen",
          email: "",
          phone: ""
        };

    const resolvedLocation = location || (detectedLoc?.hasSpecificLocation ? {
      address: `${detectedLoc.area ? detectedLoc.area + ', ' : ''}${detectedLoc.city}, ${detectedLoc.state}`,
      city: detectedLoc.city || "Urban District",
      state: detectedLoc.state || "India",
      pincode: ""
    } : { address: "Civic Redressal Ward", city: "Municipal Division", pincode: "" });

    const newComplaint = await ComplaintRepository.create({
      complaintId,
      title: finalTitle,
      description: finalDescription,
      translatedTitle: finalTitle,
      translatedDescription: finalDescription,
      category: finalCategory || "General Public Grievance",
      department: dept,
      priority: finalPriority || "Medium",
      status: "Registered",
      location: resolvedLocation,
      citizen: citizenInfo,
      attachments: attachments || [],
      originalLanguage: origLang,
      originalTitle: origTitle,
      originalDescription: origDesc,
      aiClassification: finalAI || {
        category: finalCategory || "General",
        department: dept,
        urgency: finalPriority || "Medium",
        confidence: 0.95,
        reasoning: "Classified using automated geo-jurisdiction grievance taxonomy",
        detectedLanguage: origLang,
        detectedLocation: detectedLoc
      },
      estimatedCompletion: finalPriority === "Critical" ? "Within 24 Hours" : "Within 72 Hours"
    });

    res.status(201).json({
      success: true,
      message: `Grievance registered successfully with ID ${complaintId}.`,
      data: newComplaint
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to create complaint: " + err.message
    });
  }
};

// @desc    Update complaint status, assign officer, or add remarks / reopen
// @route   PUT /api/complaints/:id/status
// @access  Private / Authenticated
export const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      priority,
      remark,
      comment,
      assignedOfficer,
      resolutionNotes,
      reopenReason,
      reopenProof,
      citizenName
    } = req.body;

    const existing = await ComplaintRepository.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Complaint not found with ID: ${id}`
      });
    }

    const newStatus = status || existing.status;
    const isReopenAction = newStatus.toLowerCase().includes("reopen");

    const actorName = req.user
      ? req.user.fullName
      : (citizenName || (isReopenAction ? "Citizen" : "Authority Officer"));
    const actorRole = req.user?.role || (isReopenAction ? "citizen" : "authority");
    const actorDept = req.user?.department || (isReopenAction ? "Citizen Grievance Cell" : existing.department);

    // Create history entry
    const historyEntry = {
      status: newStatus,
      timestamp: new Date().toISOString(),
      updatedBy: `${actorName} (${actorDept})`,
      role: actorRole,
      comment:
        remark ||
        comment ||
        (isReopenAction
          ? `Grievance reopened by citizen. Reason: ${reopenReason || "Unsatisfactory resolution"}${reopenProof ? " (Photo proof attached)" : ""}`
          : `Status updated to ${newStatus}`)
    };

    const existingHistory = existing.statusHistory || [];
    const updatedHistory = [...existingHistory, historyEntry];

    const updates = {
      status: newStatus,
      statusHistory: updatedHistory
    };

    if (priority) {
      updates.priority = priority;
    }

    if (assignedOfficer) {
      updates.assignedOfficer = assignedOfficer;
    }

    if (resolutionNotes) {
      updates.resolutionNotes = resolutionNotes;
    }

    if (isReopenAction) {
      updates.reopenReason = reopenReason || remark || "";
      updates.reopenedAt = new Date().toISOString();
      if (reopenProof) {
        updates.reopenProof = reopenProof;
        const currentAttachments = Array.isArray(existing.attachments) ? existing.attachments : [];
        if (!currentAttachments.includes(reopenProof)) {
          updates.attachments = [...currentAttachments, reopenProof];
        }
      }
    } else if (["resolved", "closed"].includes(newStatus.toLowerCase())) {
      updates.resolvedAt = new Date().toISOString();
    }

    // Synchronize 4-stage timeline
    updates.timeline = buildDefaultTimeline({
      ...(existing.toObject?.() || existing),
      ...updates,
      status: newStatus
    });

    const updatedComplaint = await ComplaintRepository.update(id, updates);

    res.json({
      success: true,
      message: `Complaint status updated to ${newStatus}.`,
      data: updatedComplaint
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Status update failed: " + err.message
    });
  }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Admin / Authority)
export const deleteComplaint = async (req, res) => {
  try {
    const deleted = await ComplaintRepository.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found or already deleted."
      });
    }

    res.json({
      success: true,
      message: "Complaint deleted successfully."
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Deletion failed: " + err.message
    });
  }
};

// @desc    Get grievance statistics & analytics
// @route   GET /api/complaints/stats/summary
// @access  Public
export const getStats = async (req, res) => {
  try {
    const { department } = req.query;
    const stats = await ComplaintRepository.getStats(department);
    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to calculate stats: " + err.message
    });
  }
};
