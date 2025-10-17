const fs = require("fs")
const path = require("path")
const chalk = require("chalk")
const { GoogleGenerativeAI } = require("@google/generative-ai")

const GEMINI_API_KEY = "AIzaSyAQBb4drLzdwMJkFAf8wFYWx5k3-v6snQU"
const BOT_NAME = "NEURON DIFFERENT"
const OWNER_NUMBER = "996225376115@s.whatsapp.net"
const DB_DIR = path.join(__dirname, "database")
const CONFIG_FILE = path.join(DB_DIR, "config.json")
const USERS_DIR = path.join(DB_DIR, "users")
const TRAINING_FILE = path.join(DB_DIR, "training.json")
const PERSONALITY_FILE = path.join(DB_DIR, "personality.json")
const PROGRESS_FILE = path.join(DB_DIR, "progress.json")

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)

let dashboardInterval = null

// ═══════════════════════════════════════════════════
// Database & Memory Management
// ═══════════════════════════════════════════════════

function ensureDatabase() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true })
  if (!fs.existsSync(USERS_DIR)) fs.mkdirSync(USERS_DIR, { recursive: true })
  
  if (!fs.existsSync(CONFIG_FILE)) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({ activeUsers: {} }, null, 2))
  }
  
  if (!fs.existsSync(TRAINING_FILE)) {
    fs.writeFileSync(TRAINING_FILE, JSON.stringify({
      totalInteractions: 0,
      learningPatterns: {},
      responseStyles: {},
      emotionalIntelligence: {},
      conversationalContext: {},
      userBehaviorPatterns: {},
      timeBasedLearning: {},
      lastTrainingUpdate: new Date().toISOString()
    }, null, 2))
  }
  
  if (!fs.existsSync(PERSONALITY_FILE)) {
    fs.writeFileSync(PERSONALITY_FILE, JSON.stringify({
      currentMood: "chill",
      energyLevel: 75,
      responsePatterns: [],
      learningProgress: 0,
      humanLikeScore: 50,
      lastMoodUpdate: new Date().toISOString()
    }, null, 2))
  }
}

function getConfig() {
  ensureDatabase()
  return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"))
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2))
}

function isAutoAIActive(userId) {
  const config = getConfig()
  return config.activeUsers[userId] === true
}

function toggleAutoAI(userId, status) {
  const config = getConfig()
  config.activeUsers[userId] = status
  saveConfig(config)
}

function getUserFile(userId) {
  return path.join(USERS_DIR, `${userId.replace(/[@.:]/g, "_")}.json`)
}

function getUserData(userId) {
  const userFile = getUserFile(userId)
  if (!fs.existsSync(userFile)) {
    const initialData = {
      userId: userId,
      userName: "",
      nicknames: [],
      firstMet: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      totalChats: 0,
      conversationFlow: [],
      personality: {
        detectedMood: "neutral",
        preferredStyle: "casual",
        topicInterests: [],
        communicationPattern: "balanced"
      },
      memory: {
        personalInfo: [],
        sharedMoments: [],
        preferences: [],
        relationships: [],
        importantDates: []
      },
      behaviorAnalysis: {
        typingSpeed: "medium",
        messageLength: "medium",
        emojiUsage: false,
        responseTime: [],
        activeHours: []
      }
    }
    fs.writeFileSync(userFile, JSON.stringify(initialData, null, 2))
    return initialData
  }
  return JSON.parse(fs.readFileSync(userFile, "utf8"))
}

function saveUserData(userId, data) {
  const userFile = getUserFile(userId)
  data.lastSeen = new Date().toISOString()
  fs.writeFileSync(userFile, JSON.stringify(data, null, 2))
}

function getTrainingData() {
  ensureDatabase()
  return JSON.parse(fs.readFileSync(TRAINING_FILE, "utf8"))
}

function saveTrainingData(data) {
  data.lastTrainingUpdate = new Date().toISOString()
  fs.writeFileSync(TRAINING_FILE, JSON.stringify(data, null, 2))
}

function getPersonality() {
  ensureDatabase()
  return JSON.parse(fs.readFileSync(PERSONALITY_FILE, "utf8"))
}

function savePersonality(data) {
  data.lastMoodUpdate = new Date().toISOString()
  fs.writeFileSync(PERSONALITY_FILE, JSON.stringify(data, null, 2))
}

