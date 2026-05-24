/*
┌─────────────────────────────┐
│         Caelestia           │
├─────────────────────────────┤
│ bot  : Caelestia            │
│ dev  : ҲЄƝ                  │
│ web  : web pairing panel    │
└─────────────────────────────┘
*/
require('dotenv').config();
const {
  makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion,
  Browsers, makeCacheableSignalKeyStore, DisconnectReason, jidDecode,
  makeInMemoryStore
} = require("@whiskeysockets/baileys");
const express  = require('express');
const fs       = require("fs");
const path     = require("path");
const NodeCache = require('node-cache');
const pino     = require('pino');
const moment   = require("moment-timezone");
const createToxxicStore = require('./queen/basestore');
const { smsg } = require("./queen/function");

// ── Optional Telegram bot ─────────────────────────────────────────────────────
let bot = null;
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (TG_TOKEN) {
  try {
    const TelegramBot = require('node-telegram-bot-api');
    bot = new TelegramBot(TG_TOKEN, { polling: { interval: 2000, autoStart: true, params: { timeout: 10 } } });
    bot.on('polling_error', (err) => {
      // 409 Conflict = another instance is running; suppress until it clears
      if (!err.message?.includes('409')) {
        console.error('[TG] polling error:', err.message);
      }
    });
    console.log('[TG] Telegram bot active');
  } catch (e) {
    console.log('[TG] Telegram bot skipped:', e.message);
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────
const store = createToxxicStore('./store', {
  logger: pino().child({ level: 'silent', stream: 'store' })
});

// ── Config ────────────────────────────────────────────────────────────────────
const OWNER_ID         = process.env.OWNER_ID;
const REQUIRED_CHANNEL = process.env.REQUIRED_CHANNEL || '@andromedaxs';
const REQUIRED_GROUP   = process.env.REQUIRED_GROUP   || '@andromedaxsg';
const THUMB_URL        = 'https://ik.imagekit.io/apexcloud/thumbnail.png';
const PORT             = process.env.PORT || 3000;

// ── Session tracking ──────────────────────────────────────────────────────────
// activeSessions: phone -> { conn, retryCount, keepAliveTimer, retryTimer, notified }
const activeSessions = new Map();

// sessionStatus: phone -> { status, code, error, connectedAt, telegramChatId }
// status: 'pending' | 'code_ready' | 'connected' | 'disconnected' | 'error'
const sessionStatus = new Map();

// ── Persistence ───────────────────────────────────────────────────────────────
const connectedUsersFile = path.join(__dirname, 'queen/connectedUsers.json');
let connectedUsers = {};

function loadConnectedUsers() {
  if (fs.existsSync(connectedUsersFile)) {
    try { connectedUsers = JSON.parse(fs.readFileSync(connectedUsersFile)); }
    catch (e) { connectedUsers = {}; }
  }
}
function saveConnectedUsers() {
  try { fs.writeFileSync(connectedUsersFile, JSON.stringify(connectedUsers, null, 2)); }
  catch (e) { console.error('[DB] save error:', e.message); }
}

// ── Constants ─────────────────────────────────────────────────────────────────
const RETRY_BASE_MS = 4_000;
const RETRY_MAX_MS  = 90_000;
const KEEPALIVE_MS  = 20_000;
const RESTORE_BATCH = 4;
let isFirstLog = true;

// ── SSE clients ───────────────────────────────────────────────────────────────
// phone -> Set of response objects
const sseClients = new Map();

function sseEmit(phone, event, data) {
  const clients = sseClients.get(phone);
  if (!clients || !clients.size) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) {
    try { res.write(payload); } catch (_) {}
  }
}

// ── WhatsApp session ──────────────────────────────────────────────────────────
async function startWhatsAppBot(phoneNumber, telegramChatId = null, retryCount = 0) {
  const sessionPath = path.join(__dirname, 'trash_baileys', `session_${phoneNumber}`);
  if (!fs.existsSync(sessionPath)) return;

  const existing = activeSessions.get(phoneNumber);
  if (existing) {
    if (existing.keepAliveTimer) clearInterval(existing.keepAliveTimer);
    if (existing.retryTimer)    clearTimeout(existing.retryTimer);
  }

  const { version, isLatest } = await fetchLatestBaileysVersion();
  if (isFirstLog) { console.log(`[WA] Baileys ${version} (latest: ${isLatest})`); isFirstLog = false; }

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const msgRetryCounterCache = new NodeCache({ stdTTL: 300 });

  const conn = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }).child({ level: 'fatal' })),
    },
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: false,
    msgRetryCounterCache,
    defaultQueryTimeoutMs: undefined,
    connectTimeoutMs: 45_000,
    keepAliveIntervalMs: KEEPALIVE_MS,
    retryRequestDelayMs: 200,
    maxMsgRetryCount: 3,
    syncFullHistory: false,
    emitOwnEvents: false,
    getMessage: async () => ({ conversation: '' }),
  });

  const alreadyNotified = existing?.notified ?? false;
  const sessionEntry = { conn, retryCount, keepAliveTimer: null, retryTimer: null, notified: alreadyNotified };
  activeSessions.set(phoneNumber, sessionEntry);

  if (conn.authState.creds.registered) {
    await saveCreds();
  } else {
    // Request pairing code
    setTimeout(async () => {
      try {
        let code = await conn.requestPairingCode(phoneNumber, 'HYPRLAND');
        code = code || 'HYPRLAND';

        // Update web state
        const prev = sessionStatus.get(phoneNumber) || {};
        sessionStatus.set(phoneNumber, { ...prev, status: 'code_ready', code });
        sseEmit(phoneNumber, 'code', { code });

        // Telegram notify (if active)
        if (bot && telegramChatId) {
          bot.sendMessage(telegramChatId,
            `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  —  𝗛𝗬𝗣𝗥𝗟𝗔𝗡𝗗\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n𝘯𝘶𝘮𝘣𝘦𝘳  ·  \`${phoneNumber}\`\n𝘤𝘰𝘥𝘦    ·  \`${code}\`\n\n╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  WhatsApp → Linked Devices\n│  Tap "Link with phone number"\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`,
            { parse_mode: 'Markdown' }
          ).catch(() => {});
        }
      } catch (e) {
        console.error(`[WA] Pairing code failed for ${phoneNumber}:`, e.message);
        sessionStatus.set(phoneNumber, { status: 'error', error: e.message });
        sseEmit(phoneNumber, 'error', { message: e.message });
      }
    }, 2000);
  }

  conn.public = true;

  // Keep-alive heartbeat
  const keepAliveTimer = setInterval(async () => {
    try { if (conn.ws?.readyState === 1) await conn.sendPresenceUpdate('available'); }
    catch (_) {}
  }, KEEPALIVE_MS);
  sessionEntry.keepAliveTimer = keepAliveTimer;

  conn.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      sessionEntry.retryCount = 0;
      await saveCreds();
      console.log(`[WA] Connected: ${phoneNumber}`);

      const connectedAt = Date.now();
      sessionStatus.set(phoneNumber, { status: 'connected', code: null, connectedAt, telegramChatId });
      sseEmit(phoneNumber, 'connected', { phone: phoneNumber, connectedAt });

      // Track in connectedUsers
      const chatKey = telegramChatId || 'web';
      if (!connectedUsers[chatKey]) connectedUsers[chatKey] = [];
      if (!connectedUsers[chatKey].some(u => u.phoneNumber === phoneNumber)) {
        connectedUsers[chatKey].push({ phoneNumber, connectedAt });
        saveConnectedUsers();
      }

      if (!sessionEntry.notified) {
        sessionEntry.notified = true;

        // ── WhatsApp live greeting sent to the paired number ──────────────────
        const greetJid = phoneNumber.replace(/\D/g, '') + '@s.whatsapp.net';
        const greetText =
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  —  𝘓𝘪𝘷𝘦 🌌
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

*Caelestia is now live* ✅

Follow our channels for updates —
_if you don't it means you're chopped_ 🙃

https://whatsapp.com/channel/0029VbCvACrHwXb3jsAMX30h`;
        conn.sendMessage(greetJid, { text: greetText }).catch(() => {});

        // ── Auto-follow owner's WhatsApp channel ──────────────────────────────
        try {
          const CH_INVITE = '0029VbCvACrHwXb3jsAMX30h';
          const nlMeta = await conn.newsletterMetadata('invite', CH_INVITE).catch(() => null);
          if (nlMeta?.id) {
            await conn.newsletterFollow(nlMeta.id).catch(() => {});
          }
        } catch(_) {}

        // ── Telegram notification ─────────────────────────────────────────────
        if (bot && telegramChatId) {
          const caption =
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  —  𝘊𝘰𝘯𝘯𝘦𝘤𝘵𝘦𝘥
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

𝘯𝘶𝘮𝘣𝘦𝘳  ·  \`${phoneNumber}\`
𝘵𝘪𝘮𝘦    ·  ${moment().format('HH:mm · DD/MM/YYYY')}

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  𝘪𝘴  𝘭𝘪𝘷𝘦
│  𝘩𝘰𝘴𝘵  ·  Andromeda
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`;
          bot.sendPhoto(telegramChatId, THUMB_URL, { caption, parse_mode: 'Markdown' }).catch(() => {});
        }
      }

    } else if (connection === 'close') {
      clearInterval(keepAliveTimer);
      const statusCode  = lastDisconnect?.error?.output?.statusCode;
      const isLoggedOut = statusCode === DisconnectReason.loggedOut;

      if (isLoggedOut) {
        activeSessions.delete(phoneNumber);
        sessionStatus.set(phoneNumber, { status: 'disconnected' });
        sseEmit(phoneNumber, 'disconnected', { phone: phoneNumber });

        if (bot && telegramChatId) {
          bot.sendMessage(telegramChatId, `*${phoneNumber}* was logged out.\nUse /pair to reconnect.`, { parse_mode: 'Markdown' }).catch(() => {});
        }
      } else {
        const delay     = Math.min(RETRY_BASE_MS * Math.pow(2, retryCount), RETRY_MAX_MS);
        const nextRetry = retryCount + 1;
        console.log(`[WA] Reconnecting ${phoneNumber} in ${Math.round(delay/1000)}s (attempt #${nextRetry})`);
        const retryTimer = setTimeout(() => {
          startWhatsAppBot(phoneNumber, telegramChatId, nextRetry).catch(() => {});
        }, delay);
        sessionEntry.retryTimer = retryTimer;
      }
    }
  });

  conn.ev.on('creds.update', saveCreds);

  conn.decodeJid = (jid) => {
    if (!jid) return jid;
    if (/:\d+@/gi.test(jid)) {
      const d = jidDecode(jid) || {};
      return d.user && d.server ? `${d.user}@${d.server}` : jid;
    }
    return jid;
  };

  conn.sendText = (jid, text, quoted = '', options) =>
    conn.sendMessage(jid, { text, ...options }, { quoted, ...options });

  conn.ev.on('messages.upsert', async (chatUpdate) => {
    try {
      let mek = chatUpdate.messages[0];
      if (!mek?.message) return;
      mek.message = Object.keys(mek.message)[0] === 'ephemeralMessage'
        ? mek.message.ephemeralMessage.message : mek.message;
      if (mek.key?.remoteJid === 'status@broadcast') return;

      // ── Cache for antidelete ──────────────────────────────
      if (chatUpdate.type === 'notify' && mek.key && mek.message) {
        if (!global.msgCache) global.msgCache = {};
        const cid = mek.key.remoteJid;
        if (!global.msgCache[cid]) global.msgCache[cid] = [];
        global.msgCache[cid].push({
          key:      JSON.parse(JSON.stringify(mek.key)),
          message:  JSON.parse(JSON.stringify(mek.message)),
          sender:   mek.key.participant || mek.key.remoteJid,
          pushName: mek.pushName || '',
          ts:       Date.now()
        });
        if (global.msgCache[cid].length > 120) global.msgCache[cid] = global.msgCache[cid].slice(-120);
      }

      const m = smsg(conn, mek, store);
      require('./anime.js')(conn, m, chatUpdate, store);
    } catch (err) { console.log('[WA] messages.upsert error:', err.message || err); }
  });

  // ── AntiDelete: detect revoked messages ───────────────────
  conn.ev.on('messages.update', async (updates) => {
    try {
      if (!global.antideleteSettings || !global.msgCache) return;
      for (const upd of updates) {
        const { key, update } = upd;
        if (!key || !update) continue;
        const chatId = key.remoteJid;
        if (!global.antideleteSettings[chatId]) continue;
        // Detect revoke — messageStubType 1 = REVOKED, or protocolMessage type 0
        const isRevoke =
          update.messageStubType === 1 ||
          update.message?.protocolMessage?.type === 0;
        if (!isRevoke) continue;
        const cache = (global.msgCache[chatId] || []).find(c => c.key.id === key.id);
        if (!cache || !cache.message) continue;
        const mtype = Object.keys(cache.message)[0];
        if (!mtype) continue;
        const senderNum   = cache.sender ? cache.sender.split('@')[0] : '?';
        const deleterNum  = key.participant ? key.participant.split('@')[0] : senderNum;
        const notif = `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  🔄  𝗔𝗻𝘁𝗶𝗗𝗲𝗹𝗲𝘁𝗲\n├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  𝘴𝘦𝘯𝘵 𝘣𝘺    ·  @${senderNum}\n│  𝘥𝘦𝘭𝘦𝘵𝘦𝘥 𝘣𝘺  ·  @${deleterNum}\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`;
        const mentions = [cache.sender, key.participant].filter(Boolean);
        await conn.sendMessage(chatId, { text: notif, mentions }).catch(() => {});
        // Forward the deleted content
        await conn.sendMessage(chatId, cache.message, { quoted: { key: cache.key, message: cache.message } }).catch(() => {});
      }
    } catch(e) { console.error('[antidelete]', e.message); }
  });

  conn.ev.on('group-participants.update', async (update) => {
    try {
      const anime = require('./anime.js');
      if (typeof anime.welcomeParticipantUpdate === 'function') {
        await anime.welcomeParticipantUpdate(conn, update);
      }
    } catch (_) {}
  });

  return conn;
}

