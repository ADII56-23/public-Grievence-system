// Department Routing & Grievance Distribution System

export const DEPARTMENT_OPTIONS = [
  { id: "electricity", name: "Electricity Board", category: "Electricity & Street Lights", icon: "⚡" },
  { id: "water", name: "Water Corporation", category: "Water Supply & Drainage", icon: "💧" },
  { id: "roads", name: "Public Works Department", category: "Roads & Potholes", icon: "🛣️" },
  { id: "sanitation", name: "Municipal Corporation", category: "Sanitation & Garbage", icon: "🗑️" },
  { id: "parks", name: "Urban Development Authority", category: "Parks & Public Spaces", icon: "🌳" },
  { id: "noise", name: "Pollution Control Board", category: "Noise & Pollution", icon: "🔊" },
  { id: "building", name: "Town Planning Authority", category: "Illegal Construction", icon: "🏗️" },
  { id: "traffic", name: "Traffic Police", category: "Traffic & Signal Issues", icon: "🚦" },
  { id: "animal", name: "Animal Welfare Board", category: "Stray Animals", icon: "🐕" },
  { id: "other", name: "General Administration", category: "Other / General", icon: "📋" },
];

// Initial pre-seeded department grievances so every department officer has relevant tickets right away
export const SEED_COMPLAINTS = [
  // ── Electricity Board Tickets ──
  {
    id: "PG261100019",
    title: "Broken Streetlight on Lane 4, Sahid Nagar",
    category: "Electricity & Street Lights",
    department: "Electricity Board",
    citizen: "Aditya Kumar",
    phone: "+91 98765 43210",
    address: "Lane 4, Sahid Nagar, Bhubaneswar",
    priority: "High",
    status: "In Progress",
    assignedOfficer: "Rajesh Kumar Das (Executive Engineer)",
    submittedDate: "05 Nov 2026",
    expectedResolution: "09 Nov 2026",
    description: "The streetlight near lane 4 entrance has been non-functional for over a week posing safety risks at night.",
    timeline: [
      { stage: "Grievance Registered", date: "05 Nov 2026, 10:15 AM", done: true, details: "Complaint logged successfully." },
      { stage: "Department Assigned", date: "05 Nov 2026, 02:30 PM", done: true, details: "Forwarded to Electricity Board (Division 28)." },
      { stage: "On-Site Inspection", date: "06 Nov 2026, 11:00 AM", done: true, details: "Line inspector visited site; replacement lamp dispatched." },
      { stage: "Final Resolution", date: "Pending (Est. 09 Nov)", done: false, details: "Repair work in progress." },
    ],
    statusHistory: [
      {
        id: "HIST-PG261100019-02",
        timestamp: "06 Nov 2026, 11:00 AM",
        date: "06 Nov 2026",
        previousStatus: "Under Review",
        newStatus: "In Progress",
        officer: "Rajesh Kumar Das",
        designation: "Executive Engineer",
        department: "Electricity Board",
        action: "Status changed to In Progress",
        remarks: "Line inspector visited site; replacement LED lamp and driver unit dispatched."
      },
      {
        id: "HIST-PG261100019-01",
        timestamp: "05 Nov 2026, 02:30 PM",
        date: "05 Nov 2026",
        previousStatus: "Pending",
        newStatus: "Under Review",
        officer: "System Gateway",
        designation: "Auto-Routing",
        department: "Electricity Board",
        action: "Department Assigned",
        remarks: "Assigned to Electricity Board for inspection."
      }
    ]
  },
  {
    id: "PG261100025",
    title: "Overhead Electric Cable Hanging Low near Market",
    category: "Electricity & Street Lights",
    department: "Electricity Board",
    citizen: "Kavita Sahoo",
    phone: "+91 94380 99887",
    address: "Unit 4 Market Road, Bhubaneswar",
    priority: "Urgent",
    status: "Pending",
    assignedOfficer: "Unassigned",
    submittedDate: "07 Nov 2026",
    expectedResolution: "09 Nov 2026",
    description: "A low-hanging live wire poses serious threat to delivery trucks and pedestrians near the vegetable market.",
    timeline: [
      { stage: "Grievance Registered", date: "07 Nov 2026, 08:30 AM", done: true, details: "Reported with high urgency tag." },
      { stage: "Department Assigned", date: "07 Nov 2026, 09:15 AM", done: true, details: "Routed to Electricity Emergency Response." },
    ],
    statusHistory: [
      {
        id: "HIST-PG261100025-01",
        timestamp: "07 Nov 2026, 09:15 AM",
        date: "07 Nov 2026",
        previousStatus: "Initiated",
        newStatus: "Pending",
        officer: "Emergency Dispatch",
        designation: "Disaster Desk",
        department: "Electricity Board",
        action: "Urgent Safety Alert Registered",
        remarks: "Priority escalation triggered. Danger to market pedestrians flagged for 24h SLA redressal."
      }
    ]
  },
  {
    id: "PG261100014",
    title: "Frequent Power Tripping & Burnt Fuse Box on Lane 2",
    category: "Electricity & Street Lights",
    department: "Electricity Board",
    citizen: "Manas Ranjan",
    phone: "+91 94372 88899",
    address: "Lane 2, Sahid Nagar, Bhubaneswar",
    priority: "High",
    status: "Resolved",
    assignedOfficer: "Rajesh Kumar Das (Executive Engineer)",
    submittedDate: "01 Nov 2026",
    expectedResolution: "04 Nov 2026",
    description: "Substation junction fuse repeatedly tripping during peak evening hours.",
    timeline: [
      { stage: "Grievance Registered", date: "01 Nov 2026, 09:30 AM", done: true, completed: true, details: "Complaint registered." },
      { stage: "Department Assigned", date: "01 Nov 2026, 11:15 AM", done: true, completed: true, details: "Assigned to Division 28." },
      { stage: "Fuse & Cable Replacement", date: "02 Nov 2026, 03:00 PM", done: true, completed: true, details: "High-capacity fuse installed." },
      { stage: "Grievance Redressed & Resolved", date: "03 Nov 2026, 05:00 PM", done: true, completed: true, details: "Voltage verified stable; citizen signed acknowledgement." }
    ],
    statusHistory: [
      {
        id: "HIST-PG261100014-03",
        timestamp: "03 Nov 2026, 05:00 PM",
        date: "03 Nov 2026",
        previousStatus: "In Progress",
        newStatus: "Resolved",
        officer: "Rajesh Kumar Das",
        designation: "Executive Engineer",
        department: "Electricity Board",
        action: "Grievance Redressed & Resolved",
        remarks: "Technical inspection completed. Upgraded transformer fuse unit and restored 24x7 unhindered electricity supply."
      },
      {
        id: "HIST-PG261100014-02",
        timestamp: "02 Nov 2026, 03:00 PM",
        date: "02 Nov 2026",
        previousStatus: "Under Review",
        newStatus: "In Progress",
        officer: "Rajesh Kumar Das",
        designation: "Executive Engineer",
        department: "Electricity Board",
        action: "Field Work Commenced",
        remarks: "Dispatched line inspection team with replacement heavy-duty ceramic fuses."
      },
      {
        id: "HIST-PG261100014-01",
        timestamp: "01 Nov 2026, 11:15 AM",
        date: "01 Nov 2026",
        previousStatus: "Pending",
        newStatus: "Under Review",
        officer: "System Dispatcher",
        designation: "Nodal Authority",
        department: "Electricity Board",
        action: "Department Assigned",
        remarks: "Routed to Electricity Board Division 28."
      }
    ]
  },

  // ── Water Corporation Tickets ──
  {
    id: "PG261100115",
    title: "Contaminated Water Supply in Saheed Nagar Block C",
    category: "Water Supply & Drainage",
    department: "Water Corporation",
    citizen: "Bikash Jena",
    phone: "+91 94371 44444",
    address: "Block C, Saheed Nagar, Bhubaneswar",
    priority: "Urgent",
    status: "Pending",
    submittedDate: "06 Nov 2026",
    expectedResolution: "08 Nov 2026",
    description: "Tap water running muddy and foul smelling for 2 consecutive days. Immediate pipeline flush and water testing needed.",
    timeline: [
      { stage: "Grievance Registered", date: "06 Nov 2026, 07:45 AM", done: true, details: "Logged by resident with photos." },
      { stage: "Department Assigned", date: "06 Nov 2026, 09:00 AM", done: true, details: "Assigned to Water Quality & Supply Wing." },
      { stage: "Sample Collection", date: "07 Nov 2026, 11:00 AM", done: true, details: "Water testing team collected samples." },
      { stage: "Pipeline Repair", date: "Pending (Est. 08 Nov)", done: false, details: "Clearing blockage at junction valve." },
    ],
  },
  {
    id: "PG261100122",
    title: "Major Drinking Water Pipeline Burst on Rasulgarh Junction",
    category: "Water Supply & Drainage",
    department: "Water Corporation",
    citizen: "Sanjay Panda",
    phone: "+91 99370 23456",
    address: "Near Rasulgarh Flyover Pillar 14, Bhubaneswar",
    priority: "Urgent",
    status: "In Progress",
    submittedDate: "08 Nov 2026",
    expectedResolution: "10 Nov 2026",
    description: "Huge water leakage flooding the service road and causing loss of thousands of liters of clean drinking water.",
    timeline: [
      { stage: "Grievance Registered", date: "08 Nov 2026, 06:10 AM", done: true, details: "Urgent ticket created." },
      { stage: "Main Valve Closed", date: "08 Nov 2026, 07:00 AM", done: true, details: "Feed line isolated to prevent water wastage." },
      { stage: "Excavation & Repair", date: "In Progress", done: true, details: "Excavator team replacing ruptured ductile iron joint." },
    ],
  },

  // ── Public Works Department (Roads) Tickets ──
  {
    id: "PG261100042",
    title: "Deep Pothole on Main Road, IRC Village",
    category: "Roads & Potholes",
    department: "Public Works Department",
    citizen: "Sunita Patra",
    phone: "+91 94370 11111",
    address: "IRC Village Main Road, near Gate 3",
    priority: "Urgent",
    status: "Pending",
    submittedDate: "04 Nov 2026",
    expectedResolution: "08 Nov 2026",
    description: "A large pothole has formed near the IRC village market gate causing daily two-wheeler accidents.",
    timeline: [
      { stage: "Grievance Registered", date: "04 Nov 2026", done: true, details: "Complaint logged with photo." },
      { stage: "Department Assigned", date: "Pending", done: false, details: "Awaiting road contractor assignment." },
    ],
  },
  {
    id: "CF-849201",
    title: "Road Repair & Pothole Patchwork near Jayadev Vihar",
    category: "Roads & Potholes",
    department: "Public Works Department",
    citizen: "Ramesh Nayak",
    phone: "+91 94371 98765",
    address: "Near Jayadev Vihar Overbridge, Bhubaneswar",
    priority: "Medium",
    status: "Resolved",
    submittedDate: "01 Nov 2026",
    expectedResolution: "04 Nov 2026",
    description: "Multiple potholes near Jayadev Vihar overbridge repaired with cold mix bitumen patchwork.",
    timeline: [
      { stage: "Grievance Registered", date: "01 Nov 2026, 09:00 AM", done: true, details: "Logged with photo attachment." },
      { stage: "Department Assigned", date: "01 Nov 2026, 01:20 PM", done: true, details: "Assigned to PWD Road Maintenance Cell." },
      { stage: "On-Site Repair", date: "03 Nov 2026, 04:00 PM", done: true, details: "Bitumen patchwork completed." },
      { stage: "Closed", date: "04 Nov 2026, 10:00 AM", done: true, details: "Grievance closed with citizen verification." },
    ],
  },

  // ── Municipal Corporation (Sanitation) Tickets ──
  {
    id: "PG261100088",
    title: "Garbage Not Collected for 5 Days – Satya Nagar",
    category: "Sanitation & Garbage",
    department: "Municipal Corporation",
    citizen: "Priya Mohanty",
    phone: "+91 99380 55555",
    address: "Satya Nagar, Plot 12, Bhubaneswar",
    priority: "High",
    status: "Under Review",
    submittedDate: "03 Nov 2026",
    expectedResolution: "07 Nov 2026",
    description: "Door-to-door waste collection has been skipped for 5 consecutive days causing overflowing bins.",
    timeline: [
      { stage: "Grievance Registered", date: "03 Nov 2026", done: true, details: "Complaint logged." },
      { stage: "Under Nodal Review", date: "03 Nov 2026", done: true, details: "Sanitation inspector notified." },
    ],
  },

  // ── Animal Welfare Board Tickets ──
  {
    id: "PG261100103",
    title: "Aggressive Stray Dogs Pack Near Primary School",
    category: "Stray Animals",
    department: "Animal Welfare Board",
    citizen: "Deepak Sahoo",
    phone: "+91 90405 22222",
    address: "DPS School Road, Chandrasekharpur",
    priority: "Normal",
    status: "Pending",
    submittedDate: "02 Nov 2026",
    expectedResolution: "10 Nov 2026",
    description: "Pack of 8 stray dogs creating hazard for children walking to morning school. Catch and vaccinate team requested.",
    timeline: [
      { stage: "Grievance Registered", date: "02 Nov 2026", done: true, details: "Complaint received." },
      { stage: "Department Assigned", date: "03 Nov 2026", done: true, details: "Animal birth control van scheduled." },
    ],
  },
];