// ═══════════════════════════════════════════════════
// Human-like Behavior Simulation
// ═══════════════════════════════════════════════════

function getRandomDelay() {
  return Math.floor(Math.random() * (40000 - 5000 + 1)) + 5000
}

function simulateTypingTime(messageLength) {
  const wordsCount = messageLength.split(" ").length
  const baseTime = (wordsCount / 50) * 60 * 1000
  const randomVariation = Math.random() * 0.5 + 0.75
  return Math.floor(baseTime * randomVariation)
}

async function humanDelay(sock, m) {
  const delay = getRandomDelay()
  await sock.sendPresenceUpdate('composing', m.key.remoteJid)
  await new Promise(resolve => setTimeout(resolve, delay))
  await sock.sendPresenceUpdate('paused', m.key.remoteJid)
}

// ═══════════════════════════════════════════════════
// Advanced Learning & Memory System
// ═══════════════════════════════════════════════════

function deepLearn(userMessage, botResponse, userData, sentiment) {
  const training = getTrainingData()
  training.totalInteractions++
  
  const messageLength = userMessage.length
  const category = messageLength < 30 ? "short" : messageLength < 100 ? "medium" : "long"
  training.learningPatterns[category] = (training.learningPatterns[category] || 0) + 1
  
  const hour = new Date().getHours()
  const timeOfDay = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"
  if (!training.timeBasedLearning[timeOfDay]) training.timeBasedLearning[timeOfDay] = []
  training.timeBasedLearning[timeOfDay].push({
    userLength: messageLength,
    botLength: botResponse.length,
    sentiment: sentiment,
    timestamp: new Date().toISOString()
  })
  
  if (training.timeBasedLearning[timeOfDay].length > 200) {
    training.timeBasedLearning[timeOfDay] = training.timeBasedLearning[timeOfDay].slice(-200)
  }
  
  training.emotionalIntelligence[sentiment] = (training.emotionalIntelligence[sentiment] || 0) + 1
  
  const hasEmoji = /[\p{Emoji}]/u.test(userMessage)
  const hasSlang = /(wkwk|haha|lol|yoi|sip|oke|gas)/i.test(userMessage)
  if (!training.userBehaviorPatterns[userData.userId]) {
    training.userBehaviorPatterns[userData.userId] = { emoji: 0, slang: 0, total: 0 }
  }
  training.userBehaviorPatterns[userData.userId].total++
  if (hasEmoji) training.userBehaviorPatterns[userData.userId].emoji++
  if (hasSlang) training.userBehaviorPatterns[userData.userId].slang++
  
  saveTrainingData(training)
}

function extractMemory(message, userData) {
  const memories = []
  
  const patterns = [
    { regex: /nama (aku|saya|gw|gue) (adalah |itu )?([a-zA-Z\s]+)/i, type: "name", extract: 3 },
    { regex: /umur (aku|saya|gw|gue) (\d+)/i, type: "age", extract: 2 },
    { regex: /(aku|saya|gw|gue) (\d+) tahun/i, type: "age", extract: 2 },
    { regex: /(suka|hobby|hobi) (aku|gw|gue|saya) (.*?)(\.|$)/i, type: "interest", extract: 3 },
    { regex: /(aku|gw|gue) suka (.*?)(\.|$)/i, type: "interest", extract: 2 },
    { regex: /(tinggal|domisili) (di |aku di |gw di )?([a-zA-Z\s]+)/i, type: "location", extract: 3 },
    { regex: /(kerja|kuliah|sekolah) (di|sebagai|jadi) ([a-zA-Z\s]+)/i, type: "occupation", extract: 3 },
    { regex: /(pacar|cewek|cowok|gebetan) (aku|gw|gue) (nama|namanya)? ?([a-zA-Z\s]+)/i, type: "relationship", extract: 4 },
  ]
  
  patterns.forEach(({ regex, type, extract }) => {
    const match = message.match(regex)
    if (match && match[extract]) {
      const value = match[extract].trim()
      if (value.length > 2 && value.length < 50) {
        if (!userData.memory.personalInfo.some(m => m.value === value)) {
          memories.push({
            type: type,
            value: value,
            timestamp: new Date().toISOString(),
            context: message.substring(0, 100)
          })
        }
      }
    }
  })
  
  return memories
}