// ── Graceful shutdown ─────────────────────────────────────────────────────────
function cleanup() {
  for (const [, s] of activeSessions) {
    if (s.keepAliveTimer) clearInterval(s.keepAliveTimer);
    if (s.retryTimer)    clearTimeout(s.retryTimer);
    try { s.conn?.end?.(); } catch (_) {}
  }
  process.exit(0);
}
process.on('SIGTERM', cleanup);
process.on('SIGINT',  cleanup);

// ── Restore existing sessions ─────────────────────────────────────────────────
async function restoreExistingSessions() {
  const baileysDir = path.join(__dirname, 'trash_baileys');
  if (!fs.existsSync(baileysDir)) return;

  const entries = fs.readdirSync(baileysDir).filter(e => e.startsWith('session_'));
  const phoneToChat = {};
  for (const [chatId, conns] of Object.entries(connectedUsers)) {
    for (const c of conns) phoneToChat[c.phoneNumber] = chatId === 'web' ? null : chatId;
  }

  for (let i = 0; i < entries.length; i += RESTORE_BATCH) {
    await Promise.all(entries.slice(i, i + RESTORE_BATCH).map(entry => {
      const pn = entry.replace('session_', '');
      sessionStatus.set(pn, { status: 'pending', telegramChatId: phoneToChat[pn] || null });
      return startWhatsAppBot(pn, phoneToChat[pn] || null)
        .catch(err => {
          console.error(`[WA] Restore failed ${pn}:`, err.message);
          sessionStatus.set(pn, { status: 'error', error: err.message });
        });
    }));
  }
}

