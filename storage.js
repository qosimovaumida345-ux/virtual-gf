// ═══════════════════════════════════════════════════════
//  USER STORAGE - JSON-based persistent memory
// ═══════════════════════════════════════════════════════

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load all users
function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error loading users:", err.message);
  }
  return {};
}

// Save all users
function saveUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving users:", err.message);
  }
}

// Get a specific user profile
function getUser(userId) {
  const users = loadUsers();
  return users[userId] || null;
}

// Create or update a user profile
function saveUser(userId, userData) {
  const users = loadUsers();
  users[userId] = {
    ...users[userId],
    ...userData,
    updatedAt: new Date().toISOString(),
  };
  saveUsers(users);
  return users[userId];
}

// Check if user exists and has completed onboarding
function isOnboarded(userId) {
  const user = getUser(userId);
  return user && user.onboarded === true;
}

// ═══════════════════════════════════════════════════════
//  CONVERSATION HISTORY
// ═══════════════════════════════════════════════════════

const HISTORY_DIR = path.join(DATA_DIR, "history");

if (!fs.existsSync(HISTORY_DIR)) {
  fs.mkdirSync(HISTORY_DIR, { recursive: true });
}

function getHistoryFile(userId) {
  return path.join(HISTORY_DIR, `${userId}.json`);
}

function getHistory(userId) {
  try {
    const file = getHistoryFile(userId);
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error loading history:", err.message);
  }
  return [];
}

function addToHistory(userId, role, content, maxHistory = 50) {
  const history = getHistory(userId);
  history.push({ role, content, timestamp: Date.now() });

  // Trim old messages but keep system context fresh
  while (history.length > maxHistory) {
    history.shift();
  }

  try {
    fs.writeFileSync(
      getHistoryFile(userId),
      JSON.stringify(history, null, 2),
      "utf-8"
    );
  } catch (err) {
    console.error("Error saving history:", err.message);
  }
  return history;
}

function clearHistory(userId) {
  try {
    const file = getHistoryFile(userId);
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  } catch (err) {
    console.error("Error clearing history:", err.message);
  }
}

module.exports = {
  getUser,
  saveUser,
  isOnboarded,
  getHistory,
  addToHistory,
  clearHistory,
};
