# 💕 Virtual Girlfriend - AI Telegram Bot

O'zbek tilidagi AI virtual qiz do'st Telegram bot. Har bir foydalanuvchi uchun shaxsiy tajriba, xotira va haqiqiy his-tuyg'ular bilan.

## 🌟 Xususiyatlari

- 🧠 **AI bilan haqiqiy suhbat** - OpenRouter yoki Groq API orqali
- 💾 **Xotira** - Har bir foydalanuvchini eslab qoladi
- 👤 **Shaxsiy onboarding** - Ism, yosh, shahar, qiziqishlar so'raydi
- 🎭 **Hissiyotlar** - Qizg'anish, romantika, hazil, noz
- 📸 **Rasm** - O'zingiz qo'ygan avatar bilan
- 🔄 **Render uchun tayyor** - Self-ping bilan 24/7 ishlaydi

## 🚀 O'rnatish

### Environment Variables (Render'da sozlash):

| O'zgaruvchi | Tavsif | Majburiy |
|---|---|---|
| `BOT_TOKEN` | Telegram bot token (@BotFather dan) | ✅ |
| `AI_PROVIDER` | `openrouter` yoki `groq` | ❌ (default: openrouter) |
| `OPENROUTER_API_KEY` | OpenRouter API kaliti | ✅* |
| `GROQ_API_KEY` | Groq API kaliti | ✅* |
| `AI_MODEL` | AI model nomi | ❌ |
| `GF_NAME` | Qizning ismi | ❌ (default: Laylo) |
| `GF_AGE` | Qizning yoshi | ❌ (default: 20) |
| `GF_PERSONALITY` | Qizning xarakteri | ❌ |
| `GF_PHOTO_URL` | Qizning rasmi URL | ❌ |

\* OPENROUTER_API_KEY yoki GROQ_API_KEY dan bittasi kerak

### Render'ga Deploy:

1. GitHub'ga push qiling
2. Render.com → New Web Service
3. GitHub reponi import qiling
4. Environment variables'ni qo'shing
5. Build Command: `npm install`
6. Start Command: `npm start`

## 📱 Bot Buyruqlari

- `/start` - Suhbatni boshlash va tanishish
- `/photo` - Qizning rasmini ko'rish
- `/mood [kayfiyat]` - Kayfiyatni yangilash
- `/reset` - Qaytadan tanishish
- `/help` - Yordam

## 🤖 Qo'llab-quvvatlanadigan AI Modellari

### OpenRouter:
- `deepseek/deepseek-chat-v3-0324` (default, bepul)
- `google/gemini-2.0-flash-001` (bepul)
- `meta-llama/llama-3.3-70b-instruct:free` (bepul)

### Groq:
- `llama-3.3-70b-versatile` (tez, bepul)
- `mixtral-8x7b-32768` (bepul)
