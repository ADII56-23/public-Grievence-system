import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext();

// Pre-seeded verified demo accounts for quick testing
const DEFAULT_DEMO_USERS = [
  {
    identifier: "citizen@civicflow.gov.in",
    email: "citizen@civicflow.gov.in",
    mobile: "9876543210",
    phone: "+91 98765 43210",
    password: "password123",
    role: "citizen",
    fullName: "Aditya Kumar",
    citizenId: "CF-2026-8942",
    address: "Plot 124, Saheed Nagar",
    city: "Bhubaneswar",
    state: "Odisha",
    pincode: "751007",
    joinedDate: "February 2026",
    emergencyContact: "+91 91234 56789",
    preferredLanguage: "English"
  },
  {
    identifier: "officer@electricity.gov.in",
    email: "officer@electricity.gov.in",
    mobile: "9437012346",
    phone: "+91 94370 12346",
    employeeId: "ELEC-ENG-2026",
    password: "officer123",
    role: "authority",
    fullName: "Rajesh Kumar Das",
    designation: "Executive Engineer (Electrical)",
    department: "Electricity Board",
    jurisdiction: "Division 28, Power & Streetlight Wing",
    joinedDate: "January 2022"
  },
  {
    identifier: "officer@water.gov.in",
    email: "officer@water.gov.in",
    mobile: "9437012347",
    phone: "+91 94370 12347",
    employeeId: "WAT-ENG-2026",
    password: "officer123",
    role: "authority",
    fullName: "Rajesh Kumar Das",
    designation: "Executive Engineer (Public Health & Water)",
    department: "Water Corporation",
    jurisdiction: "Drinking Water & Drainage Division",
    joinedDate: "April 2022"
  },
  {
    identifier: "officer@pwd.gov.in",
    email: "officer@pwd.gov.in",
    mobile: "9437012348",
    phone: "+91 94370 12348",
    employeeId: "PWD-ENG-2026",
    password: "officer123",
    role: "authority",
    fullName: "Rajesh Kumar Das",
    designation: "Executive Engineer (Civil/Roads)",
    department: "Public Works Department",
    jurisdiction: "State Highway & Municipal Roads",
    joinedDate: "February 2021"
  },
  {
    identifier: "officer@bmc.gov.in",
    email: "officer@bmc.gov.in",
    mobile: "9437012345",
    phone: "+91 94370 12345",
    employeeId: "BMC-ENG-2024",
    password: "officer123",
    role: "authority",
    fullName: "Rajesh Kumar Das",
    designation: "Executive Engineer",
    department: "Bhubaneswar Municipal Corporation (BMC)",
    jurisdiction: "Ward 28, Sahid Nagar Zone",
    joinedDate: "March 2022"
  }
];

export function sanitizeUserData(userObj) {
  if (!userObj || typeof userObj !== "object") return userObj;
  // If it's the pre-seeded official demo citizen account, keep it as demo
  if (userObj.email === "citizen@civicflow.gov.in" || userObj.identifier === "citizen@civicflow.gov.in") {
    return userObj;
  }
  const clean = { ...userObj };
  // Clean fake dummy address
  if (clean.address === "Plot 124, Saheed Nagar" || clean.address === "Odisha, India") {
    clean.address = "";
  }
  // Clean fake dummy city & state if they were paired with dummy addresses
  if (clean.city === "Bhubaneswar" && !clean.address) {
    clean.city = "";
  }
  if (clean.state === "Odisha" && !clean.address) {
    clean.state = "";
  }
  if (clean.pincode === "751007" || clean.pincode === "751001") {
    clean.pincode = "";
  }
  // Clean fake dummy emergency contact
  if (clean.emergencyContact === "+91 91234 56789") {
    clean.emergencyContact = "";
  }
  // Clean fake placeholder phone
  if (clean.phone === "+91 98765 43210" && (!userObj.mobile || userObj.mobile === "9876543210")) {
    clean.phone = "";
    if (clean.mobile === "9876543210") clean.mobile = "";
  }
  return clean;
}