function analyzeSentiment(message) {
  const positive = ["senang", "bahagia", "bagus", "terima kasih", "makasih", "suka", "cinta", "mantap", "keren", "sip", "oke", "thanks", "good", "nice", "love", "happy"]
  const negative = ["sedih", "marah", "benci", "buruk", "jelek", "kecewa", "kesel", "bete", "sad", "angry", "hate", "bad"]
  const casual = ["wkwk", "haha", "lol", "yoi", "gas", "santai", "chill", "santuy"]
  
  const lowerMessage = message.toLowerCase()
  const hasPositive = positive.some(word => lowerMessage.includes(word))
  const hasNegative = negative.some(word => lowerMessage.includes(word))
  const hasCasual = casual.some(word => lowerMessage.includes(word))
  
  if (hasCasual) return "casual"
  if (hasPositive && !hasNegative) return "positive"
  if (hasNegative && !hasPositive) return "negative"
  return "neutral"
}

// ═══════════════════════════════════════════════════
// Human-like Personality System
// ═══════════════════════════════════════════════════

function updatePersonality(sentiment, messageCount) {
  const personality = getPersonality()
  
  const moodMap = {
    "positive": { mood: "happy", energy: 5 },
    "casual": { mood: "chill", energy: 2 },
    "negative": { mood: "empathetic", energy: -2 },
    "neutral": { mood: "chill", energy: 0 }
  }
  
  const adjustment = moodMap[sentiment] || moodMap["neutral"]
  personality.currentMood = adjustment.mood
  personality.energyLevel = Math.max(20, Math.min(100, personality.energyLevel + adjustment.energy))
  
  personality.humanLikeScore = Math.min(100, personality.humanLikeScore + 0.1)
  
  savePersonality(personality)
  return personality
}

function getResponseStyle(personality, userData, sentiment) {
  const styles = {
    happy: ["yahh", "yup", "iyaa", "betul", "bener banget", "setuju sih", "gas aja", "oke sip"],
    chill: ["oh gitu", "i see", "oke", "yoi", "santai aja", "gpp", "biasa aja"],
    empathetic: ["yaampun", "gue paham kok", "sabar ya", "tenang aja", "gue ngerti", "iya sih emang"]
  }
  
  const intros = {
    happy: ["wah ", "ohhh ", "btw ", "eh iya ", ""],
    chill: ["", "hmm ", "oh ", "ya ", "gitu "],
    empathetic: ["hmm ", "gue rasa ", "menurutku ", "ya ", ""]
  }
  
  const endings = {
    happy: [" sih", " kok", " loh", " ya", ""],
    chill: [" deh", " aja", "", " kali", " sih"],
    empathetic: [" ya", " kok", "", " deh", " sih"]
  }
  
  const mood = personality.currentMood
  const styleArr = styles[mood] || styles["chill"]
  const introArr = intros[mood] || intros["chill"]
  const endingArr = endings[mood] || endings["chill"]
  
  return {
    style: styleArr[Math.floor(Math.random() * styleArr.length)],
    intro: introArr[Math.floor(Math.random() * introArr.length)],
    ending: endingArr[Math.floor(Math.random() * endingArr.length)]
  }
}

// ═══════════════════════════════════════════════════
// Dashboard Progress System
// ═══════════════════════════════════════════════════

function getProgressData() {
  const training = getTrainingData()
  const personality = getPersonality()
  const config = getConfig()
  
  const activeUsersCount = Object.keys(config.activeUsers).filter(k => config.activeUsers[k]).length
  const totalUsers = fs.readdirSync(USERS_DIR).length
  
  return {
    timestamp: new Date().toISOString(),
    totalInteractions: training.totalInteractions,
    activeUsers: activeUsersCount,
    totalUsers: totalUsers,
    humanLikeScore: personality.humanLikeScore,
    mood: personality.currentMood,
    energyLevel: personality.energyLevel,
    learningPatterns: training.learningPatterns,
    emotionalIntelligence: training.emotionalIntelligence
  }
}

function saveProgress(data) {
  let progressHistory = []
  if (fs.existsSync(PROGRESS_FILE)) {
    progressHistory = JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"))
  }
  progressHistory.push(data)
  if (progressHistory.length > 100) {
    progressHistory = progressHistory.slice(-100)
  }
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progressHistory, null, 2))
}

