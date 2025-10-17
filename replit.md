# WhatsApp Bot - Neuron Different

## Overview
Bot WhatsApp dengan AI Gemini yang memiliki kepribadian natural dan kemampuan belajar. Bot ini dapat mengingat percakapan, belajar dari interaksi user, dan memberikan respon yang semakin personal.

## Fitur Utama
- **AI Conversational**: Menggunakan Google Gemini AI untuk respon natural
- **Memory System**: Menyimpan data user, percakapan, dan preferensi
- **Learning System**: Belajar dari pola interaksi dan sentiment analysis
- **Human-like Behavior**: Simulasi typing delay, mood, dan personality
- **Auto AI Mode**: Bisa diaktifkan/nonaktifkan per user

## Struktur File
- `index.js` - Entry point bot dan koneksi WhatsApp
- `case.js` - Handler pesan dan logic AI
- `database/` - Folder untuk menyimpan data user dan training
- `session/` - Folder untuk session WhatsApp

## Command Bot
- `autoai on` - Aktifkan mode AI untuk chat otomatis
- `autoai off` - Nonaktifkan mode AI
- Mention `mario` / `mar` / `mariio` - Quick trigger untuk aktifkan AI

## Cara Pairing WhatsApp
1. Jalankan bot (sudah otomatis running)
2. Masukkan nomor WhatsApp Anda (format: 62xxx)
3. Copy pairing code yang muncul
4. Buka WhatsApp → Settings → Linked Devices → Link a Device
5. Pilih "Link with phone number instead"
6. Masukkan pairing code

## Dependencies
- @whiskeysockets/baileys - WhatsApp Web library
- @google/generative-ai - Google Gemini AI
- chalk - Terminal styling
- pino - Logger
- systeminformation - System info display

## Status
✅ Bot berjalan dengan baik dan siap untuk pairing dengan WhatsApp

## Important Notes
⚠️ **Bot hanya mengirim teks, tidak kirim media**
- Bot bisa membaca konten pesan + caption dari gambar/video yang dikirim user
- Bot tidak akan generate atau kirim gambar/video/media apapun
- Response bot selalu dalam bentuk teks

## New Features ✨

### 🖼️ Image Analysis (BARU!)
- ✅ Bot bisa **deskripsi gambar** yang dikirim user
- ✅ Bot bisa **analisis video** (thumbnail)
- ✅ Pakai AI vision untuk deteksi konten
- ✅ Response dalam bahasa gaul & natural
- ✅ Bisa baca caption + analisis gambar sekaligus

### 📊 Dashboard Progress (BARU!)
- ✅ **Auto-report ke owner setiap 1 jam**
- ✅ Statistik: total interaksi, user aktif, human-like score
- ✅ Learning progress: short/medium/long messages
- ✅ Sentiment tracking: positive/casual/neutral/negative
- ✅ Status: mood & energy level bot
- ✅ History tersimpan di `database/progress.json`

### 💬 Multi Bubble Support
- ✅ Bot bisa kirim multiple chat bubbles untuk response lebih natural
- ✅ Separator: `|||` untuk pisah bubble
- ✅ Contoh: "wkwk lucu juga|||btw kemaren gimana?"

### 🤖 Improved AI Response
- ✅ Response lebih natural dan casual
- ✅ TIDAK sebut nama user di setiap response (cuma kadang-kadang)
- ✅ Lebih pendek dan to the point (max 60 kata)
- ✅ Gak baku, gak formal, kayak manusia beneran

### 🧠 Better Memory System
- ✅ Memory extraction lebih akurat (nama, umur, hobi, relationship, dll)
- ✅ Auto-learning dari pola percakapan
- ✅ Sentiment analysis yang lebih baik
- ✅ Database sync otomatis
- ✅ User behavior tracking

## Recent Changes
- 2025-10-17 17:35: **SUPER UPDATE** 🚀🔥
  - ✅ Model fix ke `gemini-2.0-flash-001` (STABLE, gak error lagi!)
  - ✅ **IMAGE ANALYSIS** - Bot bisa deskripsi gambar/video!
  - ✅ **DASHBOARD PROGRESS** - Auto kirim laporan ke owner setiap jam
  - ✅ Multi bubble support (|||)
  - ✅ Response super natural (gak sebut nama terus)
  - ✅ Memory extraction lebih pintar
  - ✅ Auto-training & learning system enhanced
  
- 2025-10-17 17:30: MAJOR UPDATE
  - Perbaiki prompt agar response natural
  - Tambah multi bubble feature
  - Response max 60 kata
  - Temperature dinaikkan jadi 1.0
  
- 2025-10-17 17:09: Creds.json dipindahkan ke folder session
- 2025-10-17 17:05: Project dipindahkan dari file eksternal ke Replit
