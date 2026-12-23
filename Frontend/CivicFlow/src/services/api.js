import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: {
    "Content-Type": "application/json"
  }
});

// Attach JWT token from localStorage if available
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("civicflow_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to determine if an error is a network connection issue (server offline)
function isNetworkError(err) {
  return !err.response || err.code === "ECONNABORTED" || err.message?.includes("Network Error");
}

/* ==========================================================================
   AUTHENTICATION API
   ========================================================================== */
export const authAPI = {
  async login(identifier, password, extraData = {}) {
    try {
      const payload = {
        identifier,
        password,
        ...(typeof extraData === "object" ? extraData : {})
      };
      const res = await client.post("/auth/login", payload);
      if (res.data?.token) {
        localStorage.setItem("civicflow_token", res.data.token);
      }
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true, error: "Backend server offline, falling back to local auth" };
      }
      return {
        success: false,
        message: err.response?.data?.message || err.message || "Login failed"
      };
    }
  },

  async register(userData) {
    try {
      const res = await client.post("/auth/register", userData);
      if (res.data?.token) {
        localStorage.setItem("civicflow_token", res.data.token);
      }
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true, error: "Backend server offline, falling back to local registration" };
      }
      return {
        success: false,
        message: err.response?.data?.message || err.message || "Registration failed"
      };
    }
  },

  async getMe() {
    try {
      const res = await client.get("/auth/me");
      return { success: true, user: res.data?.user };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return { success: false, message: err.response?.data?.message };
    }
  },

  async updateProfile(profileData) {
    try {
      const res = await client.put("/auth/profile", profileData);
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || "Profile update failed"
      };
    }
  },

  async getDemoUsers() {
    try {
      const res = await client.get("/auth/demo-users");
      return res.data?.users || [];
    } catch {
      return null;
    }
  }
};

/* ==========================================================================
   COMPLAINTS API
   ========================================================================== */
export const complaintAPI = {
  async getAll(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.department && filters.department !== "all") params.append("department", filters.department);
      if (filters.status && filters.status !== "all") params.append("status", filters.status);
      if (filters.citizenId) params.append("citizenId", filters.citizenId);
      if (filters.search) params.append("search", filters.search);

      const res = await client.get(`/complaints?${params.toString()}`);
      return { success: true, data: res.data?.data || [] };
    } catch (err) {
      return { offline: true, error: err.message };
    }
  },

  async getById(id) {
    try {
      const res = await client.get(`/complaints/${encodeURIComponent(id)}`);
      return { success: true, data: res.data?.data };
    } catch (err) {
      return { offline: true, error: err.message };
    }
  },

  async analyzeGrievance(complaintData) {
    try {
      const res = await client.post("/complaints/ai-analyze", complaintData, { timeout: 30000 });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async create(complaintData) {
    try {
      const res = await client.post("/complaints", complaintData);
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || "Failed to submit grievance"
      };
    }
  },

  async updateStatus(id, updateData) {
    try {
      const res = await client.put(`/complaints/${encodeURIComponent(id)}/status`, updateData);
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update status"
      };
    }
  },

  async delete(id) {
    try {
      const res = await client.delete(`/complaints/${encodeURIComponent(id)}`);
      return { success: true, ...res.data };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  async getStats(department = null) {
    try {
      const url = department ? `/complaints/stats/summary?department=${encodeURIComponent(department)}` : "/complaints/stats/summary";
      const res = await client.get(url);
      return { success: true, data: res.data?.data };
    } catch (err) {
      return { offline: true, error: err.message };
    }
  }
};

/* ==========================================================================
   FEEDBACK API
   ========================================================================== */
export const feedbackAPI = {
  async getAll(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.department && filters.department !== "all") params.append("department", filters.department);
      if (filters.complaintId) params.append("complaintId", filters.complaintId);
      if (filters.citizenId) params.append("citizenId", filters.citizenId);

      const res = await client.get(`/feedback?${params.toString()}`);
      return { success: true, data: res.data?.data || [] };
    } catch (err) {
      return { offline: true, error: err.message };
    }
  },

  async submit(feedbackData) {
    try {
      const res = await client.post("/feedback", feedbackData);
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || "Feedback submission failed"
      };
    }
  },

  async acknowledge(id, remarkData) {
    try {
      const res = await client.put(`/feedback/${encodeURIComponent(id)}/acknowledge`, remarkData);
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || "Acknowledgment failed"
      };
    }
  }
};

/* ==========================================================================
   AI CHAT & CIVIC ASSISTANT API
   ========================================================================== */
export const chatAPI = {
  async sendMessage(message, history = [], language = "en") {
    try {
      const res = await client.post("/chat", { message, history, language }, { timeout: 30000 });
      return { success: true, ...res.data };
    } catch (err) {
      if (isNetworkError(err)) {
        return { offline: true };
      }
      return {
        success: false,
        message: err.response?.data?.message || err.message
      };
    }
  }
};

/* ==========================================================================
   HEALTH API
   ========================================================================== */
export const healthAPI = {
  async check() {
    try {
      const res = await client.get("/health");
      return { online: true, ...res.data };
    } catch {
      return { online: false };
    }
  }
};

export default client;

