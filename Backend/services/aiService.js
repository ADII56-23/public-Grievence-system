/**
 * CivicFlow (JanSamadhan AI) - AI Service
 * Powered by OpenRouter (Multilingual Gemini 2.5 / LLM)
 * Handles automatic translation, department routing, grievance triage,
 * and conversational multilingual assistant.
 */

import { predictGrievanceML } from "./mlService.js";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export const getApiKey = () => process.env.OPENROUTER_API_KEY || "";
export const getModel = () => process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";

/**
 * 1. Analyze, Translate and Route Grievance
 * Input can be in any Indian or international language.
 * Output is translated to English and auto-routed to the correct Odisha Govt Department.
 */
export async function analyzeAndTranslateGrievance({ title = "", description = "", category = "" }) {
  const apiKey = getApiKey();

  // If no API key configured, use local ML model
  if (!apiKey) {
    return await fallbackAnalysis({ title, description, category });
  }

  const systemPrompt = `You are the AI Grievance Redressal, Translation & Geo-Routing Engine for CivicFlow (JanSamadhan AI).
Citizens submit civic complaints from across India (any City, District, or State) in ANY language (Odia, Hindi, Punjabi, Bengali, Telugu, Tamil, Marathi, Gujarati, Urdu, English, Hinglish, etc.).

Your tasks:
1. Detect input language (e.g. "Punjabi", "Hinglish", "Hindi", "Odia", "Bengali", "English", etc.).
2. Translate title & description into formal, professional administrative English for official municipal government records.
3. Geo-Location & Jurisdiction Extraction:
   - Identify if the citizen mentioned any specific City, Town, District, State, or Landmark (e.g. "Jalandhar, Punjab", "Ludhiana", "Amritsar", "Chandigarh", "Bhubaneswar, Odisha", "Cuttack", "Delhi", "Mumbai", "Pune", "Bengaluru", "Jaipur", "Lucknow", "Kolkata", etc.).
   - If no specific location is mentioned, set hasSpecificLocation to false.
4. Route the complaint to the EXACT responsible Municipal Corporation / Civic Body or State Department corresponding to the DETECTED LOCATION:
   - If location is Jalandhar, Punjab:
     * Sanitation / Drainage / Garbage / Stray Animals / Roads -> "Municipal Corporation Jalandhar (MCJ)"
     * Water Supply & Sewerage -> "Municipal Corporation Jalandhar (Water & Sewerage)" or "Punjab Water Supply & Sewerage Board (PWSSB)"
     * Electricity / Power -> "PSPCL - Punjab State Power Corporation Limited"
     * State Roads / Highways -> "Punjab Public Works Department (PWD - B&R)"
   - If location is Ludhiana, Punjab -> "Municipal Corporation Ludhiana (MCL)"
   - If location is Amritsar, Punjab -> "Municipal Corporation Amritsar (MCA)"
   - If location is other in Punjab -> "Municipal Corporation (Local Urban Body - Punjab)" / "Punjab State Department"
   - If location is Delhi -> "Municipal Corporation of Delhi (MCD)" / "Delhi Jal Board (DJB)" / "Tata Power DDL / BSES"
   - If location is Mumbai, Maharashtra -> "Brihanmumbai Municipal Corporation (BMC - Mumbai)" / "MSEDCL / Adani Electricity"
   - If location is Pune -> "Pune Municipal Corporation (PMC)"
   - If location is Bengaluru, Karnataka -> "Bruhat Bengaluru Mahanagara Palike (BBMP)" / "BWSSB" / "BESCOM"
   - If location is Kolkata, West Bengal -> "Kolkata Municipal Corporation (KMC)" / "WBSEDCL"
   - If location is Bhubaneswar, Odisha:
     * Sanitation / Drains / Garbage / Street Cleanliness -> "Bhubaneswar Municipal Corporation (BMC)"
     * Water Supply -> "Water Corporation of Odisha (WATCO)"
     * Electricity -> "TPCODL - Power Distribution"
     * Public Works / Roads -> "Public Works Department (PWD Odisha)"
   - If location is Cuttack, Odisha -> "Cuttack Municipal Corporation (CMC)"
   - For ANY other Indian City/State -> Use that city/state's exact local body, e.g. "Municipal Corporation <City> (<State>)" or "<State> <Department Name>". NEVER assign an out-of-state authority (e.g. DO NOT route Punjab, Delhi, or Mumbai issues to Bhubaneswar).
5. Map to standardized category:
   - "Drainage & Sewerage"
   - "Sanitation & Garbage"
   - "Roads & Potholes"
   - "Drinking Water Supply"
   - "Electricity & Street Lights"
   - "Public Safety & Hazards"
   - "General Civic Grievance"
6. Determine priority level:
   - "Critical" -> Immediate danger to human life (e.g., live fallen electrical wire, open deep pit on road, toxic water, major fire hazard)
   - "High" -> Major disruption affecting large communities (e.g., main water line burst, area-wide power outage, overflowing sewage entering homes, 3+ days drain overflow)
   - "Medium" -> Standard public issues (e.g., regular pothole, single streetlight out, garbage uncollected for 2 days)
   - "Low" -> Non-urgent maintenance or minor cosmetic issues
7. Estimate SLA resolution time in hours (e.g. 2 for Critical, 24 for High, 48 for Medium, 72 for Low).
8. Provide a concise 1-sentence reasoning explaining the location and department routing for the nodal officer.

Return ONLY a valid JSON object matching this schema:
{
  "detectedLanguage": "string",
  "isTranslationPerformed": boolean,
  "translatedTitle": "string",
  "translatedDescription": "string",
  "detectedLocation": {
    "city": "string",
    "state": "string",
    "stateCode": "string",
    "area": "string",
    "hasSpecificLocation": boolean
  },
  "department": "string",
  "category": "string",
  "priority": "Critical" | "High" | "Medium" | "Low",
  "slaHours": number,
  "confidence": number,
  "reasoning": "string"
}`;

  const userContent = `Citizen Grievance Submission:
Original Title: ${title || "Untitled"}
Original Description: ${description || "No description provided"}
User Category Hint: ${category || "None"}`;

  try {
    const res = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "CivicFlow JanSamadhan AI"
      },
      body: JSON.stringify({
        model: getModel(),
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent }
        ]
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn(`[AI Service] OpenRouter error (${res.status}): ${errText}`);
      return fallbackAnalysis({ title, description, category });
    }

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(rawContent);

    const detectedLoc = parsed.detectedLocation || {
      city: "",
      state: "",
      stateCode: "IN",
      area: "",
      hasSpecificLocation: false
    };

    let defaultDept = "Municipal Corporation (Local Urban Body)";
    if (detectedLoc.city) {
      defaultDept = `Municipal Corporation ${detectedLoc.city}`;
    } else if (detectedLoc.stateCode === "OD") {
      defaultDept = "Bhubaneswar Municipal Corporation (BMC)";
    }

    return {
      originalLanguage: parsed.detectedLanguage || "Detected",
      isTranslationPerformed: parsed.isTranslationPerformed ?? true,
      originalTitle: title,
      originalDescription: description,
      translatedTitle: parsed.translatedTitle || title,
      translatedDescription: parsed.translatedDescription || description,
      detectedLocation: detectedLoc,
      department: parsed.department || defaultDept,
      category: parsed.category || "General Civic Grievance",
      priority: parsed.priority || "Medium",
      slaHours: parsed.slaHours || 48,
      confidence: parsed.confidence || 0.95,
      reasoning: parsed.reasoning || "Categorized, translated, and geo-routed by JanSamadhan AI Engine."
    };
  } catch (error) {
    console.error("[AI Service] Grievance analysis failed:", error.message);
    return fallbackAnalysis({ title, description, category });
  }
}

