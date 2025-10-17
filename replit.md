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

## Recent Changes
- 2025-10-17: Project dipindahkan dari file eksternal ke Replit
- Setup dependencies dan workflow berhasil
- Creds.json berhasil dipindahkan ke folder session
- Gemini model diperbaiki dari "gemini-2.0-flash-lite-001" ke "gemini-1.5-flash"
- Bot berhasil terkoneksi ke WhatsApp ✅