/**
 * Checks whether a given grievance ticket strictly belongs to an officer's assigned department.
 * Ensures strict department isolation (e.g. water issues NEVER show up on electric officer's desk).
 */
export function matchesDepartment(ticket, officerDept) {
  if (!ticket || typeof ticket !== "object") return false;
  if (!officerDept) return true;
  if (officerDept === "All" || officerDept === "All Departments") return true;

  const tDept = (ticket.department || "").toLowerCase().trim();
  const tCat = (ticket.category || "").toLowerCase().trim();
  const oDept = (officerDept || "").toLowerCase().trim();

  // 1. Direct equality or substring containment
  if (tDept === oDept || tDept.includes(oDept) || oDept.includes(tDept)) {
    return true;
  }

  // 2. Strict domain-based isolation rules:
  // Water department
  if (oDept.includes("water") || oDept.includes("phed")) {
    return tDept.includes("water") || tCat.includes("water") || tCat.includes("drainage");
  }

  // Electricity department
  if (oDept.includes("elect") || oDept.includes("optcl") || oDept.includes("power") || oDept.includes("light")) {
    return tDept.includes("elect") || tCat.includes("elect") || tCat.includes("light") || tCat.includes("wire");
  }

  // Public Works Department / Roads
  if (oDept.includes("road") || oDept.includes("pwd") || oDept.includes("public works")) {
    return tDept.includes("road") || tDept.includes("pwd") || tCat.includes("road") || tCat.includes("pothole");
  }

  // Sanitation / Municipal Corporation
  if (oDept.includes("sanitat") || oDept.includes("garbage") || oDept.includes("waste") || oDept.includes("municipal") || oDept.includes("bmc") || oDept.includes("mcj") || oDept.includes("mcd")) {
    return (
      tDept.includes("sanitat") ||
      tDept.includes("municipal") ||
      tDept.includes("corporation") ||
      tDept.includes("bmc") ||
      tDept.includes("mcj") ||
      tDept.includes("mcd") ||
      tCat.includes("sanitat") ||
      tCat.includes("garbage") ||
      tCat.includes("waste") ||
      tCat.includes("drain")
    );
  }

  // Traffic
  if (oDept.includes("traffic")) {
    return tDept.includes("traffic") || tCat.includes("traffic") || tCat.includes("signal");
  }

  // Animal Welfare
  if (oDept.includes("animal")) {
    return tDept.includes("animal") || tCat.includes("animal") || tCat.includes("dog");
  }

  // Pollution
  if (oDept.includes("pollut") || oDept.includes("pcb") || oDept.includes("noise")) {
    return tDept.includes("pollut") || tCat.includes("pollut") || tCat.includes("noise");
  }

  // Town Planning / Construction
  if (oDept.includes("town") || oDept.includes("building") || oDept.includes("construction")) {
    return tDept.includes("town") || tCat.includes("building") || tCat.includes("construct");
  }

  // Parks & Urban Spaces
  if (oDept.includes("park") || oDept.includes("uda") || oDept.includes("urban development")) {
    return tDept.includes("park") || tCat.includes("park") || tCat.includes("garden");
  }

  return false;
}