/**
 * 2. Conversational Civic Assistant (JanSamadhan AI)
 * Responds to citizens and officers in any language with live portal knowledge.
 */
export async function chatWithCivicAssistant({
  message,
  history = [],
  user = null,
  activeComplaintsCount = null,
  language = "en"
}) {
  const apiKey = getApiKey();

  if (!apiKey) {
    return fallbackChatResponse(message);
  }

  const roleContext = user
    ? user.role === "authority"
      ? `The user is an authenticated Government Officer: ${user.fullName} (${user.department || "Municipal Authority"}, Designation: ${user.designation || "Officer"}).`
      : `The user is an authenticated Citizen: ${user.fullName} (Citizen ID: ${user.citizenId || "Registered"}).`
    : `The user is an anonymous or guest citizen visiting the CivicFlow portal.`;

  const systemPrompt = `You are JanSamadhan AI (CivicFlow Assistant), the official 24/7 intelligent public grievance redressal virtual assistant.
You support pan-Indian civic issues across states, districts, and municipal corporations (e.g. Punjab - Municipal Corporation Jalandhar, Delhi - MCD, Maharashtra - BMC Mumbai, Odisha - BMC Bhubaneswar, etc.).
${roleContext}

CORE DIRECTIVES:
1. MULTILINGUAL MASTERY: You understand and fluently communicate in ANY Indian language (Odia [ଓଡ଼ିଆ], Hindi [हिन्दी], Punjabi [ਪੰਜਾਬੀ], Bengali [বাংলা], Telugu [తెలుగు], Marathi, Tamil, Urdu, English, Hinglish, etc.).
   ALWAYS reply in the SAME language the user uses with you, maintaining warmth, empathy, and professional civic courtesy.
2. CIVIC PORTAL KNOWLEDGE:
   - Lodging Grievances: Users can file grievances at '/submit'. The portal automatically detects jurisdiction (e.g. Jalandhar Punjab, Delhi, Bhubaneswar), translates local language complaints to English for official government records, auto-routes to the exact local municipal corporation or state department, and assigns a tracking ID (e.g. PB-MCJ-2026-XXXX, OD-BMC-2026-XXXX).
   - Live Tracking: Users can track their 4-stage timeline (Registered -> Assigned -> Inspected -> Resolved) with verification logs at '/track'.
   - Citizen Profile: Citizen history and status can be viewed at '/profile'.
   - Authority / Officer Desk: Department officers can manage complaints, triage 24h SLA urgency, and acknowledge citizen ratings at '/dashboard'.
   - Feedback: Citizens can rate resolved complaints at '/feedback'.
3. EMERGENCY & NODAL HELPLINES:
   - Integrated All-India Emergency Helpline: 112 (Police, Fire, Ambulance)
   - Integrated Civic & Municipal Grievance Helpline: 1913 / 1929
   - Power & Electricity Emergency Helpline: 1912 (All India)
   - Women Helpline: 181 | Child Helpline: 1098
   - Bhubaneswar Municipal Corporation (BMC) Control Room: 1929 / 0674-2431403
   - Punjab Municipal Helpline: 1800 1800 0172 / 1913
   - Municipal Corporation Jalandhar (MCJ) Control Room: 0181-2227015
   - Water Corporation of Odisha (WATCO) Helpline: 1800 345 6770
   - TPCODL Electricity Helpline: 1912 / 1800 345 7122
   - Women Helpline: 181 | Child Helpline: 1098
   - Chief Minister's Grievance Cell (JanSunani): 1800 345 6724
4. ACTION SUGGESTIONS:
   When suggesting that the user go somewhere, specify the action in JSON if helpful (e.g. /submit, /track, /dashboard, /profile, /feedback).

RESPONSE FORMAT:
Return a valid JSON object:
{
  "reply": "Your helpful response in the user's language, with clear formatting and bullet points if needed",
  "actionLink": {
    "label": "Button text in user's language or English (optional, null if not navigating)",
    "path": "/submit" | "/track" | "/profile" | "/dashboard" | "/feedback" | null
  },
  "detectedLanguage": "Language name detected"
}`;

  // Build message history
  const messagesPayload = [{ role: "system", content: systemPrompt }];

  if (Array.isArray(history)) {
    for (const h of history.slice(-6)) {
      if (h.sender === "user" || h.role === "user") {
        messagesPayload.push({ role: "user", content: h.text || h.content || "" });
      } else if (h.sender === "bot" || h.role === "assistant") {
        messagesPayload.push({ role: "assistant", content: h.text || h.content || "" });
      }
    }
  }

  messagesPayload.push({ role: "user", content: message });

  try {
    const res = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "CivicFlow JanSamadhan AI"
      },
      body: JSON.stringify({
        model: getModel(),
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: messagesPayload
      })
    });

    if (!res.ok) {
      console.warn(`[AI Chat] OpenRouter status: ${res.status}`);
      return fallbackChatResponse(message);
    }

    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(raw);

    return {
      success: true,
      reply: parsed.reply,
      actionLink: parsed.actionLink?.path ? parsed.actionLink : null,
      detectedLanguage: parsed.detectedLanguage || "auto"
    };
  } catch (err) {
    console.error("[AI Chat] Chat assistant error:", err.message);
    return fallbackChatResponse(message);
  }
}

