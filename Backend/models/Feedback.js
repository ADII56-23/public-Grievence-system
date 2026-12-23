import mongoose from "mongoose";
import { isMongoConnected } from "../config/db.js";
import { FileStore } from "../config/fileStore.js";

const feedbackSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, index: true },
    citizenId: { type: String, default: "" },
    citizenName: { type: String, required: true },
    citizenEmail: { type: String, default: "" },
    department: { type: String, default: "" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    resolutionSatisfaction: { type: String, default: "Satisfied" },
    speedSatisfaction: { type: String, default: "Fast" },
    officerPoliteness: { type: String, default: "Helpful" },
    officerRemark: { type: String, default: "" },
    acknowledgedByOfficer: { type: Boolean, default: false },
    officerName: { type: String, default: "" },
    officerDesignation: { type: String, default: "" }
  },
  { timestamps: true }
);

export const FeedbackModel = mongoose.models.Feedback || mongoose.model("Feedback", feedbackSchema);

export const FeedbackRepository = {
  async find(filters = {}) {
    const { department, complaintId, citizenId } = filters;
    if (isMongoConnected()) {
      const query = {};
      if (department && department !== "all") {
        query.department = new RegExp(department, "i");
      }
      if (complaintId) {
        query.complaintId = complaintId;
      }
      if (citizenId) {
        query.citizenId = citizenId;
      }
      return await FeedbackModel.find(query).sort({ createdAt: -1 });
    } else {
      let list = FileStore.find("feedback");
      if (department && department !== "all") {
        list = list.filter((f) => (f.department || "").toLowerCase().includes(department.toLowerCase()));
      }
      if (complaintId) {
        list = list.filter((f) => f.complaintId === complaintId);
      }
      if (citizenId) {
        list = list.filter((f) => f.citizenId === citizenId);
      }
      return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
  },

  async findById(id) {
    if (isMongoConnected()) {
      return await FeedbackModel.findOne({
        $or: [{ _id: mongoose.isValidObjectId(id) ? id : null }, { id: id }]
      });
    } else {
      return FileStore.findById("feedback", id);
    }
  },

  async create(data) {
    const fullData = {
      ...data,
      acknowledgedByOfficer: data.acknowledgedByOfficer || false,
      createdAt: data.createdAt || new Date().toISOString()
    };
    if (isMongoConnected()) {
      return await FeedbackModel.create(fullData);
    } else {
      return FileStore.create("feedback", fullData);
    }
  },

  async update(id, updates) {
    if (isMongoConnected()) {
      return await FeedbackModel.findOneAndUpdate(
        { $or: [{ _id: mongoose.isValidObjectId(id) ? id : null }, { id: id }] },
        updates,
        { new: true }
      );
    } else {
      return FileStore.findByIdAndUpdate("feedback", id, updates);
    }
  }
};