async function sendDashboardToOwner(sock) {
  try {
    const progress = getProgressData()
    saveProgress(progress)
    
    const now = new Date()
    const timeStr = now.toLocaleString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta'
    })
    
    const dashboard = `╭─── 🧠 NEURON PROGRESS REPORT ───╮
│
│ 📅 ${timeStr}
│
│ 📊 STATISTIK:
│ • Total Interaksi: ${progress.totalInteractions}
│ • User Aktif: ${progress.activeUsers}/${progress.totalUsers}
│ • Human-like Score: ${progress.humanLikeScore.toFixed(1)}%
│
│ 🎭 STATUS:
│ • Mood: ${progress.mood}
│ • Energy: ${progress.energyLevel}%
│
│ 📈 LEARNING:
│ • Short: ${progress.learningPatterns.short || 0}
│ • Medium: ${progress.learningPatterns.medium || 0}
│ • Long: ${progress.learningPatterns.long || 0}
│
│ 😊 SENTIMENT:
│ • Positive: ${progress.emotionalIntelligence.positive || 0}
│ • Casual: ${progress.emotionalIntelligence.casual || 0}
│ • Neutral: ${progress.emotionalIntelligence.neutral || 0}
│ • Negative: ${progress.emotionalIntelligence.negative || 0}
│
╰────────────────────────────────╯`

    await sock.sendMessage(OWNER_NUMBER, { text: dashboard })
    console.log(chalk.hex("#06ffa5")(`📊 Dashboard sent to owner at ${timeStr}`))
  } catch (err) {
    console.error(chalk.hex("#ff006e")("❌ Dashboard error:"), err.message)
  }
}

function startDashboardScheduler(sock) {
  if (dashboardInterval) clearInterval(dashboardInterval)
  
  dashboardInterval = setInterval(() => {
    sendDashboardToOwner(sock)
  }, 3600000)
  
  console.log(chalk.hex("#06ffa5")("📊 Dashboard scheduler started (every 1 hour)"))
}

// ═══════════════════════════════════════════════════
// Image Analysis
// ═══════════════════════════════════════════════════

async function analyzeImage(imageBuffer, caption, userData) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash-001"
    })
    
    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: 'image/jpeg'
      }
    }
    
    const prompt = caption 
      ? `lu lagi chat sama temen. dia kirim gambar dengan caption: "${caption}". deskripsi gambar ini dengan santai dan natural (max 40 kata). pake bahasa gaul: gue/gw, lu/lo, sip, oke, dll. JANGAN formal!`
      : `lu lagi chat sama temen. dia kirim gambar tanpa caption. deskripsi gambar ini dengan santai (max 30 kata). pake bahasa gaul: gue/gw, sip, oke. JANGAN formal!`
    
    const result = await model.generateContent([prompt, imagePart])
    const response = result.response.text()
    
    return response.trim()
  } catch (err) {
    console.error(chalk.hex("#ff006e")("❌ Image analysis error:"), err.message)
    return null
  }
}

// ═══════════════════════════════════════════════════
// Advanced Prompt Engineering
// ═══════════════════════════════════════════════════

