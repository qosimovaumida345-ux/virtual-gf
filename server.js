// ═══════════════════════════════════════════════════════
//  SERVER - Express + Telegram Bot Launcher
// ═══════════════════════════════════════════════════════

const express = require("express");
const config = require("./config");
const bot = require("./bot");

const app = express();

// ─── Health check & keep-alive endpoint ───
app.get("/", (req, res) => {
  res.json({
    status: "💕 Virtual Girlfriend Bot is alive!",
    bot: config.GF_NAME,
    provider: config.AI_PROVIDER,
    uptime: Math.floor(process.uptime()) + "s",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// ─── Self-ping to prevent Render from sleeping ───
function selfPing() {
  const url = process.env.RENDER_EXTERNAL_URL;
  if (url) {
    const https = require("https");
    const http = require("http");
    const client = url.startsWith("https") ? https : http;

    setInterval(() => {
      client
        .get(`${url}/health`, (res) => {
          console.log(`[Self-Ping] Status: ${res.statusCode}`);
        })
        .on("error", (err) => {
          console.error("[Self-Ping] Error:", err.message);
        });
    }, 4 * 60 * 1000); // Every 4 minutes
  }
}

// ─── Start everything ───
async function start() {
  // Validate required env vars
  if (!config.BOT_TOKEN) {
    console.error("❌ BOT_TOKEN is missing! Set it in environment variables.");
    process.exit(1);
  }

  if (!config.OPENROUTER_API_KEY && !config.GROQ_API_KEY) {
    console.error(
      "❌ Either OPENROUTER_API_KEY or GROQ_API_KEY is required!"
    );
    process.exit(1);
  }

  console.log("═══════════════════════════════════════════");
  console.log(`  💕 ${config.GF_NAME} - Virtual Girlfriend Bot`);
  console.log("═══════════════════════════════════════════");
  console.log(`  AI Provider : ${config.AI_PROVIDER}`);
  console.log(`  AI Model    : ${config.AI_MODEL}`);
  console.log(`  GF Name     : ${config.GF_NAME}`);
  console.log(`  GF Age      : ${config.GF_AGE}`);
  console.log(`  Port        : ${config.PORT}`);
  console.log("═══════════════════════════════════════════");

  // Launch Telegram bot (polling mode)
  try {
    await bot.launch();
    console.log("✅ Telegram bot started successfully!");
  } catch (err) {
    console.error("❌ Failed to start bot:", err.message);
    process.exit(1);
  }

  // Start Express server
  app.listen(config.PORT, () => {
    console.log(`🌐 Server running on port ${config.PORT}`);
    selfPing();
  });
}

start();

// Graceful shutdown
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
