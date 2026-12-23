import bcrypt from "bcryptjs";
import { readCollection, writeCollection } from "./fileStore.js";
import { UserModel } from "../models/User.js";
import { ComplaintModel, buildDefaultTimeline } from "../models/Complaint.js";
import { FeedbackModel } from "../models/Feedback.js";
import { isMongoConnected } from "./db.js";

export const INITIAL_USERS = [
  {
    fullName: "Aditya Kumar",
    email: "citizen@civicflow.gov.in",
    mobile: "9876543210",
    phone: "+91 98765 43210",
    password: "password123",
    role: "citizen",
    citizenId: "CF-2026-8942",
    address: "Plot 124, Saheed Nagar",
    city: "Bhubaneswar",
    state: "Odisha",
    pincode: "751007",
    emergencyContact: "+91 91234 56789",
    preferredLanguage: "English",
    joinedDate: "February 2026"
  },
  {
    fullName: "Rajesh Kumar Das",
    email: "officer@bmc.gov.in",
    mobile: "9437012345",
    phone: "+91 94370 12345",
    password: "officer123",
    role: "authority",
    employeeId: "BMC-ENG-2024",
    designation: "Executive Engineer",
    department: "Bhubaneswar Municipal Corporation (BMC)",
    jurisdiction: "Ward 28, Sahid Nagar Zone",
    joinedDate: "March 2022"
  }
];

export const INITIAL_COMPLAINTS = [
  {
    complaintId: "OD-BMC-2026-9281",
    title: "Overflowing Garbage Bin & Waste Accumulation",
    description: "Solid waste container at Saheed Nagar vegetable market has been overflowing for 3 days causing foul stench and stray animal nuisance.",
    category: "Garbage & Waste Disposal",
    department: "Bhubaneswar Municipal Corporation (BMC)",
    priority: "High",
    status: "In Progress",
    location: {
      address: "Daily Market Square, Saheed Nagar",
      ward: "Ward 28",
      city: "Bhubaneswar",
      pincode: "751007",
      coordinates: { lat: 20.2915, lng: 85.8456 }
    },
    citizen: {
      id: "citizen_seed_01",
      name: "Aditya Kumar",
      email: "citizen@civicflow.gov.in",
      phone: "+91 98765 43210"
    },
    assignedOfficer: {
      id: "officer_seed_01",
      name: "Rajesh Kumar Das",
      designation: "Executive Engineer",
      department: "Bhubaneswar Municipal Corporation (BMC)",
      contact: "+91 94370 12345"
    },
    aiClassification: {
      category: "Garbage & Waste Disposal",
      department: "Bhubaneswar Municipal Corporation (BMC)",
      urgency: "High",
      confidence: 0.96,
      reasoning: "Detected municipal waste accumulation in market zone requiring immediate sanitation clearance"
    },
    statusHistory: [
      {
        status: "Registered",
        timestamp: "2026-11-08T09:15:00.000Z",
        updatedBy: "Aditya Kumar (Citizen)",
        role: "citizen",
        comment: "Citizen submitted waste report with photos"
      },
      {
        status: "Assigned",
        timestamp: "2026-11-08T10:30:00.000Z",
        updatedBy: "Rajesh Kumar Das (BMC)",
        role: "authority",
        comment: "Assigned to Ward 28 sanitation rapid action squad"
      },
      {
        status: "In Progress",
        timestamp: "2026-11-09T08:00:00.000Z",
        updatedBy: "Rajesh Kumar Das (BMC)",
        role: "authority",
        comment: "Compactor truck deployed to site for clearance"
      }
    ],
    estimatedCompletion: "12 Nov 2026",
    createdAt: "2026-11-08T09:15:00.000Z"
  },
  {
    complaintId: "OD-WAT-2026-7843",
    title: "Drinking Water Pipeline Leakage & Low Pressure",
    description: "Main underground drinking water distribution pipe ruptured near Niladri Vihar Sector 2, wasting potable water and flooding the access road.",
    category: "Drinking Water Supply",
    department: "Water Corporation of Odisha (WATCO)",
    priority: "Critical",
    status: "Resolved",
    location: {
      address: "Plot 312, Sector 2, Niladri Vihar",
      ward: "Ward 14",
      city: "Bhubaneswar",
      pincode: "751021",
      coordinates: { lat: 20.3245, lng: 85.8172 }
    },
    citizen: {
      id: "citizen_seed_01",
      name: "Aditya Kumar",
      email: "citizen@civicflow.gov.in",
      phone: "+91 98765 43210"
    },
    assignedOfficer: {
      id: "officer_wat_01",
      name: "Suresh Chandra Mohanty",
      designation: "Assistant Executive Engineer",
      department: "Water Corporation of Odisha (WATCO)",
      contact: "+91 94371 88990"
    },
    aiClassification: {
      category: "Drinking Water Supply",
      department: "Water Corporation of Odisha (WATCO)",
      urgency: "Critical",
      confidence: 0.98,
      reasoning: "Potable water pipeline rupture detected, prioritized as critical utility emergency"
    },
    statusHistory: [
      {
        status: "Registered",
        timestamp: "2026-11-06T08:00:00.000Z",
        updatedBy: "Aditya Kumar",
        role: "citizen",
        comment: "Emergency water rupture reported"
      },
      {
        status: "Assigned",
        timestamp: "2026-11-06T08:45:00.000Z",
        updatedBy: "WATCO Control Room",
        role: "authority",
        comment: "Emergency plumbing unit dispatched"
      },
      {
        status: "In Progress",
        timestamp: "2026-11-06T11:00:00.000Z",
        updatedBy: "Suresh Chandra Mohanty (WATCO)",
        role: "authority",
        comment: "Pipe excavation and sleeve replacement under way"
      },
      {
        status: "Resolved",
        timestamp: "2026-11-07T15:30:00.000Z",
        updatedBy: "Suresh Chandra Mohanty (WATCO)",
        role: "authority",
        comment: "Leak patched, pressure restored, road surface compacted"
      }
    ],
    resolutionNotes: "Replaced 4-inch ductile iron elbow collar and restored full normal water pressure.",
    resolvedAt: "2026-11-07T15:30:00.000Z",
    estimatedCompletion: "07 Nov 2026",
    createdAt: "2026-11-06T08:00:00.000Z"
  }
];

