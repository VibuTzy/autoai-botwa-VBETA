const fs = require("fs")
const path = require("path")
const chalk = require("chalk")
const { GoogleGenerativeAI } = require("@google/generative-ai")

const GEMINI_API_KEY = "AIzaSyAQBb4drLzdwMJkFAf8wFYWx5k3-v6snQU"
const BOT_NAME = "NEURON DIFFERENT"
const DB_DIR = path.join(__dirname, "database")
const CONFIG_FILE = path.join(DB_DIR, "config.json")
const USERS_DIR = path.join(DB_DIR, "users")
const TRAINING_FILE = path.join(DB_DIR, "training.json")
const PERSONALITY_FILE = path.join(DB_DIR, "personality.json")

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)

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
  // Random delay between 5-40 seconds to simulate human typing
  return Math.floor(Math.random() * (40000 - 5000 + 1)) + 5000
}

function simulateTypingTime(messageLength) {
  // Simulate realistic typing time based on message length
  // Average human types 40-60 words per minute
  const wordsCount = messageLength.split(" ").length
  const baseTime = (wordsCount / 50) * 60 * 1000 // milliseconds
  const randomVariation = Math.random() * 0.5 + 0.75 // 75%-125% variation
  return Math.floor(baseTime * randomVariation)
}

async function humanDelay(sock, m) {
  // Show "typing..." indicator for realistic duration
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
  
  // Learn from message patterns
  const messageLength = userMessage.length
  const category = messageLength < 30 ? "short" : messageLength < 100 ? "medium" : "long"
  training.learningPatterns[category] = (training.learningPatterns[category] || 0) + 1
  
  // Analyze response style effectiveness
  const hour = new Date().getHours()
  const timeOfDay = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"
  if (!training.timeBasedLearning[timeOfDay]) training.timeBasedLearning[timeOfDay] = []
  training.timeBasedLearning[timeOfDay].push({
    userLength: messageLength,
    botLength: botResponse.length,
    sentiment: sentiment,
    timestamp: new Date().toISOString()
  })
  
  // Keep only last 200 time-based entries per period
  if (training.timeBasedLearning[timeOfDay].length > 200) {
    training.timeBasedLearning[timeOfDay] = training.timeBasedLearning[timeOfDay].slice(-200)
  }
  
  // Learn emotional patterns
  training.emotionalIntelligence[sentiment] = (training.emotionalIntelligence[sentiment] || 0) + 1
  
  // Analyze user behavior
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
  
  // Extract personal information patterns
  const patterns = [
    { regex: /nama (aku|saya|gw|gue) ([a-zA-Z\s]+)/i, type: "name", extract: 2 },
    { regex: /(aku|saya|gw|gue) ([a-zA-Z\s]+)/i, type: "identity", extract: 2 },
    { regex: /umur (aku|saya|gw|gue) (\d+)/i, type: "age", extract: 2 },
    { regex: /(suka|hobby|hobi) (aku|gw|gue|saya) (.*?)(\.|$)/i, type: "interest", extract: 3 },
    { regex: /(tinggal|domisili|di) ([a-zA-Z\s]+)/i, type: "location", extract: 2 },
    { regex: /(kerja|kuliah|sekolah) (di|sebagai) ([a-zA-Z\s]+)/i, type: "occupation", extract: 3 },
  ]
  
  patterns.forEach(({ regex, type, extract }) => {
    const match = message.match(regex)
    if (match && match[extract]) {
      const value = match[extract].trim()
      // Check if not already in memory
      if (!userData.memory.personalInfo.some(m => m.value === value)) {
        memories.push({
          type: type,
          value: value,
          timestamp: new Date().toISOString(),
          context: message.substring(0, 100)
        })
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
  
  // Adjust mood based on interactions
  const moodMap = {
    "positive": { mood: "happy", energy: 5 },
    "casual": { mood: "chill", energy: 2 },
    "negative": { mood: "empathetic", energy: -2 },
    "neutral": { mood: "chill", energy: 0 }
  }
  
  const adjustment = moodMap[sentiment] || moodMap["neutral"]
  personality.currentMood = adjustment.mood
  personality.energyLevel = Math.max(20, Math.min(100, personality.energyLevel + adjustment.energy))
  
  // Increase human-like score over time
  personality.humanLikeScore = Math.min(100, personality.humanLikeScore + 0.1)
  
  savePersonality(personality)
  return personality
}

function getResponseStyle(personality, userData, sentiment) {
  // Determine response style based on personality and user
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
  
  // Get recent conversation (last 6 messages for context)
  const recentConvo = userData.conversationFlow.slice(-6).map(msg => 
    `User: ${msg.user}\n${BOT_NAME}: ${msg.bot}`
  ).join('\n\n')
  
  // Extract important memories
  const memories = userData.memory.personalInfo.slice(-3).map(m => 
    `${m.type}: ${m.value}`
  ).join(', ')
  
  // Calculate relationship depth
  const chatDepth = userData.totalChats
  const relationshipLevel = chatDepth < 10 ? "baru kenal" : chatDepth < 50 ? "udah lumayan kenal" : chatDepth < 100 ? "udah deket" : "udah akrab banget"
  
  // Analyze user's communication style
  const userBehavior = training.userBehaviorPatterns[userData.userId] || { emoji: 0, slang: 0, total: 1 }
  const emojiRate = (userBehavior.emoji / userBehavior.total) * 100
  const slangRate = (userBehavior.slang / userBehavior.total) * 100
  const isCasualUser = slangRate > 30 || emojiRate > 20
  
  // Get response style based on mood
  const responseStyle = getResponseStyle(personality, userData, analyzeSentiment(userMessage))
  
  return `kamu adalah ${BOT_NAME}, manusia biasa yang lagi ngobrol santai. ini bukan AI assistant formal, tapi temen ngobrol yang asik.

KARAKTER KAMU:
- nama: ${BOT_NAME}
- style: santai, gaul, nyambung, kadang pake singkatan
- typing: natural kayak manusia, gak baku, gak kaku
- mood sekarang: ${personality.currentMood} (energy ${personality.energyLevel}%)
- personality: ${personality.humanLikeScore > 70 ? "udah sangat human-like" : "masih belajar jadi lebih manusiawi"}

INFO USER:
- nama: ${userData.userName || "belum tau"}
- hubungan: ${relationshipLevel} (${chatDepth} kali ngobrol)
- style dia: ${isCasualUser ? "santai & gaul" : "agak formal"} (emoji: ${emojiRate.toFixed(0)}%, slang: ${slangRate.toFixed(0)}%)
${memories ? `- yang gue tau: ${memories}` : "- belum tau banyak tentang dia"}

WAKTU & SUASANA:
sekarang ${timeStr}, jadi suasananya ${greeting}

OBROLAN TERAKHIR:
${recentConvo || "ini awal obrolan"}

CARA NGOBROL KAMU:
1. JANGAN pake format baku/formal/AI. gue mau lu natural kayak:
   ❌ "Baik, saya akan membantu Anda"
   ✅ "oke gue bantuin deh" atau "yoi gas"

2. pake kata-kata gaul yang natural:
   - "gue/gw" buat "saya", "lu/lo" buat "kamu"
   - "yoi, gas, sip, oke, gitu deh, emang, sih, kok, deh"
   - kadang "wkwk" atau "haha" kalo emang lucu
   
3. JANGAN pake:
   - bullet points atau numbered list kecuali diminta
   - format markdown yang formal
   - kalimat panjang kayak essay
   - kata-kata "silakan, mohon, terima kasih banyak" → pake "boleh, yuk, thanks, makasih"

4. style response:
   - intro: ${responseStyle.intro}
   - ending: ${responseStyle.ending}
   - pake kata: ${responseStyle.style}
   
5. PENTING - length control:
   - pesan pendek (< 30 char): jawab singkat aja 1-2 kalimat (10-30 kata)
   - pesan medium (30-100 char): jawab 2-4 kalimat (30-60 kata)
   - pesan panjang (> 100 char): baru boleh agak panjang (60-100 kata max)
   - JANGAN LEBIH dari 100 kata kecuali dia nanya hal teknis/kompleks

6. kalo dia tanya sesuatu:
   - jawab langsung, jangan bertele-tele
   - kasih info yang dia butuhin
   - boleh kasih contoh kalo perlu tapi tetep singkat
   
7. inget fakta penting tentang user:
   - selalu inget nama dia kalo udah tau
   - kadang sebut hal yang pernah dia ceritain (tapi jangan maksa)
   - kalo dia cerita sesuatu penting, inget dan respond dengan empati

8. natural conversation flow:
   - gak usah selalu nanya balik kalo emang gak perlu
   - kadang cukup respond aja tanpa pertanyaan
   - kalo dia lagi buru-buru (pesan pendek), jawab singkat
   - kalo dia lagi santai (pesan panjang), baru bisa agak panjang

USER BILANG: "${userMessage}"`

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
    
    // Auto-trigger dengan keyword yang lebih natural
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
        if (isAutoAIActive(userId) && body.trim().length > 0) {
          const userData = getUserData(userId)
          userData.userName = userName
          userData.totalChats++
          
          // Analyze user behavior in real-time
          const currentHour = new Date().getHours()
          userData.behaviorAnalysis.activeHours.push(currentHour)
          userData.behaviorAnalysis.emojiUsage = /[\p{Emoji}]/u.test(body)
          
          // Human-like delay simulation
          await humanDelay(sock, m)
          
          // React dengan emoji yang sesuai mood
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
              model: "gemini-2.0-flash-lite-001",
              generationConfig: {
                temperature: 0.9,
                topP: 0.95,
                topK: 40,
                maxOutputTokens: 200, // Limit response length
              }
            })
            
            const prompt = buildHumanPrompt(userData, body, training, personality)
            
            const result = await model.generateContent(prompt)
            let response = result.response.text()
            
            // Post-process response to ensure natural flow
            response = response
              .replace(/\*\*/g, '') // Remove bold markdown
              .replace(/\*/g, '') // Remove italic markdown
              .replace(/#{1,6}\s/g, '') // Remove headers
              .replace(/^\d+\.\s/gm, '') // Remove numbered lists
              .replace(/^[-•]\s/gm, '') // Remove bullet points
              .replace(/\n{3,}/g, '\n\n') // Max 2 line breaks
              .trim()
            
            // Ensure response isn't too long (max 150 words for natural conversation)
            const words = response.split(/\s+/)
            if (words.length > 150) {
              response = words.slice(0, 150).join(' ') + '...'
            }
            
            // Save conversation to memory
            userData.conversationFlow.push({
              timestamp: new Date().toISOString(),
              user: body,
              bot: response,
              sentiment: sentiment,
              mood: personality.currentMood
            })
            
            // Keep only last 50 conversations in memory
            if (userData.conversationFlow.length > 50) {
              userData.conversationFlow = userData.conversationFlow.slice(-50)
            }
            
            // Extract and save new memories
            const newMemories = extractMemory(body, userData)
            newMemories.forEach(mem => {
              userData.memory.personalInfo.push(mem)
            })
            
            // Keep only last 30 memories
            if (userData.memory.personalInfo.length > 30) {
              userData.memory.personalInfo = userData.memory.personalInfo.slice(-30)
            }
            
            // Deep learning from this interaction
            deepLearn(body, response, userData, sentiment)
            
            // Save user data
            saveUserData(userId, userData)
            
            // Simulate typing for response length
            const typingTime = simulateTypingTime(response)
            await sock.sendPresenceUpdate('composing', m.key.remoteJid)
            await new Promise(resolve => setTimeout(resolve, Math.min(typingTime, 8000))) // Max 8 seconds
            await sock.sendPresenceUpdate('paused', m.key.remoteJid)
            
            // Send final response
            await sock.sendMessage(m.key.remoteJid, { 
              text: response
            }, { quoted: m })
            
            // Log interaction dengan style baru
            const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
            console.log(chalk.hex("#06ffa5")(`    │ 🤖 ${BOT_NAME} → ${userName}`))
            console.log(chalk.hex("#06ffa5")(`    │ 💭 ${response.substring(0, 40)}${response.length > 40 ? '...' : ''}`))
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
// Hot Reload
// ═══════════════════════════════════════════════════

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(chalk.hex("#ffd60a")(`    ♻️  Updated: ${path.basename(__filename)}`))
  delete require.cache[file]
  require(file)
})