function buildHumanPrompt(userData, userMessage, training, personality) {
  const now = new Date()
  const timeStr = now.toLocaleString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  })
  
  const hour = now.getHours()
  const greeting = hour < 11 ? "pagi" : hour < 15 ? "siang" : hour < 18 ? "sore" : "malem"
  
  const recentConvo = userData.conversationFlow.slice(-6).map(msg => 
    `User: ${msg.user}\n${BOT_NAME}: ${msg.bot}`
  ).join('\n\n')
  
  const memories = userData.memory.personalInfo.slice(-3).map(m => 
    `${m.type}: ${m.value}`
  ).join(', ')
  
  const chatDepth = userData.totalChats
  const relationshipLevel = chatDepth < 10 ? "baru kenal" : chatDepth < 50 ? "udah lumayan kenal" : chatDepth < 100 ? "udah deket" : "udah akrab banget"
  
  const userBehavior = training.userBehaviorPatterns[userData.userId] || { emoji: 0, slang: 0, total: 1 }
  const emojiRate = (userBehavior.emoji / userBehavior.total) * 100
  const slangRate = (userBehavior.slang / userBehavior.total) * 100
  const isCasualUser = slangRate > 30 || emojiRate > 20
  
  const responseStyle = getResponseStyle(personality, userData, analyzeSentiment(userMessage))
  
  return `lu adalah temen chatting yang asik, bukan AI formal. ngobrol santai aja kayak manusia biasa.

KONTEKS:
- udah ngobrol ${chatDepth}x (${relationshipLevel})
- waktu: ${greeting}
- mood lo: ${personality.currentMood}
${memories ? `- lo tau: ${memories}` : ""}

OBROLAN SEBELUMNYA:
${recentConvo || "(baru mulai chat)"}

ATURAN PENTING:
1. JANGAN PERNAH sebut nama user di SETIAP response! cukup kadang-kadang aja kalo emang perlu (1 dari 5 chat)
2. ngobrol kayak manusia beneran:
   - pake "gue/gw" bukan "saya"  
   - pake "lu/lo" bukan "kamu"
   - santai: "yoi, gas, sip, oke, deh, sih, kok, emang, gitu"
   
3. JANGAN formal/baku:
   ❌ "Baik, saya akan membantu Anda"
   ✅ "oke gas" / "sip bantuin" / "yoi"
   
4. panjang response:
   - chat pendek: jawab 5-15 kata aja
   - chat medium: 15-40 kata
   - chat panjang: max 60 kata
   - JANGAN lebih dari 60 kata!

5. kadang bisa kirim MULTI BUBBLE (pisah pake |||):
   - bubble 1: response utama (pendek)
   - bubble 2: follow up / nanya balik (opsional)
   contoh: "wkwk lucu juga|||btw kemaren gimana?"
   
6. NATURAL flow:
   - gak usah selalu tanya balik
   - kadang cuma respond aja
   - bereaksi natural sesuai topik

sekarang dia bilang: "${userMessage}"

jawab natural, JANGAN sebut nama terus, max 60 kata total!`

}

// ═══════════════════════════════════════════════════
// Message Handler
// ═══════════════════════════════════════════════════