/**
 * Synchronizes and normalizes the 4 progressive milestone stages of a grievance:
 * 1. Grievance Registered
 * 2. Assigned to Department
 * 3. On-Site Inspection & Action
 * 4. Final Redressal
 *
 * Automatically updates completion checkmarks, assigned officers, inspection remarks,
 * and resolution status based on current ticket state and logged history.
 */
export function syncComplaintTimeline(complaint) {
  if (!complaint || typeof complaint !== "object") return [];

  const status = (complaint.status || "Pending").toLowerCase();
  const isResolved = status.includes("resol") || status.includes("close");
  const isInProgress = status.includes("progress") || status.includes("review") || isResolved;

  const rawTimeline = Array.isArray(complaint.timeline) ? complaint.timeline : [];
  const rawHistory = Array.isArray(complaint.statusHistory) ? complaint.statusHistory : [];

  // Extract any extra officer remarks pushed to timeline or stored in statusHistory
  const extraTimelineRemarks = rawTimeline.filter(
    (s) =>
      s &&
      s.stage &&
      !["grievance registered", "assigned to department", "department assigned", "on-site inspection", "final redressal", "final resolution"].includes(
        s.stage.toLowerCase()
      )
  );

  const hasOfficerAction =
    Boolean(complaint.assignedOfficer) ||
    status !== "pending" ||
    rawHistory.length > 0 ||
    extraTimelineRemarks.length > 0;

  // 1. Stage 1: Grievance Registered
  const registeredStep = rawTimeline.find(
    (s) => s && s.stage && s.stage.toLowerCase().includes("register")
  );
  const step1 = {
    stage: "Grievance Registered",
    date: registeredStep?.date || complaint.submittedDate || "Submitted",
    completed: true,
    done: true,
    details:
      registeredStep?.details ||
      `Complaint submitted online and dispatched directly to ${complaint.department || "Nodal Department"}.`
  };

  // 2. Stage 2: Assigned to Department
  const assignedStep = rawTimeline.find(
    (s) =>
      s &&
      s.stage &&
      (s.stage.toLowerCase().includes("assign") || s.stage.toLowerCase().includes("review"))
  );
  const step2Completed = hasOfficerAction || isResolved;
  const step2 = {
    stage: "Assigned to Department",
    date: step2Completed
      ? (assignedStep && assignedStep.date !== "Pending Assignment" && assignedStep.date !== "Pending"
          ? assignedStep.date
          : complaint.submittedDate || "Assigned")
      : "Pending Assignment",
    completed: step2Completed,
    done: step2Completed,
    details: step2Completed
      ? `Assigned to ${complaint.assignedOfficer || "Duty Officer"} (${complaint.department || "Department"}).`
      : `Awaiting initial review by ${complaint.department || "Department"} duty officer.`
  };

  // 3. Stage 3: On-Site Inspection & Action
  const inspectionStep = rawTimeline.find(
    (s) =>
      s &&
      s.stage &&
      (s.stage.toLowerCase().includes("inspect") ||
        s.stage.toLowerCase().includes("repair") ||
        s.stage.toLowerCase().includes("action"))
  );
  // Get latest officer remark / inspection detail
  const latestRemark =
    extraTimelineRemarks.length > 0
      ? extraTimelineRemarks[extraTimelineRemarks.length - 1].details
      : rawHistory.length > 0
      ? rawHistory[0].remarks || rawHistory[0].action
      : "";

  const step3Completed =
    isInProgress ||
    isResolved ||
    extraTimelineRemarks.length > 0 ||
    rawHistory.length > 0 ||
    Boolean(inspectionStep?.done || inspectionStep?.completed);

  const step3 = {
    stage: "On-Site Inspection",
    date: step3Completed
      ? (inspectionStep && inspectionStep.date !== "Pending"
          ? inspectionStep.date
          : complaint.lastUpdated || "Action In Progress")
      : "Pending",
    completed: step3Completed,
    done: step3Completed,
    details: latestRemark || (step3Completed
      ? "Field inspection and redressal action conducted by department personnel."
      : "Field staff will inspect site and initiate redressal.")
  };

  // 4. Stage 4: Final Redressal
  const resolutionStep = rawTimeline.find(
    (s) =>
      s &&
      s.stage &&
      (s.stage.toLowerCase().includes("resol") || s.stage.toLowerCase().includes("closed"))
  );
  const step4Completed = isResolved;
  const step4 = {
    stage: "Final Redressal",
    date: step4Completed
      ? (resolutionStep?.date || complaint.lastUpdated || "Resolved")
      : `Est. ${complaint.expectedResolution || "3-5 Working Days"}`,
    completed: step4Completed,
    done: step4Completed,
    details: step4Completed
      ? (resolutionStep?.details ||
          `Issue verified and resolved by ${complaint.assignedOfficer || "Assigned Officer"} (${complaint.department || "Department"}).`)
      : "Resolution confirmation upon verified field redressal."
  };

  return [step1, step2, step3, step4];
}

