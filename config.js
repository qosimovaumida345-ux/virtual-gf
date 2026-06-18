// ═══════════════════════════════════════════════════════
//  CONFIGURATION - Virtual Girlfriend Bot
// ═══════════════════════════════════════════════════════

module.exports = {
  // Telegram Bot Token
  BOT_TOKEN: process.env.BOT_TOKEN,

  // AI Provider: "openrouter" or "groq"
  AI_PROVIDER: process.env.AI_PROVIDER || "openrouter",

  // OpenRouter API Key
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,

  // Groq API Key
  GROQ_API_KEY: process.env.GROQ_API_KEY,

  // AI Model to use
  AI_MODEL: process.env.AI_MODEL || "deepseek/deepseek-chat-v3-0324",

  // Girlfriend's name
  GF_NAME: process.env.GF_NAME || "Laylo",

  // Girlfriend's personality description (customizable)
  GF_PERSONALITY: process.env.GF_PERSONALITY || "Sen juda mehribon, romantik, g'amxo'r, hazilkash va sevimli qizsanx. Sen haqiqiy inson kabi gaplashasanx. Sen o'zbek qizisanx.",

  // Girlfriend's age
  GF_AGE: process.env.GF_AGE || "20",

  // Photo URL for the girlfriend avatar
  GF_PHOTO_URL: process.env.GF_PHOTO_URL || "",

  // Server port
  PORT: process.env.PORT || 3000,

  // Max conversation history per user (to manage token limits)
  MAX_HISTORY: 50,
};
