import mongoose from "mongoose";
import { isMongoConnected } from "../config/db.js";
import { FileStore } from "../config/fileStore.js";

const timelineStageSchema = new mongoose.Schema(
  {
    stage: { type: Number, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    desc: { type: String, default: "" },
    date: { type: String, default: "" },
    status: { type: String, enum: ["completed", "in_progress", "pending"], default: "pending" }
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: String, default: () => new Date().toISOString() },
    updatedBy: { type: String, default: "System" },
    role: { type: String, default: "" },
    comment: { type: String, default: "" }
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    department: { type: String, required: true },
    priority: { type: String, enum: ["Critical", "High", "Medium", "Low"], default: "Medium" },
    status: {
      type: String,
      enum: ["Registered", "Assigned", "In Progress", "Resolved", "Closed", "Rejected", "Reopened"],
      default: "Registered"
    },
    location: {
      address: { type: String, default: "" },
      landmark: { type: String, default: "" },
      ward: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      pincode: { type: String, default: "" },
      coordinates: {
        lat: { type: Number, default: 20.2961 },
        lng: { type: Number, default: 85.8245 }
      }
    },
    citizen: {
      id: { type: String, default: "" },
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" }
    },
    assignedOfficer: {
      id: { type: String, default: "" },
      name: { type: String, default: "Pending Assignment" },
      designation: { type: String, default: "" },
      department: { type: String, default: "" },
      contact: { type: String, default: "" }
    },
    aiClassification: {
      category: { type: String, default: "" },
      department: { type: String, default: "" },
      urgency: { type: String, default: "Medium" },
      confidence: { type: Number, default: 0.95 },
      reasoning: { type: String, default: "" },
      detectedLanguage: { type: String, default: "English" },
      detectedLocation: { type: Object, default: () => ({}) }
    },
    originalLanguage: { type: String, default: "English" },
    originalTitle: { type: String, default: "" },
    originalDescription: { type: String, default: "" },
    translatedTitle: { type: String, default: "" },
    translatedDescription: { type: String, default: "" },
    timeline: [timelineStageSchema],
    statusHistory: [statusHistorySchema],
    attachments: [{ type: String }],
    resolutionNotes: { type: String, default: "" },
    resolvedAt: { type: Date, default: null },
    reopenReason: { type: String, default: "" },
    reopenProof: { type: String, default: "" },
    reopenedAt: { type: Date, default: null },
    estimatedCompletion: { type: String, default: "" }
  },
  { timestamps: true }
);

export const ComplaintModel = mongoose.models.Complaint || mongoose.model("Complaint", complaintSchema);

