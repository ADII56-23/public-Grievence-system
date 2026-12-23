import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { isMongoConnected } from "../config/db.js";
import { FileStore } from "../config/fileStore.js";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, default: "" },
    phone: { type: String, default: "" },
    password: { type: String, required: true },
    role: { type: String, enum: ["citizen", "authority", "admin"], default: "citizen" },
    citizenId: { type: String, default: "" },
    employeeId: { type: String, default: "" },
    department: { type: String, default: "" },
    designation: { type: String, default: "" },
    jurisdiction: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    pincode: { type: String, default: "" },
    emergencyContact: { type: String, default: "" },
    preferredLanguage: { type: String, default: "English" },
    joinedDate: { type: String, default: () => new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" }) }
  },
  { timestamps: true }
);

userSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);

export const UserRepository = {
  async findByIdentifier(identifier) {
    const cleanId = (identifier || "").trim().toLowerCase();
    if (isMongoConnected()) {
      return await UserModel.findOne({
        $or: [
          { email: cleanId },
          { mobile: identifier },
          { phone: identifier },
          { employeeId: identifier },
          { employeeId: cleanId }
        ]
      });
    } else {
      return FileStore.findOne("users", (u) => {
        const uEmail = (u.email || "").toLowerCase();
        const uMob = (u.mobile || "").trim();
        const uEmp = (u.employeeId || "").toLowerCase();
        const uPhone = (u.phone || "").replace(/[^0-9]/g, "");
        const rawClean = cleanId.replace(/[^0-9]/g, "");
        return (
          uEmail === cleanId ||
          uEmp === cleanId ||
          uEmp === (identifier || "").toLowerCase() ||
          uMob === identifier ||
          (rawClean.length >= 10 && uPhone.includes(rawClean))
        );
      });
    }
  },

  async findById(id) {
    if (isMongoConnected()) {
      return await UserModel.findById(id).select("-password");
    } else {
      const u = FileStore.findById("users", id);
      if (u) {
        const { password, ...rest } = u;
        return rest;
      }
      return null;
    }
  },

  async create(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const dataToSave = {
      ...userData,
      password: hashedPassword,
      joinedDate: userData.joinedDate || new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    };

    if (isMongoConnected()) {
      const newUser = await UserModel.create(dataToSave);
      return newUser;
    } else {
      const saved = FileStore.create("users", dataToSave);
      return saved;
    }
  },

  async update(id, updates) {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    if (isMongoConnected()) {
      return await UserModel.findByIdAndUpdate(id, updates, { new: true }).select("-password");
    } else {
      const updated = FileStore.findByIdAndUpdate("users", id, updates);
      if (updated) {
        const { password, ...rest } = updated;
        return rest;
      }
      return null;
    }
  },

  async getAll() {
    if (isMongoConnected()) {
      return await UserModel.find().select("-password");
    } else {
      return FileStore.find("users").map((u) => {
        const { password, ...rest } = u;
        return rest;
      });
    }
  },

  async comparePassword(enteredPassword, hashedPassword) {
    if (enteredPassword === hashedPassword) return true;
    try {
      return await bcrypt.compare(enteredPassword, hashedPassword);
    } catch {
      return false;
    }
  }
};