/**
 * Load all complaints from localStorage or return default seeds
 */
export function getStoredComplaints() {
  try {
    const raw = localStorage.getItem("civicflow_complaints");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Sanitize & normalize: Ensure all tickets have clean synchronized 4-stage timelines
        let hadChanges = false;
        const cleanList = parsed.filter((t) => t && typeof t === "object" && t.id).map((t) => {
          let itemPriority = t.priority;
          let itemDept = t.department;
          let itemTitle = t.title || "";
          let itemDescription = t.description || "";
          let origTitle = t.originalTitle || "";
          let origDesc = t.originalDescription || "";
          let origLang = t.originalLanguage || "";
          const fullDesc = `${t.title || ""} ${t.description || ""} ${t.address || ""}`.toLowerCase();

          // Auto-upgrade geo-department if Jalandhar / Punjab detected
          if ((!itemDept || itemDept === "Municipal Corporation" || itemDept.includes("Bhubaneswar")) && (fullDesc.includes("jalandhar") || fullDesc.includes("jalndar") || fullDesc.includes("punjab"))) {
            itemDept = "Municipal Corporation Jalandhar (MCJ)";
            hadChanges = true;
          }
          // Auto-upgrade priority if prolonged overflow or severe drain hazard detected
          if ((!itemPriority || itemPriority === "Normal") && (fullDesc.includes("overflow") || fullDesc.includes("4 day") || fullDesc.includes("drain") || fullDesc.includes("sewer") || fullDesc.includes("badbu") || fullDesc.includes("foul") || fullDesc.includes("bhargaya"))) {
            itemPriority = "High";
            hadChanges = true;
          }
          // Auto-translate Hindi/Hinglish title to official English administrative title
          const lowerTitle = itemTitle.toLowerCase();
          const lowerDesc = itemDescription.toLowerCase();
          if (lowerTitle.includes("mere ghar") || lowerTitle.includes("bhargaya") || lowerTitle.includes("nali") || lowerTitle.includes("naali") || lowerTitle.includes("paani") || lowerTitle.includes("kachra") || lowerTitle.includes("ganda") || lowerTitle.includes("badbu") || lowerTitle.includes("bijli")) {
            if (!origTitle) origTitle = itemTitle;
            if (!origDesc) origDesc = itemDescription;
            if (!origLang) origLang = "Hinglish";
            if (lowerTitle.includes("nali") || lowerTitle.includes("naali") || lowerTitle.includes("drain") || lowerDesc.includes("drain")) {
              itemTitle = "Drain Overflow Near Residence";
              if (!itemDescription || itemDescription === itemTitle || lowerDesc.includes("bhargaya") || lowerDesc.includes("overflow")) {
                itemDescription = "The local drainage near the residence in Jalandhar has overflowed and is causing foul odor, requiring immediate municipal sanitation clearance.";
              }
            } else if (lowerTitle.includes("bijli") || lowerTitle.includes("wire") || lowerTitle.includes("light")) {
              itemTitle = "Electrical Hazard & Power Supply Defect";
            } else if (lowerTitle.includes("kachra") || lowerTitle.includes("garbage")) {
              itemTitle = "Garbage Pile-up and Street Cleanliness Issue";
            }
            hadChanges = true;
          }

          const isResolved = (t.status || "").toLowerCase().includes("resol");
          const rawTimeline = Array.isArray(t.timeline) ? t.timeline : [];
          const hasMismatchedTimeline =
            rawTimeline.length > 4 ||
            (isResolved && rawTimeline.some((s) => !s.done && !s.completed)) ||
            (t.status !== "Pending" && rawTimeline[1] && !rawTimeline[1].done && !rawTimeline[1].completed);

          if (hasMismatchedTimeline || itemPriority !== t.priority || itemDept !== t.department || itemTitle !== t.title || origTitle !== t.originalTitle) {
            hadChanges = true;
            // Extract any extra timeline remarks into statusHistory so no notes are lost
            const extraRemarks = rawTimeline.filter(
              (s) =>
                s &&
                s.stage &&
                !["grievance registered", "assigned to department", "department assigned", "on-site inspection", "final redressal", "final resolution"].includes(
                  s.stage.toLowerCase()
                )
            );
            const currentHistory = Array.isArray(t.statusHistory) ? t.statusHistory : [];
            const existingRemarkTexts = new Set(currentHistory.map((h) => h.remarks));
            const newHistoryFromTimeline = extraRemarks
              .filter((r) => r.details && !existingRemarkTexts.has(r.details))
              .map((r, rIdx) => ({
                id: `HIST-AUTO-${rIdx}-${Date.now()}`,
                timestamp: r.date || "Logged",
                date: r.date || "Logged",
                action: r.stage || "Officer Remark",
                officer: t.assignedOfficer || "Assigned Officer",
                remarks: r.details
              }));

            const synced = {
              ...t,
              title: itemTitle,
              description: itemDescription,
              originalTitle: origTitle || t.originalTitle || "",
              originalDescription: origDesc || t.originalDescription || "",
              originalLanguage: origLang || t.originalLanguage || "English",
              translatedTitle: itemTitle,
              translatedDescription: itemDescription,
              priority: itemPriority,
              department: itemDept,
              timeline: syncComplaintTimeline({ ...t, priority: itemPriority, department: itemDept }),
              statusHistory: [...currentHistory, ...newHistoryFromTimeline]
            };
            return synced;
          }
          return t;
        });

        const existingIds = new Set(cleanList.map((t) => t.id));
        const missingSeeds = SEED_COMPLAINTS.filter((s) => s && s.id && !existingIds.has(s.id));
        if (missingSeeds.length > 0 || hadChanges) {
          const merged = [...cleanList, ...missingSeeds];
          localStorage.setItem("civicflow_complaints", JSON.stringify(merged));
          return merged;
        }
        return cleanList.length > 0 ? cleanList : SEED_COMPLAINTS;
      }
    }
  } catch {
    // Ignore read errors
  }
  // If nothing saved, initialize with seed complaints
  try {
    localStorage.setItem("civicflow_complaints", JSON.stringify(SEED_COMPLAINTS));
  } catch {
    // Ignore write errors
  }
  return SEED_COMPLAINTS;
}

/**
 * Save a newly submitted complaint and route it to the proper department
 */
export function saveNewComplaint(complaint) {
  try {
    const currentList = getStoredComplaints();
    const updated = [complaint, ...currentList];
    localStorage.setItem("civicflow_complaints", JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Failed to save complaint:", err);
    return [complaint];
  }
}

/**
 * Update complaint status or add remarks
 */
export function updateComplaintRecord(ticketId, updatedFields) {
  try {
    const currentList = getStoredComplaints();
    const cleanId = (ticketId || "").trim().toLowerCase();
    const updated = currentList.map((t) => {
      if (t.id && t.id.trim().toLowerCase() === cleanId) {
        const merged = { ...t, ...updatedFields };
        merged.timeline = syncComplaintTimeline(merged);
        return merged;
      }
      return t;
    });
    localStorage.setItem("civicflow_complaints", JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Failed to update complaint:", err);
    return [];
  }
}