export function buildDefaultTimeline(complaint) {
  const regDate = complaint.createdAt
    ? new Date(complaint.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const estDate = complaint.estimatedCompletion || "Within 72 Hours";
  const deptName = complaint.department || "Municipal Corporation";
  const status = (complaint.status || "Registered").toLowerCase();

  const isReopened = status.includes("reopen");
  const isAssigned = ["assigned", "in progress", "resolved", "closed", "reopened"].includes(status) || isReopened;
  const isInProgress = ["in progress", "resolved", "closed", "reopened"].includes(status) || isReopened;
  const isResolved = ["resolved", "closed"].includes(status) && !isReopened;

  return [
    {
      stage: 1,
      title: "Grievance Registered",
      subtitle: regDate,
      desc: `Complaint submitted online and dispatched directly to ${deptName}.`,
      date: regDate,
      status: "completed"
    },
    {
      stage: 2,
      title: "Assigned to Department",
      subtitle: isAssigned ? (complaint.assignedOfficer?.name || "Duty Officer Assigned") : "Pending Assignment",
      desc: isAssigned
        ? `Forwarded to ${complaint.assignedOfficer?.name || "Duty Officer"} (${deptName}).`
        : `Awaiting initial review by ${deptName} duty officer.`,
      date: isAssigned ? "Assigned" : "Pending",
      status: isAssigned ? (isInProgress ? "completed" : "in_progress") : "pending"
    },
    {
      stage: 3,
      title: isReopened ? "Re-Inspection Dispatched" : "On-Site Inspection",
      subtitle: isReopened ? "Reopened by Citizen" : (isInProgress ? "Inspection Active" : "Pending"),
      desc: isReopened
        ? "Citizen reported unsatisfactory resolution with photo proof. Field officer re-dispatched."
        : (isInProgress ? "Field team deployed and on-site redressal inspection in progress." : "Field staff will inspect site."),
      date: isReopened ? "Reopened" : (isInProgress ? "Active" : "Pending"),
      status: isInProgress ? (isResolved ? "completed" : "in_progress") : "pending"
    },
    {
      stage: 4,
      title: "Final Redressal",
      subtitle: isResolved ? "Resolved" : (isReopened ? "Pending Re-resolution" : `Est. ${estDate}`),
      desc: isResolved
        ? "Grievance resolved, verified, and closed."
        : (isReopened ? "Redressal team alerted to address citizen feedback and resolve completely." : "Resolution confirmation."),
      date: isResolved ? "Resolved" : estDate,
      status: isResolved ? "completed" : "pending"
    }
  ];
}

export const ComplaintRepository = {
  async find(filters = {}) {
    const { department, status, citizenId, search } = filters;

    if (isMongoConnected()) {
      const query = {};
      if (department && department !== "all") {
        query.department = new RegExp(department, "i");
      }
      if (status && status !== "all") {
        query.status = new RegExp(`^${status}$`, "i");
      }
      if (citizenId) {
        query["citizen.id"] = citizenId;
      }
      if (search) {
        query.$or = [
          { complaintId: new RegExp(search, "i") },
          { title: new RegExp(search, "i") },
          { description: new RegExp(search, "i") },
          { "location.address": new RegExp(search, "i") }
        ];
      }
      return await ComplaintModel.find(query).sort({ createdAt: -1 });
    } else {
      let list = FileStore.find("complaints");
      if (department && department !== "all") {
        list = list.filter((c) => (c.department || "").toLowerCase().includes(department.toLowerCase()));
      }
      if (status && status !== "all") {
        list = list.filter((c) => (c.status || "").toLowerCase() === status.toLowerCase());
      }
      if (citizenId) {
        list = list.filter((c) => c.citizen?.id === citizenId || c.citizenId === citizenId);
      }
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(
          (c) =>
            (c.complaintId || "").toLowerCase().includes(s) ||
            (c.title || "").toLowerCase().includes(s) ||
            (c.description || "").toLowerCase().includes(s) ||
            (c.location?.address || "").toLowerCase().includes(s)
        );
      }
      return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
  },

  async findById(id) {
    if (isMongoConnected()) {
      return await ComplaintModel.findOne({
        $or: [{ complaintId: id }, { _id: mongoose.isValidObjectId(id) ? id : null }]
      });
    } else {
      return FileStore.findOne("complaints", (c) => c.complaintId === id || c._id === id || c.id === id);
    }
  },

  async create(data) {
    const complaintId = data.complaintId || `OD-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullData = {
      ...data,
      complaintId,
      status: data.status || "Registered",
      createdAt: data.createdAt || new Date().toISOString()
    };
    if (!fullData.timeline || fullData.timeline.length === 0) {
      fullData.timeline = buildDefaultTimeline(fullData);
    }
    if (!fullData.statusHistory || fullData.statusHistory.length === 0) {
      fullData.statusHistory = [
        {
          status: fullData.status,
          timestamp: new Date().toISOString(),
          updatedBy: fullData.citizen?.name || "Citizen",
          role: "citizen",
          comment: "Grievance registered in CivicFlow system"
        }
      ];
    }

    if (isMongoConnected()) {
      return await ComplaintModel.create(fullData);
    } else {
      return FileStore.create("complaints", fullData);
    }
  },

  async update(id, updates) {
    if (updates.status) {
      // Keep timeline synced with status changes
      updates.timeline = buildDefaultTimeline({ ...updates, status: updates.status });
    }

    if (isMongoConnected()) {
      return await ComplaintModel.findOneAndUpdate(
        { $or: [{ complaintId: id }, { _id: mongoose.isValidObjectId(id) ? id : null }] },
        updates,
        { new: true }
      );
    } else {
      return FileStore.findByIdAndUpdate("complaints", id, updates);
    }
  },

  async delete(id) {
    if (isMongoConnected()) {
      return await ComplaintModel.findOneAndDelete({
        $or: [{ complaintId: id }, { _id: mongoose.isValidObjectId(id) ? id : null }]
      });
    } else {
      return FileStore.findByIdAndDelete("complaints", id);
    }
  },

  async getStats(department = null) {
    const all = await this.find(department ? { department } : {});
    const total = all.length;
    const registered = all.filter((c) => (c.status || "").toLowerCase() === "registered").length;
    const assigned = all.filter((c) => (c.status || "").toLowerCase() === "assigned").length;
    const inProgress = all.filter((c) => (c.status || "").toLowerCase() === "in progress").length;
    const resolved = all.filter((c) => ["resolved", "closed"].includes((c.status || "").toLowerCase())).length;
    const critical = all.filter((c) => (c.priority || "").toLowerCase() === "critical").length;

    return {
      total,
      registered,
      assigned,
      inProgress,
      resolved,
      critical,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
    };
  }
};