// ── Express Web Panel ─────────────────────────────────────────────────────────
const BASE = process.env.BASE_PATH || '/pair';
const app = express();
app.use(express.json());

// Serve static files at base path
app.use(BASE, express.static(path.join(__dirname, 'public')));
// Also serve at root for direct port access
app.use('/', express.static(path.join(__dirname, 'public')));

// Redirect bare /pair to /pair/
app.get(BASE, (req, res) => res.redirect(BASE + '/'));

// Helper to sanitize phone numbers
function cleanPhone(raw) {
  if (!raw) return null;
  let p = String(raw).replace(/\D/g, '');
  if (p.startsWith('00')) p = p.slice(2);
  return p || null;
}

// ── API routes ────────────────────────────────────────────────────────────────
// Mounted at /api and /pair/api so both direct and proxied access work

const { Router } = require('express');
const api = Router();

// POST /pair — start pairing
api.post('/pair', async (req, res) => {
  const phone = cleanPhone(req.body.phone);
  if (!phone || phone.length < 7) return res.json({ ok: false, error: 'Invalid phone number. Use international format without + (e.g. 2348012345678)' });

  const existing = sessionStatus.get(phone);
  if (existing?.status === 'connected') return res.json({ ok: false, error: 'This number is already connected.' });
  if (existing?.status === 'code_ready') return res.json({ ok: true, phone, status: 'code_ready', code: existing.code });
  if (existing?.status === 'pending') return res.json({ ok: true, phone, status: 'pending' });

  const sessionPath = path.join(__dirname, 'trash_baileys', `session_${phone}`);
  if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true });

  sessionStatus.set(phone, { status: 'pending', code: null, error: null, connectedAt: null });
  startWhatsAppBot(phone, null, 0).catch(err => {
    sessionStatus.set(phone, { status: 'error', error: err.message });
  });

  res.json({ ok: true, phone, status: 'pending' });
});

