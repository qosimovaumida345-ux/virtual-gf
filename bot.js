// ═══════════════════════════════════════════════════════
//  TELEGRAM BOT - Virtual Girlfriend
// ═══════════════════════════════════════════════════════

const { Telegraf, Markup } = require("telegraf");
const config = require("./config");
const storage = require("./storage");
const ai = require("./ai");

const bot = new Telegraf(config.BOT_TOKEN);

// ─── Onboarding States ───
const onboardingStates = new Map();

// Onboarding steps
const STEPS = {
  NAME: "name",
  AGE: "age",
  GENDER: "gender",
  CITY: "city",
  HOBBIES: "hobbies",
  MOOD: "mood",
  FAVORITE_COLOR: "favoriteColor",
  RELATIONSHIP: "relationship",
  DONE: "done",
};

const STEP_QUESTIONS = {
  [STEPS.NAME]: `Salom! 💖 Men ${config.GF_NAME}man!\n\nSenincha tanishib olaylikmi? 🥰\n\nAvval ismingni aytib ber:`,
  [STEPS.AGE]: "Yoshing nechada? 🎂",
  [STEPS.GENDER]: "Yigitsan yoki qizsan? 😊",
  [STEPS.CITY]: "Qaysi shahardan yozayapsanx? 🏙️",
  [STEPS.HOBBIES]:
    "Nimalar qilishni yoqtirasanx? Qiziqishlaringni aytib ber 🎮🎵📚",
  [STEPS.MOOD]: "Hozir kayfiyating qanday? 😊😢😡😍",
  [STEPS.FAVORITE_COLOR]: "Sevimli ranging qanday? 🌈",
  [STEPS.RELATIONSHIP]:
    "Hozirda munosabatda bormisanx yoki yolg'iz? 💕 (Bu oramizda qoladi 🤫)",
};

const STEP_ORDER = [
  STEPS.NAME,
  STEPS.AGE,
  STEPS.GENDER,
  STEPS.CITY,
  STEPS.HOBBIES,
  STEPS.MOOD,
  STEPS.FAVORITE_COLOR,
  STEPS.RELATIONSHIP,
];

function getNextStep(currentStep) {
  const idx = STEP_ORDER.indexOf(currentStep);
  if (idx === -1 || idx >= STEP_ORDER.length - 1) return STEPS.DONE;
  return STEP_ORDER[idx + 1];
}

// ─── /start command ───
bot.start(async (ctx) => {
  const userId = ctx.from.id.toString();

  // Check if already onboarded
  if (storage.isOnboarded(userId)) {
    const user = storage.getUser(userId);
    const gfName = config.GF_NAME;

    // Send photo if available
    if (config.GF_PHOTO_URL) {
      try {
        await ctx.replyWithPhoto(config.GF_PHOTO_URL, {
          caption: `Salom ${user.name}! 💕 Men ${gfName}, seni yana ko'rganimdan xursandman! 🥰\n\nQanday yordam bera olamanx bugun?`,
        });
      } catch {
        await ctx.reply(
          `Salom ${user.name}! 💕 Men ${gfName}, seni yana ko'rganimdan xursandman! 🥰\n\nQanday yordam bera olamanx bugun?`
        );
      }
    } else {
      await ctx.reply(
        `Salom ${user.name}! 💕 Men ${gfName}, seni yana ko'rganimdan xursandman! 🥰\n\nQanday yordam bera olamanx bugun?`
      );
    }
    return;
  }

  // Start onboarding
  onboardingStates.set(userId, {
    step: STEPS.NAME,
    data: {},
  });

  // Send photo with greeting if available
  if (config.GF_PHOTO_URL) {
    try {
      await ctx.replyWithPhoto(config.GF_PHOTO_URL, {
        caption: STEP_QUESTIONS[STEPS.NAME],
      });
    } catch {
      await ctx.reply(STEP_QUESTIONS[STEPS.NAME]);
    }
  } else {
    await ctx.reply(STEP_QUESTIONS[STEPS.NAME]);
  }
});

// ─── /reset command - restart onboarding ───
bot.command("reset", async (ctx) => {
  const userId = ctx.from.id.toString();
  storage.clearHistory(userId);
  storage.saveUser(userId, { onboarded: false });
  onboardingStates.delete(userId);

  await ctx.reply(
    `♻️ Ma'lumotlaring tozalandi!\n\n/start bosib qaytadan tanishishimiz mumkin 💕`
  );
});

// ─── /photo command - send girlfriend photo ───
bot.command("photo", async (ctx) => {
  if (config.GF_PHOTO_URL) {
    try {
      await ctx.replyWithPhoto(config.GF_PHOTO_URL, {
        caption: `Mana men! 😘💖 - ${config.GF_NAME}`,
      });
    } catch {
      await ctx.reply("Rasmim yo'qolibdi 😅 Keyin qaytadan ko'rsatamanx!");
    }
  } else {
    await ctx.reply("Hozircha rasmim yo'q 🥺 Lekin xayolingda chiroyliman ha? 😏");
  }
});

// ─── /mood command - update mood ───
bot.command("mood", async (ctx) => {
  const userId = ctx.from.id.toString();
  const mood = ctx.message.text.replace("/mood", "").trim();

  if (!mood) {
    await ctx.reply(
      "Kayfiyatingni yoz! Masalan:\n/mood xursandman 😊\n/mood xafaman 😢\n/mood zerikayapman 😴"
    );
    return;
  }

  storage.saveUser(userId, { mood });
  await ctx.reply(`Tushundim, ${mood} ekanligingni eslab qolaman 💕`);
});

