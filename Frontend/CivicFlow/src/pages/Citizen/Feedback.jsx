import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/navbar";
import Footer from "../../components/Footer/footer";
import { useAuth } from "../../context/AuthContext";
import { getStoredComplaints, matchesDepartment, updateComplaintRecord } from "../../utils/departmentRouting";
import { complaintAPI, feedbackAPI } from "../../services/api";
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Send,
  MessageSquare,
  MessageSquarePlus,
  CheckCircle2,
  RotateCcw,
  Camera,
  X,
  FileText,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Calendar,
  Building2,
  ShieldCheck,
  Lock
} from "lucide-react";

const DEFAULT_CITIZEN_FEEDBACKS = [
  {
    id: "FB-894201",
    citizenName: "Aditya Kumar",
    citizenEmail: "citizen@civicflow.gov.in",
    rating: 5,
    category: "Overall Redressal Speed",
    ticketId: "OD-WAT-2026-7843",
    department: "Water Corporation of Odisha (WATCO)",
    satisfaction: "yes",
    comments: "The underground water pipe rupture was fixed within 4 hours by WATCO crew. Very satisfied with the quick turnaround!",
    date: "07 Nov 2026",
    status: "Acknowledged by Redressal Cell"
  },
  {
    id: "FB-894202",
    citizenName: "Priyanka Mishra",
    citizenEmail: "priyanka.m@gmail.com",
    rating: 4,
    category: "Sanitation & Garbage Disposal",
    ticketId: "OD-BMC-2026-9281",
    department: "Bhubaneswar Municipal Corporation (BMC)",
    satisfaction: "yes",
    comments: "Garbage bin at the daily market was cleared and disinfected. Prompt response from BMC Ward 28 squad.",
    date: "08 Nov 2026",
    status: "Acknowledged by Redressal Cell"
  }
];