export const INITIAL_FEEDBACK = [
  {
    complaintId: "OD-WAT-2026-7843",
    citizenId: "citizen_seed_01",
    citizenName: "Aditya Kumar",
    citizenEmail: "citizen@civicflow.gov.in",
    department: "Water Corporation of Odisha (WATCO)",
    rating: 5,
    comment: "The repair crew arrived within 2 hours of posting this grievance and fixed the leaking main line before evening. Very impressed by the prompt response!",
    resolutionSatisfaction: "Very Satisfied",
    speedSatisfaction: "Fast",
    officerPoliteness: "Helpful",
    acknowledgedByOfficer: true,
    officerName: "Suresh Chandra Mohanty",
    officerDesignation: "Assistant Executive Engineer",
    officerRemark: "Thank you for alerting us promptly. Public vigilance helps us conserve precious drinking water.",
    createdAt: "2026-11-07T18:00:00.000Z"
  },
  {
    complaintId: "OD-BMC-2026-9281",
    citizenId: "citizen_seed_01",
    citizenName: "Aditya Kumar",
    citizenEmail: "citizen@civicflow.gov.in",
    department: "Bhubaneswar Municipal Corporation (BMC)",
    rating: 4,
    comment: "Sanitation workers inspected the area today. Looking forward to complete removal of accumulated waste.",
    resolutionSatisfaction: "Satisfied",
    speedSatisfaction: "Fast",
    officerPoliteness: "Helpful",
    acknowledgedByOfficer: false,
    createdAt: "2026-11-09T14:30:00.000Z"
  }
];

export async function seedInitialData() {
  try {
    // 1. Ensure FileStore is seeded
    const existingUsers = readCollection("users");
    if (existingUsers.length === 0) {
      const usersToSeed = await Promise.all(
        INITIAL_USERS.map(async (u, idx) => ({
          _id: `usr_${idx + 1}`,
          ...u,
          password: await bcrypt.hash(u.password, 10)
        }))
      );
      writeCollection("users", usersToSeed);
    }

    const existingComplaints = readCollection("complaints");
    if (existingComplaints.length === 0) {
      const complaintsWithTimeline = INITIAL_COMPLAINTS.map((c, idx) => ({
        _id: `cmp_${idx + 1}`,
        ...c,
        timeline: buildDefaultTimeline(c)
      }));
      writeCollection("complaints", complaintsWithTimeline);
    }

    const existingFeedback = readCollection("feedback");
    if (existingFeedback.length === 0) {
      const feedbackWithId = INITIAL_FEEDBACK.map((f, idx) => ({
        _id: `fb_${idx + 1}`,
        ...f
      }));
      writeCollection("feedback", feedbackWithId);
    }

    // 2. If MongoDB is connected, ensure MongoDB collections are seeded too
    if (isMongoConnected()) {
      const userCount = await UserModel.countDocuments();
      if (userCount === 0) {
        const usersToSeed = await Promise.all(
          INITIAL_USERS.map(async (u) => ({
            ...u,
            password: await bcrypt.hash(u.password, 10)
          }))
        );
        await UserModel.insertMany(usersToSeed);
        console.log("[Seed] MongoDB database seeded with default users.");
      }

      const complaintCount = await ComplaintModel.countDocuments();
      if (complaintCount === 0) {
        const complaintsWithTimeline = INITIAL_COMPLAINTS.map((c) => ({
          ...c,
          timeline: buildDefaultTimeline(c)
        }));
        await ComplaintModel.insertMany(complaintsWithTimeline);
        console.log("[Seed] MongoDB database seeded with initial complaints.");
      }

      const feedbackCount = await FeedbackModel.countDocuments();
      if (feedbackCount === 0) {
        await FeedbackModel.insertMany(INITIAL_FEEDBACK);
        console.log("[Seed] MongoDB database seeded with citizen feedback.");
      }
    }
  } catch (err) {
    console.warn("[Seed] Seeding notice:", err.message);
  }
}