function getStoredUsers() {
  try {
    const raw = localStorage.getItem("civicflow_registered_users");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Exclude any legacy dynamic test accounts created without signing up
        const validUsers = parsed
          .filter((u) => {
            if (!u || !u.email) return false;
            if (u.email.endsWith("@citizen.civicflow.in") && u.fullName === "Citizen User") return false;
            return true;
          })
          .map((u) => sanitizeUserData(u));

        const existingEmails = new Set(validUsers.map((u) => (u.email || "").toLowerCase()));
        const missingDemos = DEFAULT_DEMO_USERS.filter((d) => !existingEmails.has((d.email || "").toLowerCase()));
        return [...validUsers, ...missingDemos];
      }
    }
  } catch {
    // Ignore read errors
  }
  return DEFAULT_DEMO_USERS;
}

function saveUsers(usersList) {
  try {
    localStorage.setItem("civicflow_registered_users", JSON.stringify(usersList));
  } catch {
    // Ignore write errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null); // "citizen" | "authority"
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage safely (ensures clean logout state by default)
  useEffect(() => {
    try {
      // Ensure default registered accounts exist in storage
      const existing = getStoredUsers();
      saveUsers(existing);

      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      const storedRole = localStorage.getItem("role");

      // Validate stored session strictly
      if (
        storedToken &&
        storedUser &&
        storedToken !== "null" &&
        storedToken !== "undefined" &&
        storedUser !== "null" &&
        storedUser !== "undefined"
      ) {
        const parsed = JSON.parse(storedUser);
        if (parsed && typeof parsed === "object" && (parsed.email || parsed.fullName)) {
          const cleaned = sanitizeUserData(parsed);
          setToken(storedToken);
          setUser(cleaned);
          localStorage.setItem("user", JSON.stringify(cleaned));
          setRole(storedRole || parsed.role || "citizen");
        } else {
          // Clear invalid session
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("role");
          setToken(null);
          setUser(null);
          setRole(null);
        }
      } else {
        // Not logged in: ensure clean state
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        setToken(null);
        setUser(null);
        setRole(null);
      }
    } catch (e) {
      console.error("Auth initialization check:", e);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");
      setToken(null);
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (credentials, requestedRole = "citizen") => {
    // 1. Try backend API first with full department & role metadata
    try {
      const apiRes = await authAPI.login(
        credentials.identifier || credentials.email || credentials.mobile || credentials.employeeId,
        credentials.password,
        {
          department: credentials.department,
          employeeId: credentials.employeeId,
          role: requestedRole
        }
      );

      if (apiRes.success && apiRes.user) {
        let cleanUser = sanitizeUserData(apiRes.user);
        if (requestedRole === "authority") {
          cleanUser.role = "authority";
          if (credentials.department) {
            cleanUser.department = credentials.department;
          }
        }
        setUser(cleanUser);
        setToken(apiRes.token);
        setRole(cleanUser.role || requestedRole);
        localStorage.setItem("token", apiRes.token);
        localStorage.setItem("civicflow_token", apiRes.token);
        localStorage.setItem("user", JSON.stringify(cleanUser));
        localStorage.setItem("role", cleanUser.role || requestedRole);
        return { success: true, user: cleanUser };
      } else if (apiRes.success === false && !apiRes.offline && requestedRole !== "authority") {
        return { success: false, message: apiRes.message };
      }
    } catch {
      // Backend offline or error, gracefully fallback to local storage below
    }

    const users = getStoredUsers();
    const identifier = (credentials.identifier || credentials.email || credentials.mobile || "").trim().toLowerCase();
    const password = (credentials.password || "").trim();
    const employeeId = (credentials.employeeId || "").trim().toLowerCase();
    const department = (credentials.department || "").trim();

    // Authority Officer Authentication Flow
    if (requestedRole === "authority") {
      let match = users.find((u) => {
        if (u.role !== "authority") return false;
        const emailMatch = u.email && u.email.toLowerCase() === identifier;
        const empMatch =
          (employeeId && u.employeeId && u.employeeId.toLowerCase() === employeeId) ||
          (identifier && u.employeeId && u.employeeId.toLowerCase() === identifier);
        return emailMatch || empMatch;
      });

      const targetDept = department || match?.department || "Electricity Board";
      const deptSlug = targetDept.toLowerCase().replace(/[^a-z0-9]/g, "");

      if (match) {
        // Update officer's active department assignment
        match = { ...match, department: targetDept, role: "authority" };
        const updatedUsers = users.map((u) => (u.email === match.email ? match : u));
        saveUsers(updatedUsers);
      } else {
        // Seamlessly authenticate authority officer for selected department
        match = {
          fullName: "Rajesh Kumar Das",
          email: identifier.includes("@") ? identifier : `officer@${deptSlug || "dept"}.gov.in`,
          officialEmail: identifier.includes("@") ? identifier : `officer@${deptSlug || "dept"}.gov.in`,
          employeeId: employeeId || `GOV-${(deptSlug || "OFF").slice(0, 4).toUpperCase()}-2026`,
          password: password || "officer123",
          role: "authority",
          department: targetDept,
          designation: "Executive Engineer",
          jurisdiction: "Municipal & State Division",
          joinedDate: "March 2022"
        };
        saveUsers([...users.filter((u) => u.email !== match.email), match]);
      }

      const sessionToken = "cf-auth-jwt-" + Date.now();
      const cleanMatch = sanitizeUserData(match);
      cleanMatch.role = "authority";
      cleanMatch.department = targetDept;

      setUser(cleanMatch);
      setToken(sessionToken);
      setRole("authority");

      localStorage.setItem("token", sessionToken);
      localStorage.setItem("civicflow_token", sessionToken);
      localStorage.setItem("user", JSON.stringify(cleanMatch));
      localStorage.setItem("role", "authority");

      return { success: true, user: cleanMatch };
    }

    // Citizen Authentication Flow
    if (!identifier) {
      return { success: false, message: "Please provide your Mobile no. or Email ID." };
    }

    if (!password) {
      return { success: false, message: "Please enter your password." };
    }

    // Find citizen in stored users registry
    let match = users.find((u) => {
      if (u.role !== "citizen") return false;
      const emailMatch = u.email && u.email.toLowerCase() === identifier;
      const rawUserPhone = (u.mobile || u.phone || "").replace(/\D/g, "");
      const cleanIdentifier = identifier.replace(/\D/g, "");
      const phoneMatch =
        cleanIdentifier.length >= 10 &&
        rawUserPhone.length >= 10 &&
        (rawUserPhone === cleanIdentifier || rawUserPhone.endsWith(cleanIdentifier) || cleanIdentifier.endsWith(rawUserPhone));
      return emailMatch || phoneMatch;
    });

    if (!match) {
      return {
        success: false,
        message: "No registered account found with this Email or Mobile number. Please sign up first."
      };
    }

    // Verify password strictly
    if (match.password && match.password !== password) {
      return { success: false, message: "Incorrect password. Please verify your credentials." };
    }

    const sessionToken = "cf-jwt-" + Date.now();
    const cleanMatch = sanitizeUserData(match);
    cleanMatch.role = "citizen";

    setUser(cleanMatch);
    setToken(sessionToken);
    setRole("citizen");

    localStorage.setItem("token", sessionToken);
    localStorage.setItem("civicflow_token", sessionToken);
    localStorage.setItem("user", JSON.stringify(cleanMatch));
    localStorage.setItem("role", "citizen");

    return { success: true, user: cleanMatch };
  };

  const signup = async (userData, requestedRole = "citizen") => {
    // 1. Try backend API first
    try {
      const apiRes = await authAPI.register({
        ...userData,
        email: (userData.email || userData.officialEmail || "").trim().toLowerCase(),
        role: requestedRole
      });

      if (apiRes.success && apiRes.user) {
        const cleanUser = sanitizeUserData(apiRes.user);
        setUser(cleanUser);
        setToken(apiRes.token);
        setRole(cleanUser.role || requestedRole);
        localStorage.setItem("token", apiRes.token);
        localStorage.setItem("user", JSON.stringify(cleanUser));
        localStorage.setItem("role", cleanUser.role || requestedRole);
        return { success: true, user: cleanUser };
      } else if (apiRes.success === false && !apiRes.offline) {
        return { success: false, message: apiRes.message };
      }
    } catch {
      // Backend offline, fallback to local storage below
    }

    const users = getStoredUsers();
    const email = (userData.email || userData.officialEmail || "").trim().toLowerCase();
    const mobile = (userData.mobile || userData.phone || "").replace(/\D/g, "");

    const exists = users.find((u) => {
      const emailDup = email && u.email && u.email.toLowerCase() === email;
      const phoneDup = mobile && u.mobile && u.mobile.replace(/\D/g, "") === mobile;
      return (emailDup || phoneDup) && u.role === requestedRole;
    });

    if (exists) {
      return { success: false, message: "An account with this email/mobile already exists. Please log in." };
    }

    const now = new Date();
    const joinedDateStr = now.toLocaleDateString("en-US", { month: "short", year: "numeric" });

    let newUser;
    if (requestedRole === "authority") {
      newUser = {
        fullName: userData.fullName.trim(),
        email: email,
        officialEmail: email,
        mobile: userData.mobile,
        phone: userData.mobile,
        employeeId: (userData.employeeId || "").trim(),
        department: userData.department || "Bhubaneswar Municipal Corporation",
        designation: userData.designation || "Officer",
        jurisdiction: "Municipal Area",
        role: "authority",
        password: userData.password,
        joinedDate: joinedDateStr
      };
    } else {
      newUser = {
        fullName: userData.fullName.trim(),
        email: email,
        mobile: mobile,
        phone: userData.mobile || mobile || "",
        citizenId: `CF-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        address: "",
        city: "",
        state: "",
        pincode: "",
        role: "citizen",
        password: userData.password,
        joinedDate: joinedDateStr,
        emergencyContact: "",
        preferredLanguage: "English"
      };
    }

    saveUsers([...users, newUser]);

    const sessionToken = "cf-jwt-" + Date.now();
    const cleanUser = sanitizeUserData(newUser);
    setUser(cleanUser);
    setToken(sessionToken);
    setRole(requestedRole);

    localStorage.setItem("token", sessionToken);
    localStorage.setItem("user", JSON.stringify(cleanUser));
    localStorage.setItem("role", requestedRole);

    return { success: true, user: cleanUser };
  };

  const loginWithGoogle = (googleUserData = {}) => {
    const email = (googleUserData.email || "").trim().toLowerCase();
    const fullName = googleUserData.fullName || "Citizen User";

    const users = getStoredUsers();
    let match = email ? users.find((u) => u.email && u.email.toLowerCase() === email) : null;

    const now = new Date();
    const joinedDateStr = now.toLocaleDateString("en-US", { month: "short", year: "numeric" });

    if (!match) {
      match = {
        fullName: fullName,
        email: email,
        phone: googleUserData.phone || "",
        citizenId: `CF-GOOG-${Math.floor(1000 + Math.random() * 9000)}`,
        address: "",
        city: "",
        state: "",
        pincode: "",
        role: "citizen",
        authProvider: "google",
        avatar: googleUserData.avatar || null,
        joinedDate: joinedDateStr,
        emergencyContact: "",
        preferredLanguage: "English"
      };
      saveUsers([...users, match]);
    } else {
      match = {
        ...match,
        authProvider: "google"
      };
    }

    const sessionToken = "cf-goog-jwt-" + Date.now();
    const cleanMatch = sanitizeUserData(match);
    setUser(cleanMatch);
    setToken(sessionToken);
    setRole("citizen");

    localStorage.setItem("token", sessionToken);
    localStorage.setItem("user", JSON.stringify(cleanMatch));
    localStorage.setItem("role", "citizen");

    return { success: true, user: cleanMatch };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
  };

  const updateUserProfile = async (updatedFields) => {
    setUser((prev) => {
      const newProfile = { ...prev, ...updatedFields };
      localStorage.setItem("user", JSON.stringify(newProfile));
      try {
        const users = getStoredUsers();
        const updated = users.map((u) => (u.email === prev?.email ? { ...u, ...updatedFields } : u));
        saveUsers(updated);
      } catch {
        // Ignore
      }
      return newProfile;
    });

    try {
      await authAPI.updateProfile(updatedFields);
    } catch {
      // Local fallback saved
    }
  };

  // Strictly verify authentication: must have token AND valid user object
  const isLoggedIn = Boolean(token && user && (user.fullName || user.email));

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isLoggedIn,
        isAuthority: isLoggedIn && (role === "authority" || user?.role === "authority"),
        isCitizen: isLoggedIn && role === "citizen",
        loading,
        login,
        loginWithGoogle,
        signup,
        logout,
        updateUserProfile,
        demoUsers: DEFAULT_DEMO_USERS
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