// GET /session/:phone — poll status
api.get('/session/:phone', (req, res) => {
  const phone  = cleanPhone(req.params.phone);
  const status = sessionStatus.get(phone);
  if (!status) return res.json({ ok: false, error: 'No session found' });
  res.json({ ok: true, phone, ...status });
});

// GET /sessions — list all
api.get('/sessions', (req, res) => {
  const sessions = [];
  for (const [phone, info] of sessionStatus.entries()) {
    sessions.push({ phone, ...info });
  }
  res.json({ ok: true, sessions });
});

// POST /disconnect/:phone
api.post('/disconnect/:phone', (req, res) => {
  const phone = cleanPhone(req.params.phone);
  const s     = activeSessions.get(phone);
  if (s) {
    if (s.keepAliveTimer) clearInterval(s.keepAliveTimer);
    if (s.retryTimer)    clearTimeout(s.retryTimer);
    try { s.conn?.end?.(); } catch (_) {}
    activeSessions.delete(phone);
  }
  const sessionPath = path.join(__dirname, 'trash_baileys', `session_${phone}`);
  if (fs.existsSync(sessionPath)) fs.rmSync(sessionPath, { recursive: true, force: true });

  for (const key of Object.keys(connectedUsers)) {
    connectedUsers[key] = connectedUsers[key].filter(u => u.phoneNumber !== phone);
  }
  saveConnectedUsers();

  sessionStatus.set(phone, { status: 'disconnected' });
  sseEmit(phone, 'disconnected', { phone });
  res.json({ ok: true });
});

