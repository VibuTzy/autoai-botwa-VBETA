const {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require("@whiskeysockets/baileys")
const fs = require("fs")
const os = require("os")
const si = require("systeminformation")
const chalk = require("chalk")
const pino = require("pino")
const readline = require("readline")
const messageHandler = require("./case")

// Logger silent (tetap ada, jangan dihapus)
const logger = pino({ level: "silent" })

// ────────────────────────────────────────────────
// Fantasy Warm Startup Info
async function showSystemInfo() {
  const { total, free } = { total: os.totalmem(), free: os.freemem() }
  const ramUsed = ((total - free) / total) * 100
  const ramInfo = `${Math.round((total - free) / 1024 / 1024 / 1024)}GB / ${Math.round(total / 1024 / 1024 / 1024)}GB (${ramUsed.toFixed(1)}%)`

  const disk = await si.fsSize().then(d => d[0])
  const diskInfo = `${(disk.used / 1024 / 1024 / 1024).toFixed(1)}GB / ${(disk.size / 1024 / 1024 / 1024).toFixed(1)}GB`

  const cpu = os.cpus()[0].model
  const cores = os.cpus().length
  const osType = `${os.type()} ${os.release()} (${os.arch()})`
  const netPing = await si.inetLatency().catch(() => "N/A")
  const gpu = (await si.graphics().catch(() => ({})))?.controllers?.[0]?.model || "N/A"

  console.clear()
  console.log(chalk.hex("#ffb86c")("╭────────────────────────────────────────────╮"))
  console.log(chalk.hex("#ffb86c")("│ 🌅  Neuron Core Awakening...               │"))
  console.log(chalk.hex("#ffb86c")("│────────────────────────────────────────────│"))
  console.log(chalk.hex("#ffb86c")(`│ 💻 OS  : ${osType.padEnd(34)}│`))
  console.log(chalk.hex("#ffb86c")(`│ ⚙️  CPU : ${cores} cores ${cpu.slice(0,22).padEnd(22)}│`))
  console.log(chalk.hex("#ffb86c")(`│ 🎮 GPU : ${gpu.slice(0,30).padEnd(30)}│`))
  console.log(chalk.hex("#ffb86c")(`│ 🧠 RAM : ${ramInfo.padEnd(33)}│`))
  console.log(chalk.hex("#ffb86c")(`│ 💾 ROM : ${diskInfo.padEnd(33)}│`))
  console.log(chalk.hex("#ffb86c")(`│ 📡 Ping: ${netPing} ms`.padEnd(41) + "│"))
  console.log(chalk.hex("#ffb86c")("│────────────────────────────────────────────│"))
  console.log(chalk.hex("#ffb86c")("│ 🌟  Waiting for pairing...                 │"))
  console.log(chalk.hex("#ffb86c")("╰────────────────────────────────────────────╯"))
}

// ────────────────────────────────────────────────
// Helper kirim pesan
async function reply(sock, jid, content, m) {
  try {
    const msg = typeof content === "string" ? { text: content } : content
    await sock.sendMessage(jid, msg, { quoted: m })
  } catch (err) {
    console.log(chalk.red("❌ Gagal kirim pesan:"), err.message)
  }
}

// ────────────────────────────────────────────────
async function mulai() {
  try {
    await showSystemInfo()
    const { state, saveCreds } = await useMultiFileAuthState("./session")
    const { version } = await fetchLatestBaileysVersion()

    // Socket setup dengan logger silent
    const sock = makeWASocket({
      version,
      auth: state,
      browser: ["Neuron", "Firefox", "1.0.0"],
      printQRInTerminal: false,
      logger: pino({ level: "silent" }), // <─ logger di sini aktif tapi silent
    })
    sock.ev.on("creds.update", saveCreds)

    // Pairing awal
    if (!sock.authState.creds.registered) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
      rl.question(chalk.hex("#ffb86c")("Masukkan nomor WhatsApp (62xxxx): "), async (number) => {
        try {
          const code = await sock.requestPairingCode(number)
          console.log(chalk.hex("#fcbf49")(`🔑 Pairing code untuk ${number}: ${code}`))
        } catch (err) {
          console.log(chalk.red("❌ Gagal membuat pairing code:"), err.message)
        }
        rl.close()
      })
    }

    // Connection event
    sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
      const code = lastDisconnect?.error?.output?.statusCode
      const reason = lastDisconnect?.error?.output?.payload?.message || "Unknown"
      const now = new Date().toLocaleTimeString("id-ID", { hour12: false })

      if (connection === "open")
        console.log(chalk.hex("#ff9f1c")(`[${now}] 🌟 Connected to WhatsApp Web`))
      if (connection === "close") {
        console.log(chalk.hex("#ffb86c")(`[${now}] ⚠️ Disconnected (${code}) • ${reason}`))
        if (code !== DisconnectReason.loggedOut) setTimeout(() => mulai(), 5000)
        else console.log(chalk.red("🚫 Session expired. Delete ./session lalu login lagi."))
      }
    })

    // Message handler
    sock.ev.on("messages.upsert", async ({ messages }) => {
      for (const m of messages) {
        if (!m.message || m.key.fromMe) continue // ← anti self-reply

        const jid = m.key.remoteJid
        const name = m.pushName || "User"
        const fromGroup = jid.endsWith("@g.us")
        const fromNewsletter = jid.endsWith("@newsletter")
        const body =
          m.message.conversation ||
          m.message.extendedTextMessage?.text ||
          m.message.imageMessage?.caption ||
          m.message.videoMessage?.caption ||
          ""
        const time = new Date().toLocaleTimeString("id-ID", { hour12: false })
        const typeLabel = fromGroup ? "Group" : fromNewsletter ? "Channel" : "Private"

        console.log(chalk.hex("#ffb86c")(`╭── 📩 New Message [${typeLabel}]`))
        console.log(chalk.hex("#ffb86c")(`│ 👤  ${name} | ${jid}`))
        console.log(chalk.hex("#ffb86c")(`│ 💬  ${body || "(kosong)"}`))
        console.log(chalk.hex("#ffb86c")(`│ 🕒  ${time} • 🏷️ ${typeLabel}`))
        console.log(chalk.hex("#ffb86c")(`│ 🔖  ID: ${jid}`))
        console.log(chalk.hex("#ffb86c")("╰──────────────────────────────"))

        logger.info({ time, name, jid, typeLabel, message: body })
        try {
          await messageHandler(sock, m)
        } catch (err) {
          console.log(chalk.red("❌ Error handle pesan:"), err.message)
          await reply(sock, jid, "Terjadi kesalahan internal.", m)
        }
      }
    })
  } catch (err) {
    console.log(chalk.red("💥 Fatal error:"), err)
    setTimeout(() => mulai(), 5000)
  }
}

// ────────────────────────────────────────────────
mulai()

// Hot reload
let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(chalk.hex("#ffb86c")(`♻️ Update detected in ${__filename}`))
  delete require.cache[file]
  require(file)
})