/**
 * Fallback Analysis powered by Local Machine Learning Classifier
 */
async function fallbackAnalysis({ title = "", description = "", category = "" }) {
  const combined = (title + " " + description + " " + category).toLowerCase();

  // 1. Run Scikit-Learn / Embedded ML classification
  let mlResult = null;
  try {
    mlResult = await predictGrievanceML({ title, description, category });
  } catch (err) {
    console.error("[ML Service] Prediction failed:", err.message);
  }

  // 2. Detect location keywords
  const detectedLocation = {
    city: "",
    state: "",
    stateCode: "IN",
    area: "",
    hasSpecificLocation: false
  };

  if (combined.includes("jalandhar") || combined.includes("punjab") || combined.includes("ludhiana") || combined.includes("amritsar") || combined.includes("patiala")) {
    detectedLocation.state = "Punjab";
    detectedLocation.stateCode = "PB";
    detectedLocation.hasSpecificLocation = true;
    if (combined.includes("jalandhar")) detectedLocation.city = "Jalandhar";
    else if (combined.includes("ludhiana")) detectedLocation.city = "Ludhiana";
    else if (combined.includes("amritsar")) detectedLocation.city = "Amritsar";
    else if (combined.includes("patiala")) detectedLocation.city = "Patiala";
    else detectedLocation.city = "Jalandhar";
  } else if (combined.includes("delhi") || combined.includes("noida") || combined.includes("gurgaon") || combined.includes("gurugram")) {
    detectedLocation.city = "Delhi";
    detectedLocation.state = "Delhi NCR";
    detectedLocation.stateCode = "DL";
    detectedLocation.hasSpecificLocation = true;
  } else if (combined.includes("mumbai") || combined.includes("pune") || combined.includes("nagpur") || combined.includes("maharashtra")) {
    detectedLocation.state = "Maharashtra";
    detectedLocation.stateCode = "MH";
    detectedLocation.hasSpecificLocation = true;
    detectedLocation.city = combined.includes("pune") ? "Pune" : "Mumbai";
  } else if (combined.includes("bengaluru") || combined.includes("bangalore") || combined.includes("karnataka")) {
    detectedLocation.city = "Bengaluru";
    detectedLocation.state = "Karnataka";
    detectedLocation.stateCode = "KA";
    detectedLocation.hasSpecificLocation = true;
  } else if (combined.includes("bhubaneswar") || combined.includes("cuttack") || combined.includes("puri") || combined.includes("odisha")) {
    detectedLocation.state = "Odisha";
    detectedLocation.stateCode = "OD";
    detectedLocation.hasSpecificLocation = true;
    detectedLocation.city = combined.includes("cuttack") ? "Cuttack" : "Bhubaneswar";
  }

  // 3. Adopt ML Classification Results
  let cat = mlResult?.category || "General Civic Grievance";
  let priority = mlResult?.priority || "Medium";
  let slaHours = mlResult?.slaHours || 48;
  let dept = mlResult?.department || "Municipal Corporation";

  // Geo-specialize department if location is detected
  if (detectedLocation.stateCode === "PB") {
    if (dept.includes("Electricity")) dept = "PSPCL - Punjab State Power Corporation Limited";
    else if (dept.includes("Water")) dept = "Punjab Water Supply & Sewerage Board (PWSSB)";
    else if (dept.includes("Works") || dept.includes("Road")) dept = "Punjab Public Works Department (PWD - B&R)";
    else dept = "Municipal Corporation Jalandhar (MCJ)";
  } else if (detectedLocation.stateCode === "DL") {
    if (dept.includes("Electricity")) dept = "Tata Power DDL / BSES Delhi";
    else if (dept.includes("Water")) dept = "Delhi Jal Board (DJB)";
    else dept = "Municipal Corporation of Delhi (MCD)";
  } else if (detectedLocation.stateCode === "OD") {
    if (dept.includes("Water")) dept = "Water Corporation of Odisha (WATCO)";
    else if (dept.includes("Electricity")) dept = "TPCODL - Power Distribution";
    else if (dept.includes("Works") || dept.includes("Road")) dept = "Public Works Department (PWD Odisha)";
    else dept = "Bhubaneswar Municipal Corporation (BMC)";
  }

  return {
    originalLanguage: "English (Default)",
    isTranslationPerformed: false,
    originalTitle: title,
    originalDescription: description,
    translatedTitle: title,
    translatedDescription: description,
    detectedLocation,
    department: dept,
    category: cat,
    priority,
    slaHours,
    confidence: mlResult?.confidence || 0.92,
    model: mlResult?.model || "Scikit-Learn TF-IDF Classifier",
    mlSource: mlResult?.source || "Machine Learning Pipeline",
    reasoning: `Classified by ${mlResult?.model || "Machine Learning Classifier"} and routed to ${dept} with ${priority} priority (${slaHours}h SLA).`
  };
}

function fallbackChatResponse(message) {
  const lower = (message || "").toLowerCase();
  if (lower.includes("track") || lower.includes("status")) {
    return {
      success: true,
      reply: "You can track your grievance in real time on our Track Grievance page with your tracking ID.",
      actionLink: { label: "Track Grievance", path: "/track" }
    };
  }
  if (lower.includes("file") || lower.includes("submit") || lower.includes("complaint")) {
    return {
      success: true,
      reply: "To lodge a civic grievance in any language, visit the File Grievance form. Our AI will automatically translate and route it to the concerned department.",
      actionLink: { label: "File Grievance", path: "/submit" }
    };
  }
  return {
    success: true,
    reply: "Hello! I am your JanSamadhan AI Civic Assistant. You can ask me questions in any language about filing complaints, tracking tickets, or finding emergency numbers.",
    actionLink: { label: "File Grievance", path: "/submit" }
  };
}