// GET /events/:phone — SSE stream
api.get('/events/:phone', (req, res) => {
  const phone = cleanPhone(req.params.phone);
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  if (!sseClients.has(phone)) sseClients.set(phone, new Set());
  sseClients.get(phone).add(res);

  const current = sessionStatus.get(phone);
  if (current) res.write(`event: status\ndata: ${JSON.stringify({ phone, ...current })}\n\n`);

  req.on('close', () => { sseClients.get(phone)?.delete(res); });
});

// GET /stats
api.get('/stats', (req, res) => {
  const u = process.uptime();
  res.json({
    ok: true,
    uptime: { d: Math.floor(u/86400), h: Math.floor((u%86400)/3600), m: Math.floor((u%3600)/60) },
    sessions: activeSessions.size,
    total: sessionStatus.size
  });
});

// Mount at /api (direct port access) and /pair/api (proxied access)
app.use('/api', api);
app.use('/pair/api', api);

// ── Telegram bot commands (optional, if token set) ────────────────────────────
if (bot) {
  const pairingCodes  = new NodeCache({ stdTTL: 3600 });
  const requestLimits = new NodeCache({ stdTTL: 120 });

  async function checkMembership(userId) {
    try {
      const [ch, gr] = await Promise.all([
        bot.getChatMember(REQUIRED_CHANNEL, userId),
        bot.getChatMember(REQUIRED_GROUP, userId)
      ]);
      const ok = s => ['member','administrator','creator'].includes(s);
      return { isChannelMember: ok(ch.status), isGroupMember: ok(gr.status), bothJoined: ok(ch.status) && ok(gr.status) };
    } catch { return { isChannelMember: false, isGroupMember: false, bothJoined: false }; }
  }

  bot.onText(/\/(\w+)/, async (msg, match) => {
    const chatId  = msg.chat.id;
    const userId  = msg.from.id;
    const command = match[1];

    if (command === 'start' || command === 'menu') {
      bot.sendMessage(chatId,
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│     𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶        
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│  𝘞𝘩𝘢𝘵𝘴𝘈𝘱𝘱 𝘗𝘢𝘪𝘳𝘪𝘯𝘨 𝘉𝘰𝘵
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

  /𝘱𝘢𝘪𝘳 <number> · Connect WhatsApp`,
        { parse_mode: 'Markdown' }
      ).catch(() => {});
    }

    if (command === 'pair') {
      const membership = await checkMembership(userId);
      if (!membership.bothJoined) {
        bot.sendMessage(chatId,
          `Join both the channel and group first.\n\nChannel: https://t.me/${REQUIRED_CHANNEL.replace('@','')}\nGroup: https://t.me/${REQUIRED_GROUP.replace('@','')}`,
          { parse_mode: 'Markdown' }
        );
        return;
      }
      const raw = msg.text.split(' ')[1];
      const phone = cleanPhone(raw);
      if (!phone) { bot.sendMessage(chatId, 'Usage: /pair 2348012345678'); return; }

      const sessionPath = path.join(__dirname, 'trash_baileys', `session_${phone}`);
      if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true });
      sessionStatus.set(phone, { status: 'pending', telegramChatId: chatId });
      startWhatsAppBot(phone, chatId, 0).catch(err => {
        sessionStatus.set(phone, { status: 'error', error: err.message });
      });
      bot.sendMessage(chatId, `Requesting pairing code for \`${phone}\`...`, { parse_mode: 'Markdown' });
    }
  });
}

// ── Global state init ─────────────────────────────────────────────────────────
if (!global.antideleteSettings) global.antideleteSettings = {};
if (!global.msgCache) global.msgCache = {};

// ── msgCache cleanup — prevent memory leak on long-running bots ───────────────
// Runs every 15 minutes; removes cached entries older than 1 hour per chat.
// Also removes chat keys with empty arrays to free map memory.
setInterval(() => {
  const horizon = Date.now() - 3_600_000; // 1 hour
  for (const cid of Object.keys(global.msgCache)) {
    global.msgCache[cid] = global.msgCache[cid].filter(e => e.ts > horizon);
    if (global.msgCache[cid].length === 0) delete global.msgCache[cid];
  }
}, 15 * 60 * 1000);

// ── Boot ──────────────────────────────────────────────────────────────────────
loadConnectedUsers();

app.listen(PORT, () => {
  console.log('───────────────────────────────');
  console.log('       Caelestia  —  Online');
  console.log('───────────────────────────────');
  console.log(`  Dev: ҲЄƝ  |  Bot: Caelestia`);
  console.log(`  Web: http://localhost:${PORT}`);
  console.log('───────────────────────────────');
  restoreExistingSessions().catch(console.error);
});