export default function Feedback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isLoggedIn } = useAuth();

  // Selected ticket from URL if navigated e.g. /feedback?ticketId=OD-WAT-2026-7843
  const [feedbackTicketId, setFeedbackTicketId] = useState(() => searchParams.get("ticketId") || "");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackCategory, setFeedbackCategory] = useState("Overall Redressal Speed");
  const [feedbackDepartment, setFeedbackDepartment] = useState("Water Corporation of Odisha (WATCO)");
  const [feedbackSatisfaction, setFeedbackSatisfaction] = useState("yes");
  const [feedbackComments, setFeedbackComments] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Complaints submitted by user
  const [userComplaints, setUserComplaints] = useState([]);

  // Feedbacks list from localStorage
  const [feedbacksList, setFeedbacksList] = useState(() => {
    try {
      const raw = localStorage.getItem("civicflow_citizen_feedbacks");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore
    }
    return DEFAULT_CITIZEN_FEEDBACKS;
  });

  // Reopen Modal States
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenTargetTicket, setReopenTargetTicket] = useState(null);
  const [reopenReason, setReopenReason] = useState("");
  const [reopenPhoto, setReopenPhoto] = useState(null);
  const [reopenPhotoPreview, setReopenPhotoPreview] = useState("");
  const [reopenSubmitting, setReopenSubmitting] = useState(false);

  // Load complaints for this user
  useEffect(() => {
    const all = getStoredComplaints() || [];
    if (!user) {
      setUserComplaints(all.slice(0, 4));
      return;
    }

    const uEmail = (user.email || "").toLowerCase().trim();
    const uPhone = (user.phone || user.mobile || "").replace(/\D/g, "");
    const uId = String(user.id || user._id || "");

    const filtered = all.filter((c) => {
      if (uId && c.userId && String(c.userId) === uId) return true;
      if (uEmail && c.email && c.email.toLowerCase().trim() === uEmail) return true;
      const cPhone = (c.phone || "").replace(/\D/g, "");
      if (uPhone && cPhone && uPhone.length >= 7 && (uPhone.endsWith(cPhone) || cPhone.endsWith(uPhone))) return true;
      return false;
    });

    setUserComplaints(filtered.length > 0 ? filtered : all.slice(0, 4));
  }, [user]);

  // If ticketId is in search params, prefill department
  useEffect(() => {
    const paramTicket = searchParams.get("ticketId");
    if (paramTicket) {
      setFeedbackTicketId(paramTicket);
      const matched = userComplaints.find((c) => (c.id || c.complaintId) === paramTicket);
      if (matched?.department) {
        setFeedbackDepartment(matched.department);
      }
    }
  }, [searchParams, userComplaints]);

  // Handle Photo Proof file upload
  const handleReopenPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file (JPG, PNG, WebP).");
        return;
      }
      setReopenPhoto(file);
      const reader = new FileReader();
      reader.onload = () => {
        setReopenPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearReopenPhoto = () => {
    setReopenPhoto(null);
    setReopenPhotoPreview("");
  };

  // Confirm Reopening Grievance
  const handleConfirmReopen = async (e) => {
    if (e) e.preventDefault();
    if (!reopenTargetTicket) return;
    if (!reopenReason.trim()) {
      alert("Please provide a reason explaining why the resolution was incomplete.");
      return;
    }

    setReopenSubmitting(true);
    const ticketId = reopenTargetTicket.id || reopenTargetTicket.complaintId;
    const reopenData = {
      status: "Reopened",
      remark: `Grievance reopened by citizen. Reason: ${reopenReason.trim()}`,
      reopenReason: reopenReason.trim(),
      reopenProof: reopenPhotoPreview || "",
      citizenName: user?.fullName || "Citizen"
    };

    try {
      // 1. Update localStorage
      updateComplaintRecord(ticketId, {
        status: "Reopened",
        reopenReason: reopenReason.trim(),
        reopenProof: reopenPhotoPreview || "",
        reopenedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        statusHistory: [
          ...(reopenTargetTicket.statusHistory || []),
          {
            id: `HIST-${ticketId}-REOPEN`,
            timestamp: new Date().toLocaleString("en-IN"),
            previousStatus: reopenTargetTicket.status,
            newStatus: "Reopened",
            officer: user?.fullName || "Citizen",
            department: reopenTargetTicket.department,
            action: "Citizen Reopened Grievance",
            remarks: `Unsatisfactory resolution: ${reopenReason.trim()}${reopenPhotoPreview ? " (Photo proof attached)" : ""}`
          }
        ]
      });

      // 2. Call backend REST API
      try {
        await complaintAPI.updateStatus(ticketId, reopenData);
      } catch (apiErr) {
        console.warn("Backend sync notice for reopen:", apiErr.message);
      }

      // 3. Update local state
      setUserComplaints((prev) =>
        prev.map((c) =>
          c.id === ticketId || c.complaintId === ticketId
            ? { ...c, status: "Reopened", reopenReason: reopenReason.trim(), reopenProof: reopenPhotoPreview || "" }
            : c
        )
      );

      setFeedbackSuccess(`Grievance #${ticketId} has been successfully reopened with your photo proof. Department re-inspection has been scheduled.`);
      setTimeout(() => setFeedbackSuccess(""), 6000);

      // Close modal
      setReopenModalOpen(false);
      setReopenTargetTicket(null);
      setReopenReason("");
      setReopenPhoto(null);
      setReopenPhotoPreview("");
    } catch (err) {
      console.error("Reopen failed:", err);
      alert("Failed to reopen grievance. Please try again.");
    } finally {
      setReopenSubmitting(false);
    }
  };

  // Submit Feedback
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackComments.trim()) return;

    setSubmittingFeedback(true);
    const newEntry = {
      id: "FB-" + Date.now().toString().slice(-6),
      citizenName: user?.fullName || "Citizen",
      citizenEmail: user?.email || "",
      rating: feedbackRating,
      category: feedbackCategory,
      ticketId: feedbackTicketId || null,
      department: feedbackDepartment || "General",
      satisfaction: feedbackSatisfaction,
      comments: feedbackComments.trim(),
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Acknowledged by Redressal Cell"
    };

    const updated = [newEntry, ...feedbacksList];
    setFeedbacksList(updated);

    try {
      localStorage.setItem("civicflow_citizen_feedbacks", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save feedback:", err);
    }

    try {
      await feedbackAPI.submit({
        rating: feedbackRating,
        comment: feedbackComments.trim(),
        department: feedbackDepartment,
        complaintId: feedbackTicketId || "",
        citizenName: user?.fullName || "Citizen",
        citizenEmail: user?.email || ""
      });
    } catch (err) {
      console.warn("Feedback API notice:", err.message);
    }

    setFeedbackComments("");
    setSubmittingFeedback(false);
    setFeedbackSuccess("Thank you! Your feedback has been officially recorded and submitted to the department redressal cell.");
    setTimeout(() => setFeedbackSuccess(""), 5000);
  };

  const avgRating = (
    feedbacksList.reduce((acc, curr) => acc + (curr.rating || 5), 0) / (feedbacksList.length || 1)
  ).toFixed(1);

  const satisfiedPercent = Math.round(
    (feedbacksList.filter((f) => f.satisfaction === "yes").length / (feedbacksList.length || 1)) * 100
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Feedback Success Toast */}
        {feedbackSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-semibold">{feedbackSuccess}</span>
          </div>
        )}

        {/* Top Hero Banner */}
        <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30 text-xs font-semibold backdrop-blur-xs">
                <MessageSquarePlus className="w-3.5 h-3.5 text-rose-300" />
                <span>Citizen Voice & Accountability Cell</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                Citizen Feedback & Redressal Rating
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Review your filed grievances, rate the redressal quality, or reopen complaints with photo proof if the issue remains unresolved.
              </p>
            </div>

            {/* Metrics Strip */}
            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-xl backdrop-blur-xs border border-white/15 shrink-0 self-start md:self-auto">
              <div className="text-center px-2">
                <span className="block text-2xl font-bold text-amber-300">
                  {avgRating} ★
                </span>
                <span className="text-[11px] text-slate-300">Average Rating</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <span className="block text-2xl font-bold text-emerald-300">
                  {satisfiedPercent}%
                </span>
                <span className="text-[11px] text-slate-300">Satisfied Rate</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <span className="block text-2xl font-bold text-white">
                  {feedbacksList.length}
                </span>
                <span className="text-[11px] text-slate-300">Reviews</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 1: Filed Grievances for Review & Feedback ── */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <span>Your Filed Grievances for Review</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a grievance below to submit your rating, or reopen it with photo proof if the resolution was incomplete.
              </p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full w-fit">
              {userComplaints.length} Grievances Available
            </span>
          </div>

          {userComplaints.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <AlertCircle className="w-7 h-7 mx-auto text-slate-300" />
              <p className="text-xs text-slate-500">You haven't submitted any grievances yet.</p>
              <Link to="/submit" className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:underline">
                File a new grievance <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              {userComplaints.map((c) => {
                const ticketId = c.id || c.complaintId;
                const isSelected = feedbackTicketId === ticketId;
                const isResolved = (c.status || "").toLowerCase().includes("resol") || (c.status || "").toLowerCase().includes("closed");
                const isReopened = (c.status || "").toLowerCase().includes("reopen");

                return (
                  <div
                    key={ticketId}
                    className={`rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 text-left ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/40 shadow-xs ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          #{ticketId}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isReopened
                              ? "bg-amber-100 text-amber-800 border border-amber-300"
                              : isResolved
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : "bg-blue-100 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>

                      <h3 className="text-xs sm:text-sm font-semibold text-slate-800 line-clamp-1">
                        {c.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>🏢 {c.department}</span>
                        <span>•</span>
                        <span>📅 {c.submittedDate || "Recent"}</span>
                      </p>

                      {/* Resolution Notes preview if resolved */}
                      {c.resolutionNotes && (
                        <p className="text-[11px] text-emerald-800 bg-emerald-50/80 rounded-lg p-2 border border-emerald-100 line-clamp-2">
                          <strong>Resolution:</strong> {c.resolutionNotes}
                        </p>
                      )}

                      {/* Reopen Reason preview if reopened */}
                      {isReopened && (
                        <div className="bg-amber-50 rounded-lg p-2 border border-amber-200 text-[11px] space-y-1 text-amber-900">
                          <p><strong>Reopened Remark:</strong> {c.reopenReason || "Citizen requested re-inspection"}</p>
                          {c.reopenProof && (
                            <div className="flex items-center gap-1.5 text-amber-700 font-semibold pt-0.5">
                              <Camera className="w-3.5 h-3.5" /> Photo proof attached for inspection
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackTicketId(ticketId);
                          if (c.department) setFeedbackDepartment(c.department);
                          window.scrollTo({ top: 480, behavior: "smooth" });
                        }}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        }`}
                      >
                        {isSelected ? "✓ Selected for Review" : "Review & Rate"}
                      </button>

                      {/* Reopen button (if resolved and not currently reopened) */}
                      {isResolved && !isReopened && (
                        <button
                          type="button"
                          onClick={() => {
                            setReopenTargetTicket(c);
                            setReopenReason("");
                            setReopenPhoto(null);
                            setReopenPhotoPreview("");
                            setReopenModalOpen(true);
                          }}
                          className="py-1.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── SECTION 2: Feedback Submission Form ── */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span>Share Your Service Experience</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rate the redressal process and help us maintain high government service standards
            </p>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-6">
            {/* Selected Grievance Banner */}
            {feedbackTicketId && (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs animate-fadeIn">
                <div className="flex items-center gap-2.5 truncate">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="font-semibold text-blue-900 truncate">
                    Reviewing Grievance: #{feedbackTicketId}
                    {userComplaints.find((c) => (c.id || c.complaintId) === feedbackTicketId)?.title
                      ? ` — "${userComplaints.find((c) => (c.id || c.complaintId) === feedbackTicketId).title}"`
                      : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedbackTicketId("")}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-white text-xs shrink-0 cursor-pointer"
                  title="Clear selection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 1. Star Rating Selector */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-800">
                How would you rate the service experience? <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = (hoverRating || feedbackRating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setFeedbackRating(star)}
                      className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                      aria-label={`Rate ${star} star`}
                    >
                      <Star
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                          isActive
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-300 hover:text-amber-200"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                  {feedbackRating === 5 && "⭐ 5/5 – Excellent & Prompt"}
                  {feedbackRating === 4 && "⭐ 4/5 – Good Resolution"}
                  {feedbackRating === 3 && "⭐ 3/5 – Satisfactory / Average"}
                  {feedbackRating === 2 && "⭐ 2/5 – Below Expectation"}
                  {feedbackRating === 1 && "⭐ 1/5 – Needs Urgent Improvement"}
                </span>
              </div>
            </div>

            {/* 2. Grid for Category & Linked Ticket */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Feedback Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={feedbackCategory}
                  onChange={(e) => setFeedbackCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                >
                  <option value="Overall Redressal Speed">Overall Redressal Speed</option>
                  <option value="Water Supply & Drainage">Water Supply & Drainage</option>
                  <option value="Electricity & Street Lights">Electricity & Street Lights</option>
                  <option value="Sanitation & Garbage Disposal">Sanitation & Garbage Disposal</option>
                  <option value="Roads & Pothole Patchwork">Roads & Pothole Patchwork</option>
                  <option value="Officer & Field Inspection Conduct">Officer & Field Inspection Conduct</option>
                  <option value="CivicFlow Website & Tracking Usability">CivicFlow Website & Usability</option>
                  <option value="General Public Suggestion">General Public Suggestion</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Link to Filed Grievance Ticket (Optional)
                </label>
                <select
                  value={feedbackTicketId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFeedbackTicketId(val);
                    const matchTicket = userComplaints.find((c) => (c.id || c.complaintId) === val);
                    if (matchTicket?.department) {
                      setFeedbackDepartment(matchTicket.department);
                    }
                  }}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                >
                  <option value="">General Feedback (Not tied to specific ticket)</option>
                  {userComplaints.map((c) => {
                    const tid = c.id || c.complaintId;
                    return (
                      <option key={tid} value={tid}>
                        #{tid} - {c.title.slice(0, 35)}... ({c.status})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* 3. Department & Satisfaction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Target Department
                </label>
                <select
                  value={feedbackDepartment}
                  onChange={(e) => setFeedbackDepartment(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
                >
                  <option value="Bhubaneswar Municipal Corporation (BMC)">Bhubaneswar Municipal Corporation (BMC)</option>
                  <option value="Water Corporation of Odisha (WATCO)">Water Corporation of Odisha (WATCO)</option>
                  <option value="TPCODL - Power Distribution">TPCODL - Power Distribution (Electricity)</option>
                  <option value="Public Works Department (PWD)">Public Works Department (PWD - Roads)</option>
                  <option value="Traffic Police">Traffic Police</option>
                  <option value="General Administration">General Civic Administration</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Was your grievance resolved to your satisfaction?
                </label>
                <div className="flex items-center gap-3 pt-1">
                  {[
                    { val: "yes", label: "Yes, Satisfied", icon: ThumbsUp, color: "text-emerald-700 bg-emerald-50 border-emerald-300" },
                    { val: "partial", label: "Partially", icon: Clock, color: "text-amber-700 bg-amber-50 border-amber-300" },
                    { val: "no", label: "Not Satisfied", icon: ThumbsDown, color: "text-red-700 bg-red-50 border-red-300" }
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = feedbackSatisfaction === opt.val;
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setFeedbackSatisfaction(opt.val)}
                        className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? `${opt.color} ring-2 ring-blue-500 shadow-xs`
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Reopen Callout if Citizen is Unsatisfied with Resolution */}
            {feedbackSatisfaction === "no" && feedbackTicketId && (
              <div className="bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-fadeIn">
                <div className="space-y-0.5">
                  <span className="font-bold text-amber-900 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                    Unsatisfied with resolution on #{feedbackTicketId}?
                  </span>
                  <p className="text-slate-600">
                    You can officially reopen this grievance with photo proof for mandatory re-inspection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target = userComplaints.find((c) => (c.id || c.complaintId) === feedbackTicketId);
                    if (target) {
                      setReopenTargetTicket(target);
                      setReopenReason("");
                      setReopenPhoto(null);
                      setReopenPhotoPreview("");
                      setReopenModalOpen(true);
                    }
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs shrink-0 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Reopen with Photo Proof</span>
                </button>
              </div>
            )}

            {/* 4. Detailed Comments */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700">
                  Your Detailed Remarks & Suggestions <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {feedbackComments.length}/500 characters
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                value={feedbackComments}
                onChange={(e) => setFeedbackComments(e.target.value)}
                placeholder="Describe how the department handled your issue, promptness of field personnel, or suggestions to make public services better..."
                className="w-full border border-slate-300 rounded-xl p-3 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                required
              />
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={submittingFeedback || !feedbackComments.trim()}
                className="bg-[#1e3a8a] hover:bg-[#1d4ed8] disabled:opacity-40 text-white font-semibold px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submittingFeedback ? "Submitting..." : "Submit Citizen Feedback"}</span>
              </button>
            </div>
          </form>
        </section>

        {/* ── SECTION 3: Recent Citizen Reviews List ── */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span>Citizen Redressal Reviews ({feedbacksList.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Public feedback and satisfaction logs across Odisha civic departments
            </p>
          </div>

          <div className="space-y-3.5">
            {feedbacksList.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-white transition-all space-y-2 text-left"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-xs sm:text-sm text-slate-900">
                      {item.citizenName || "Anonymous Citizen"}
                    </span>
                    <span className="text-[11px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                      {item.rating} ★
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.date}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                  "{item.comments}"
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.ticketId && (
                      <Link
                        to={`/track?id=${encodeURIComponent(item.ticketId)}`}
                        className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 font-semibold bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 text-[11px]"
                      >
                        <span>Ticket #{item.ticketId}</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    )}
                    {item.department && (
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200 text-[11px]">
                        🏢 {item.department}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold border text-[11px] ${
                        item.satisfaction === "yes"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : item.satisfaction === "partial"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-red-50 text-red-800 border-red-200"
                      }`}
                    >
                      {item.satisfaction === "yes" && "👍 Satisfied"}
                      {item.satisfaction === "partial" && "⚠️ Partially Satisfied"}
                      {item.satisfaction === "no" && "👎 Not Satisfied"}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium text-[11px] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{item.status || "Acknowledged"}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Minimalist Reopen Modal with Photo Proof ── */}
        {reopenModalOpen && reopenTargetTicket && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-4 animate-scaleUp">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-rose-600" />
                    <span>Reopen Grievance #{reopenTargetTicket.id || reopenTargetTicket.complaintId}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                    {reopenTargetTicket.title} • {reopenTargetTicket.department}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReopenModalOpen(false);
                    setReopenTargetTicket(null);
                  }}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmReopen} className="space-y-4">
                {/* Reopen Reason */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Why is the resolution unsatisfactory? <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="Describe what is still unresolved (e.g., water line is still leaking, pothole caved in, debris wasn't cleared)..."
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                    required
                  />
                </div>

                {/* Photo Proof Upload */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Attach Photo Proof <span className="text-slate-400 font-normal">(Required for field inspection)</span>
                  </label>

                  {reopenPhotoPreview ? (
                    <div className="relative border border-slate-200 rounded-xl p-2.5 bg-slate-50 flex items-center gap-3">
                      <img
                        src={reopenPhotoPreview}
                        alt="Proof preview"
                        className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                      <div className="text-xs flex-1 truncate">
                        <p className="font-semibold text-slate-800 truncate">{reopenPhoto?.name || "photo_proof.jpg"}</p>
                        <p className="text-slate-400 text-[11px]">{(reopenPhoto ? (reopenPhoto.size / 1024).toFixed(1) + " KB" : "Photo attached")}</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearReopenPhoto}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-slate-50 hover:bg-blue-50/50 transition-all text-center">
                      <Camera className="w-6 h-6 text-slate-400" />
                      <span className="text-xs font-semibold text-slate-700">Click to upload photo evidence</span>
                      <span className="text-[11px] text-slate-400">JPG, PNG, or WebP</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReopenPhotoChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setReopenModalOpen(false);
                      setReopenTargetTicket(null);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reopenSubmitting || !reopenReason.trim()}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${reopenSubmitting ? "animate-spin" : ""}`} />
                    <span>{reopenSubmitting ? "Reopening..." : "Confirm Reopen"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