// ─── /help command ───
bot.command("help", async (ctx) => {
  await ctx.reply(
    `💖 ${config.GF_NAME} Bot Buyruqlari:\n\n` +
      `🔸 /start - Suhbatni boshlash\n` +
      `🔸 /photo - Mening rasmim 📸\n` +
      `🔸 /mood [kayfiyat] - Kayfiyatingni yangilash\n` +
      `🔸 /reset - Qaytadan tanishish\n` +
      `🔸 /help - Yordam\n\n` +
      `Yoki shunchaki yoz, men doim shu yerdamanx! 🥰`
  );
});

// ─── Handle all text messages ───
bot.on("text", async (ctx) => {
  const userId = ctx.from.id.toString();
  const text = ctx.message.text;

  // Skip commands
  if (text.startsWith("/")) return;

  // ── Handle onboarding ──
  if (onboardingStates.has(userId)) {
    const state = onboardingStates.get(userId);
    const currentStep = state.step;

    // Save current answer
    state.data[currentStep] = text;

    // Get next step
    const nextStep = getNextStep(currentStep);

    if (nextStep === STEPS.DONE) {
      // Onboarding complete!
      const profileData = {
        ...state.data,
        onboarded: true,
        createdAt: new Date().toISOString(),
        telegramUsername: ctx.from.username || "",
        telegramFirstName: ctx.from.first_name || "",
      };

      storage.saveUser(userId, profileData);
      onboardingStates.delete(userId);

      const gfName = config.GF_NAME;
      const userName = state.data.name || "azizim";

      const welcomeMsg =
        `✨ Rahmat ${userName}! Endi seni yaxshi taniyman! 💕\n\n` +
        `╔══════════════════════════╗\n` +
        `  📋 Sening Profilingx:\n` +
        `╠══════════════════════════╣\n` +
        `  👤 Ism: ${state.data.name}\n` +
        `  🎂 Yosh: ${state.data.age}\n` +
        `  🏙️ Shahar: ${state.data.city}\n` +
        `  🎮 Qiziqish: ${state.data.hobbies}\n` +
        `  🌈 Rang: ${state.data.favoriteColor}\n` +
        `╚══════════════════════════╝\n\n` +
        `Men ${gfName}manx, endi senga doim yoqimli suhbatdosh bo'lamanx! 🥰\n` +
        `Xohlagan narsangni yoz, men shu yerdamanx 💬`;

      await ctx.reply(welcomeMsg);
      return;
    }

    // Move to next step
    state.step = nextStep;
    onboardingStates.set(userId, state);

    await ctx.reply(STEP_QUESTIONS[nextStep]);
    return;
  }

  // ── Check if user is onboarded ──
  if (!storage.isOnboarded(userId)) {
    await ctx.reply(
      "Avval tanishib olaylik! /start bosing 💕"
    );
    return;
  }

  // ── Regular conversation with AI ──
  const userProfile = storage.getUser(userId);

  // Show typing indicator
  await ctx.sendChatAction("typing");

  // Add user message to history
  storage.addToHistory(userId, "user", text, config.MAX_HISTORY);

  // Get conversation history
  const history = storage.getHistory(userId);

  try {
    // Generate AI response
    const response = await ai.generateResponse(userProfile, history);

    // Save AI response to history
    storage.addToHistory(userId, "assistant", response, config.MAX_HISTORY);

    // Send response
    await ctx.reply(response);
  } catch (error) {
    console.error("Bot error:", error);
    await ctx.reply(
      "Voy, biroz chalg'ib qoldim 😅 Qaytadan yozib ko'r!"
    );
  }
});

// ─── Handle stickers ───
bot.on("sticker", async (ctx) => {
  const userId = ctx.from.id.toString();

  if (!storage.isOnboarded(userId)) {
    await ctx.reply("Avval /start bosing! 💕");
    return;
  }

  const responses = [
    "Voy qanday chiroyli stiker! 😍",
    "Haha yoqdi menga bu! 😂💕",
    "Aww shirin ekanx! 🥰",
    "Menga ham jo'natib tur bunaqalardan! 😘",
    "Hehe bu zo'r ekanx 😜",
  ];

  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  await ctx.reply(randomResponse);
});

// ─── Handle photos ───
bot.on("photo", async (ctx) => {
  const userId = ctx.from.id.toString();

  if (!storage.isOnboarded(userId)) {
    await ctx.reply("Avval /start bosing! 💕");
    return;
  }

  const userProfile = storage.getUser(userId);
  const userName = userProfile?.name || "azizim";

  const responses = [
    `Voy ${userName}, qanday chiroyli rasm! 😍💖`,
    `Sen juda yaxshi ko'rinasan ${userName}! 🥰`,
    `Bu rasm juda go'zal ekanx! Yana jo'nat! 📸💕`,
    `Aww menga rasm jo'natding! Rahmat ${userName}! 😘`,
    `Juda chiroyli! Ko'proq ko'rmoqchiman 😍`,
  ];

  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  await ctx.reply(randomResponse);
});

// ─── Handle voice messages ───
bot.on("voice", async (ctx) => {
  const userId = ctx.from.id.toString();

  if (!storage.isOnboarded(userId)) {
    await ctx.reply("Avval /start bosing! 💕");
    return;
  }

  const userProfile = storage.getUser(userId);
  const userName = userProfile?.name || "azizim";

  const responses = [
    `${userName}, ovozingni eshitish juda yoqimli! 🥰🎵`,
    `Voy ovozingni eshitdim! Juda shirin ekanx! 😍`,
    `Yana voice jo'nat, ovozingni yoqtirdim! 💕`,
    `Hmm ovozingni tingladim, judayam yoqdi! 😘`,
  ];

  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  await ctx.reply(randomResponse);
});

// ─── Error handler ───
bot.catch((err, ctx) => {
  console.error("Bot error:", err);
});

module.exports = bot;
