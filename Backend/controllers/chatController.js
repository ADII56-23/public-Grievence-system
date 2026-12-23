import { chatWithCivicAssistant } from "../services/aiService.js";

/**
 * @desc    Chat with multilingual JanSamadhan AI Civic Assistant
 * @route   POST /api/chat
 * @access  Public (Citizen, Officer, or Guest)
 */
export const handleChatMessage = async (req, res) => {
  try {
    const { message, history, language } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required."
      });
    }

    const response = await chatWithCivicAssistant({
      message: message.trim(),
      history: Array.isArray(history) ? history : [],
      user: req.user || null,
      language: language || "en"
    });

    res.json(response);
  } catch (error) {
    console.error("[Chat Controller Error]:", error);
    res.status(500).json({
      success: false,
      message: "Civic assistant encountered an issue: " + error.message,
      reply: "I am temporarily having trouble reaching the AI server. Please try again or navigate using the portal links."
    });
  }
};