module.exports = async (sock, m, store) => {
  try {
    let body = m.message?.conversation || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || m.message?.extendedTextMessage?.text || m.msg?.text || m.body || ""

    const prefix = ""
    const isCmd = body.startsWith(prefix)
    const cmd = isCmd ? body.replace(prefix, "").trim().split(/ +/).shift().toLowerCase() : ""
    const args = body.trim().split(/ +/).slice(1)
    const text = args.join(" ")
    
    const userId = m.key.remoteJid
    const userName = m.pushName || "User"
    
    if (/(\bmariio\b|\bmar\b|\bmario\b)/i.test(body)) {
      ensureDatabase()
      const userData = getUserData(userId)
      toggleAutoAI(userId, true)
      userData.userName = userName
      saveUserData(userId, userData)
      
      const personality = getPersonality()
      const greetings = [
        `yoi, gue aktif sekarang! 🌟`,
        `oke, gue on nih. gas aja!`,
        `siap, gue dengerin dari sekarang`,
        `alright, mode aktif. apaan nih?`
      ]
      
      await sock.sendMessage(m.key.remoteJid, {
        text: greetings[Math.floor(Math.random() * greetings.length)]
      }, { quoted: m })
      return
    }

    switch (cmd) {
      case "autoai": {
        ensureDatabase()
        
        if (!text || (text.toLowerCase() !== "on" && text.toLowerCase() !== "off")) {
          const status = isAutoAIActive(userId) ? "aktif" : "mati"
          const statusEmoji = isAutoAIActive(userId) ? "🟢" : "⚫"
          await sock.sendMessage(m.key.remoteJid, { 
            text: `${statusEmoji} AutoAI: ${status}\n\npake:\n• autoai on → nyalain\n• autoai off → matiin\n\nkalo on, semua chat lu bakal gue bales otomatis.` 
          }, { quoted: m })
          break
        }

        const shouldActivate = text.toLowerCase() === "on"
        toggleAutoAI(userId, shouldActivate)
        
        if (shouldActivate) {
          const userData = getUserData(userId)
          userData.userName = userName
          saveUserData(userId, userData)
          
          const personality = updatePersonality("positive", userData.totalChats)
          
          const activationMsgs = [
            `yoi ${userName}, gue aktif sekarang!\n\ngue bakal:\n• inget semua obrolan kita\n• belajar dari cara lu ngomong\n• makin lama makin nyambung\n\nlangsung aja chat santai kayak biasa`,
            `oke ${userName}, mode on!\n\nskill gue:\n- memory: unlimited\n- learning: real-time\n- vibe: santai abis\n\ngas ngobrol aja natural`,
            `siap ${userName}! gue ready.\n\nfitur:\n→ inget semua\n→ belajar terus\n→ makin manusiawi\n\nyuk chat aja bebas`
          ]
          
          await sock.sendMessage(m.key.remoteJid, { 
            text: activationMsgs[Math.floor(Math.random() * activationMsgs.length)]
          }, { quoted: m })
        } else {
          const deactivationMsgs = [
            `oke, gue off dulu. kalo butuh tinggal panggil aja`,
            `alright, mode nonaktif. chat gue lagi kalo perlu`,
            `sip, gue istirahat dulu. autoai on kalo mau ngobrol lagi`
          ]
          
          await sock.sendMessage(m.key.remoteJid, { 
            text: deactivationMsgs[Math.floor(Math.random() * deactivationMsgs.length)]
          }, { quoted: m })
        }
        break
      }

      default: {
        if (isAutoAIActive(userId)) {
          const userData = getUserData(userId)
          userData.userName = userName
          userData.totalChats++
          
          const currentHour = new Date().getHours()
          userData.behaviorAnalysis.activeHours.push(currentHour)
          userData.behaviorAnalysis.emojiUsage = /[\p{Emoji}]/u.test(body)
          
          const hasImage = m.message?.imageMessage
          const hasVideo = m.message?.videoMessage
          
          if (hasImage || hasVideo) {
            try {
              await humanDelay(sock, m)
              
              const quoted = m.message.imageMessage || m.message.videoMessage
              const mediaBuffer = await sock.downloadMediaMessage(m)
              
              const imageDesc = await analyzeImage(mediaBuffer, body, userData)
              
              if (imageDesc) {
                const bubbles = imageDesc.includes('|||') ? imageDesc.split('|||').map(b => b.trim()) : [imageDesc]
                
                for (let i = 0; i < bubbles.length; i++) {
                  const bubble = bubbles[i]
                  if (!bubble) continue
                  
                  const typingTime = simulateTypingTime(bubble)
                  await sock.sendPresenceUpdate('composing', m.key.remoteJid)
                  await new Promise(resolve => setTimeout(resolve, Math.min(typingTime, 5000)))
                  await sock.sendPresenceUpdate('paused', m.key.remoteJid)
                  
                  await sock.sendMessage(m.key.remoteJid, { 
                    text: bubble
                  }, i === 0 ? { quoted: m } : {})
                  
                  if (i < bubbles.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000))
                  }
                }
                
                userData.conversationFlow.push({
                  timestamp: new Date().toISOString(),
                  user: body || "(image/video)",
                  bot: imageDesc,
                  sentiment: "neutral",
                  mood: getPersonality().currentMood
                })
                
                if (userData.conversationFlow.length > 50) {
                  userData.conversationFlow = userData.conversationFlow.slice(-50)
                }
                
                saveUserData(userId, userData)
              }
            } catch (imgErr) {
              console.error(chalk.hex("#ff006e")("❌ Image handling error:"), imgErr.message)
            }
            return
          }
          
          if (!body.trim().length) return
          
          await humanDelay(sock, m)
          
          const sentiment = analyzeSentiment(body)
          const reactions = {
            positive: ["❤️", "😊", "🔥", "✨", "👍"],
            casual: ["😄", "👌", "💯", "🎯"],
            negative: ["😔", "🤔", "💭"],
            neutral: ["👀", "💬", "✅"]
          }
          const reactionEmoji = reactions[sentiment][Math.floor(Math.random() * reactions[sentiment].length)]
          
          await sock.sendMessage(m.key.remoteJid, { 
            react: { text: reactionEmoji, key: m.key }
          })

          try {
            const training = getTrainingData()
            const personality = updatePersonality(sentiment, userData.totalChats)
            
            const model = genAI.getGenerativeModel({ 
              model: "gemini-2.0-flash-001",
              generationConfig: {
                temperature: 1.0,
                topP: 0.95,
                topK: 64,
                maxOutputTokens: 300,
              }
            })
            
            const prompt = buildHumanPrompt(userData, body, training, personality)
            
            const result = await model.generateContent(prompt)
            let response = result.response.text()
            
            response = response
              .replace(/\*\*/g, '')
              .replace(/\*/g, '')
              .replace(/#{1,6}\s/g, '')
              .replace(/^\d+\.\s/gm, '')
              .replace(/^[-•]\s/gm, '')
              .replace(/\n{3,}/g, '\n\n')
              .trim()
            
            const words = response.split(/\s+/)
            if (words.length > 150) {
              response = words.slice(0, 150).join(' ') + '...'
            }
            
            userData.conversationFlow.push({
              timestamp: new Date().toISOString(),
              user: body,
              bot: response,
              sentiment: sentiment,
              mood: personality.currentMood
            })
            
            if (userData.conversationFlow.length > 50) {
              userData.conversationFlow = userData.conversationFlow.slice(-50)
            }
            
            const newMemories = extractMemory(body, userData)
            newMemories.forEach(mem => {
              userData.memory.personalInfo.push(mem)
            })
            
            if (userData.memory.personalInfo.length > 30) {
              userData.memory.personalInfo = userData.memory.personalInfo.slice(-30)
            }
            
            deepLearn(body, response, userData, sentiment)
            
            saveUserData(userId, userData)
            
            const bubbles = response.includes('|||') ? response.split('|||').map(b => b.trim()) : [response]
            
            for (let i = 0; i < bubbles.length; i++) {
              const bubble = bubbles[i]
              if (!bubble) continue
              
              const typingTime = simulateTypingTime(bubble)
              await sock.sendPresenceUpdate('composing', m.key.remoteJid)
              await new Promise(resolve => setTimeout(resolve, Math.min(typingTime, 5000)))
              await sock.sendPresenceUpdate('paused', m.key.remoteJid)
              
              await sock.sendMessage(m.key.remoteJid, { 
                text: bubble
              }, i === 0 ? { quoted: m } : {})
              
              if (i < bubbles.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 1000))
              }
            }
            
            const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
            console.log(chalk.hex("#06ffa5")(`    │ 🤖 ${BOT_NAME} → ${userName}`))
            console.log(chalk.hex("#06ffa5")(`    │ 💭 ${bubbles[0].substring(0, 40)}${bubbles[0].length > 40 ? '...' : ''} ${bubbles.length > 1 ? `(+${bubbles.length - 1} bubble)` : ''}`))
            console.log(chalk.hex("#06ffa5")(`    │ 😊 Mood: ${personality.currentMood} | Sentiment: ${sentiment}`))
            console.log(chalk.hex("#06ffa5")(`    │ ⏰ ${now} | Chat #${userData.totalChats}`))
            
          } catch (aiError) {
            console.error(chalk.hex("#ff006e")("    ❌ AI Error:"), aiError.message)
            
            const errorMsgs = [
              `aduh, gue error nih. coba lagi deh`,
              `oops, ada masalah. bentar ya`,
              `wah, system gue lagi gangguan. coba lagi nanti`
            ]
            
            await sock.sendMessage(m.key.remoteJid, { 
              text: errorMsgs[Math.floor(Math.random() * errorMsgs.length)]
            }, { quoted: m })
          }
        }
        break
      }
    }
  } catch (err) {
    console.error(chalk.hex("#ff006e")("    💥 System Error:"), err.message)
  }
}

// ═══════════════════════════════════════════════════
// Error Handlers
// ═══════════════════════════════════════════════════

process.on("uncaughtException", err => {
  console.error(chalk.hex("#ff006e")("    ⚠️  Uncaught Exception:"), err.message)
})

process.on("unhandledRejection", err => {
  console.error(chalk.hex("#ff006e")("    ⚠️  Unhandled Rejection:"), err.message)
})

// ═══════════════════════════════════════════════════
// Export Dashboard Scheduler
// ═══════════════════════════════════════════════════

module.exports.startDashboard = startDashboardScheduler
module.exports.sendDashboard = sendDashboardToOwner

// ═══════════════════════════════════════════════════
// Hot Reload
// ═══════════════════════════════════════════════════

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(chalk.hex("#ffd60a")(`    ♻️  Updated: ${path.basename(__filename)}`))
  delete require.cache[file]
  require(file)
})
