/*
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│      𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶           
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│ 𝘣𝘰𝘵  · Caelestia          
│ 𝘥𝘦𝘷  · ҲЄƝ                
│ 𝘩𝘰𝘴𝘵 · Andromeda          
│ 𝘵𝘨   · t.me/andromedaxs   
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯
*/

require("./settings")
const fs = require('fs');
const path = require("path")
const os = require('os');
const chalk = require("chalk")
const axios = require('axios')
const dir = (relPath) => path.join(__dirname, relPath);
const util = require('util');
const moment = require('moment-timezone')

const SETTINGS_JS = path.join(__dirname, 'settings.js');
const SETTINGS_JSON = path.join(__dirname, 'settings.json');
const SETTINGS_FILE = path.join(__dirname, 'settings.json');
const ANTILINK_FILE = path.join(__dirname, 'antilink.json');
const AUTOBLOCK_FILE = path.join(__dirname, 'autoblock.json');
const ANTISPAM_FILE = path.join(__dirname, 'antispam.json');
const ANTIMEDIA_FILE = path.join(__dirname, 'antimedia.json');
const AUTOSTATUS_FILE = path.join(__dirname, 'autostatus.json');
const MUTE_FILE = path.join(__dirname, 'muted_users.json');
const CACHE_FILE = path.join(__dirname, 'group_tools_cache.json');
const AUTOPP_TMP = path.join(__dirname, 'temp', 'autopp');
const WELCOME_FILE = path.join(__dirname, 'welcome_settings.json');
const fetch = require("node-fetch")
const { exec } = require('child_process');
const speed = require('performance-now')
const yts = require('yt-search')
const { downloadContentFromMessage, proto, generateWAMessage, getContentType, prepareWAMessageMedia, generateWAMessageFromContent, jidDecode, delay, generateMessageID, jidNormalizedUser, generateForwardMessageContent, getAggregateVotesInPollMessage, generateWAMessageContent, areJidsSameUser, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, makeInMemoryStore, BufferJSON, Browsers, DisconnectReason, WAProto } = require("@whiskeysockets/baileys")

// ── Global state init (safe to call multiple times) ───────────────────────
if (!global.antideleteSettings) global.antideleteSettings = {};
if (!global.msgCache) global.msgCache = {};
const thumb = fs.readFileSync('./media/thumbnail.png')
const docu = fs.readFileSync('./media/thumbnail.png')

// ── GroupMetadata cache (60s TTL) to avoid fetching on EVERY message ──
const _gmCache = {};
const _GM_TTL = 60 * 1000;


module.exports = james = async (james, m, chatUpdate, store) => {
    try {
        const body = (
            m.mtype === "conversation" ? m.message.conversation :
            m.mtype === "imageMessage" ? m.message.imageMessage.caption :
            m.mtype === "videoMessage" ? m.message.videoMessage.caption :
            m.mtype === "extendedTextMessage" ? m.message.extendedTextMessage.text :
            m.mtype === "buttonsResponseMessage" ? m.message.buttonsResponseMessage.selectedButtonId :
            m.mtype === "listResponseMessage" ? m.message.listResponseMessage.singleSelectReply.selectedRowId :
            m.mtype === "templateButtonReplyMessage" ? m.message.templateButtonReplyMessage.selectedId :
            m.mtype === "interactiveResponseMessage" ? JSON.parse(m.msg.nativeFlowResponseMessage.paramsJson).id :
            m.mtype === "templateButtonReplyMessage" ? m.msg.selectedId :
            m.mtype === "messageContextInfo" ? m.message.buttonsResponseMessage?.selectedButtonId ||
            m.message.listResponseMessage?.singleSelectReply.selectedRowId || m.text : ""
        );
        
        const sender = m.key.fromMe ? james.user.id.split(":")[0] + "@s.whatsapp.net" ||
              sock.user.id : m.key.participant || m.key.remoteJid;
        
        const senderNumber = sender.split('@')[0];
        const budy = (typeof m.text === 'string' ? m.text : '');
        const xprefix = ["", "!", ".", ",", "🐤", "🗿"];

        const prefixRegex = /^[°zZ#$@*+,.?=''():√%!¢£¥€π¤ΠΦ_&><`™©®Δ^βα~¦|/\\©^]/;
        const prefix = ['.', '/'] ? /^[°•π÷×¶∆£¢€¥®™+✓_=|~!?@#$%^&.©^]/gi.test(body) ? body.match(/^[°•π÷×¶∆£¢€¥®™+✓_=|~!?@#$%^&.©^]/gi)[0] : "" : global.xprefix
        const from = m.key.remoteJid;
        const isGroup = from.endsWith("@g.us");
        const botNumber = await james.decodeJid(james.user.id);
        const isBot = botNumber.includes(senderNumber)
        
        const isCmd = body.startsWith(global.xprefix);
        const command = isCmd ? body.slice(prefix.length).trim().split(' ').shift().toLowerCase() : '';
        const command2 = body.replace(prefix, '').trim().split(/ +/).shift().toLowerCase()
        

        const args = body.trim().split(/ +/).slice(1);
        const pushname = m.pushName || "No Name";
        const text = q = args.join(" ");
        const quoted = m.quoted ? m.quoted : m;
        const mime = (quoted.msg || quoted).mimetype || '';
        const qmsg = (quoted.msg || quoted);
        const isMedia = /image|video|sticker|audio/.test(mime);
        const groupMetadata = m?.isGroup ? await (async () => {
          const _now = Date.now();
          const _c = _gmCache[m.chat];
          if (_c && _now - _c.ts < _GM_TTL) return _c.data;
          const _d = await james.groupMetadata(m.chat).catch(() => ({}));
          _gmCache[m.chat] = { data: _d, ts: _now };
          return _d;
        })() : {};
        const groupName = m?.isGroup ? groupMetadata.subject || '' : '';
        const participants = m?.isGroup ? groupMetadata.participants?.map(p => {
            let admin = null;
            if (p.admin === 'superadmin') admin = 'superadmin';
            else if (p.admin === 'admin') admin = 'admin';
            return {
                id: p.id || null,
                jid: p.jid || null,
                admin,
                full: p
            };
        }) || []: [];
        const groupOwner = m?.isGroup ? participants.find(p => p.admin === 'superadmin')?.jid || '' : '';
        const groupAdmins = participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin').map(p => p.jid || p.id);
        const isBotAdmins = m?.isGroup ? groupAdmins.includes(botNumber) : false;
        const isAdmins = m?.isGroup ? groupAdmins.includes(m.sender) : false;
        const isGroupOwner = m?.isGroup ? groupOwner === m.sender : false;
        const isOwner = [botNumber, ...global.owner]
                        .map(v => v.replace(/[^0-9]/g, "") + "@s.whatsapp.net")
                        .includes(m.sender);
                        
                if (james.public === undefined) james.public = true;
                if (james.public === false) {
                        if (!m.fromMe && !isOwner) return;
                };



        const time = moment().tz("Africa/Nairobi").format("HH:mm:ss");
                let ucapanWaktu;
                if (time >= "19:00:00" && time < "23:59:00") {
                        ucapanWaktu = "夜 🌌";
                } else if (time >= "15:00:00" && time < "19:00:00") {
                        ucapanWaktu = "午後 🌇";
                } else if (time >= "11:00:00" && time < "15:00:00") {
                        ucapanWaktu = "正午 🏞️";
                } else if (time >= "06:00:00" && time < "11:00:00") {
                        ucapanWaktu = "朝 🌁";
                } else {
                        ucapanWaktu = "夜明け 🌆";
                }
                const wib = moment(Date.now()).tz("Africa/Nairobi").locale("en").format("HH:mm:ss z");
                const wita = moment(Date.now()).tz("Africa/Nairobi").locale("en").format("HH:mm:ss z");
                const wit = moment(Date.now()).tz("Africa/Nairobi").locale("en").format("HH:mm:ss z");
                const salam = moment(Date.now()).tz("Africa/Nairobi").locale("en").format("a");
                let d = new Date();
                let gmt = new Date(0).getTime() - new Date("1 January 2024").getTime();
                let weton = ["Day1", "Day2", "Day3", "Day4", "Day5"][Math.floor(((d * 1) + gmt) / 84600000) % 5];
                let week = d.toLocaleDateString("en", { weekday: "long" });
                let calendar = d.toLocaleDateString("en", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                });             

if (isCmd) {
  console.log(chalk.hex('#4a69bd').bold(`
┌───────────────────────────────┐
│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶
├───────────────────────────────┤
│ 📅 ${chalk.hex('#fdcb6e').bold(time)}
│ 💬 ${chalk.hex('#fdcb6e').bold(command)}
│ 🗣️ ${chalk.hex('#fdcb6e').bold(pushname)}
│ 👤 ${chalk.hex('#fdcb6e').bold(m.sender)}
└───────────────────────────────┘
`));
}

const cina = ['https://ik.imagekit.io/apexcloud/thumbnail.png','https://ik.imagekit.io/apexcloud/thumbnail.png','https://ik.imagekit.io/apexcloud/thumbnail.png','https://ik.imagekit.io/apexcloud/thumbnail.png']
 
function getRandomImage() {
    const randomIndex = Math.floor(Math.random() * cina.length);
    return cina[randomIndex];
}
const cinahitam = getRandomImage()

async function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
}
        
const more = String.fromCharCode(8206)
const readmore = more.repeat(4001)
const hunterx = (m) => ({
  key: {
    participant: "0@s.whatsapp.net",
    ...(m.chat ? { remoteJid: "status@broadcast" } : {})
  },
  message: {
    listResponseMessage: {
      title: "𝑹𝒀𝑼𝑪𝑯𝑰 𝑪𝑹𝑨𝑺𝑯"
    }
  }
})     
// ---------- Robust settings loader (paste at top of main file) ----------
// ------------- Autoblock helpers (paste once near top) -------------

// ========== Autostatus helpers (paste near top, once) ==========

// ---------- Autobio helpers ----------
// ---------- Autobio init (place near top with other globals) ----------
// runtime watchers map
if (typeof global.runtimeWatchers === 'undefined') global.runtimeWatchers = {};
if (typeof global.autobio === 'undefined') {
  global.autobio = {
    enabled: false,            // on/off
    interval: 10 * 60 * 1000, // default 10 minutes in ms
    templates: [
      "Caelestia • {uptime}",
      "Caelestia — Dev: ҲЄƝ",
      "Running on {platform} • users:{userCount}",
      "Caelestia active"
    ],
    index: 0,
    timerRef: null,
    debug: false
  };
}
function formatUptime() {
  const s = Math.floor(process.uptime());
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

function formatTemplate(tpl, client, store) {
  const userCount = (store && store.chats && typeof store.chats === 'object') ? Object.keys(store.chats).length : 0;
  return tpl
    .replace(/{uptime}/gi, formatUptime())
    .replace(/{platform}/gi, process.platform)
    .replace(/{userCount}/gi, String(userCount))
    .replace(/{owner}/gi, (global.owner && global.owner[0]) ? global.owner[0] : 'owner');
}

// Attempts to set profile status using several common method names used by Baileys forks.
// ---------- Welcome & Goodbye system init & helpers ----------

if (!global.welcomeSettings) {
  try {
    global.welcomeSettings = fs.existsSync(WELCOME_FILE)
      ? JSON.parse(fs.readFileSync(WELCOME_FILE, 'utf8') || '{}')
      : {};
    if (!fs.existsSync(WELCOME_FILE)) fs.writeFileSync(WELCOME_FILE, JSON.stringify(global.welcomeSettings, null, 2));
  } catch (e) { global.welcomeSettings = {}; }
}

const GOODBYE_FILE = path.join(__dirname, 'goodbye_settings.json');
if (!global.goodbyeSettings) {
  try {
    global.goodbyeSettings = fs.existsSync(GOODBYE_FILE)
      ? JSON.parse(fs.readFileSync(GOODBYE_FILE, 'utf8') || '{}')
      : {};
    if (!fs.existsSync(GOODBYE_FILE)) fs.writeFileSync(GOODBYE_FILE, JSON.stringify(global.goodbyeSettings, null, 2));
  } catch (e) { global.goodbyeSettings = {}; }
}

function saveWelcomeSettings() {
  try { fs.writeFileSync(WELCOME_FILE, JSON.stringify(global.welcomeSettings || {}, null, 2)); } catch (e) {}
}
function saveGoodbyeSettings() {
  try { fs.writeFileSync(GOODBYE_FILE, JSON.stringify(global.goodbyeSettings || {}, null, 2)); } catch (e) {}
}

// ── Stylish font helpers ─────────────────────────────────────────────────────
function toItalicScript(str) {
  const map = {'a':'𝒶','b':'𝒷','c':'𝒸','d':'𝒹','e':'𝑒','f':'𝒻','g':'𝑔','h':'𝒽','i':'𝒾','j':'𝒿','k':'𝓀','l':'𝓁','m':'𝓂','n':'𝓃','o':'𝑜','p':'𝓅','q':'𝓆','r':'𝓇','s':'𝓈','t':'𝓉','u':'𝓊','v':'𝓋','w':'𝓌','x':'𝓍','y':'𝓎','z':'𝓏','A':'𝒜','B':'𝐵','C':'𝒞','D':'𝒟','E':'𝐸','F':'𝐹','G':'𝒢','H':'𝐻','I':'𝐼','J':'𝒥','K':'𝒦','L':'𝐿','M':'𝑀','N':'𝒩','O':'𝒪','P':'𝒫','Q':'𝒬','R':'𝑅','S':'𝒮','T':'𝒯','U':'𝒰','V':'𝒱','W':'𝒲','X':'𝒳','Y':'𝒴','Z':'𝒵'};
  return str.split('').map(c => map[c] || c).join('');
}
function toBold(str) {
  const map = {'a':'𝗮','b':'𝗯','c':'𝗰','d':'𝗱','e':'𝗲','f':'𝗳','g':'𝗴','h':'𝗵','i':'𝗶','j':'𝗷','k':'𝗸','l':'𝗹','m':'𝗺','n':'𝗻','o':'𝗼','p':'𝗽','q':'𝗾','r':'𝗿','s':'𝘀','t':'𝘁','u':'𝘂','v':'𝘃','w':'𝘄','x':'𝘅','y':'𝘆','z':'𝘇','A':'𝗔','B':'𝗕','C':'𝗖','D':'𝗗','E':'𝗘','F':'𝗙','G':'𝗚','H':'𝗛','I':'𝗜','J':'𝗝','K':'𝗞','L':'𝗟','M':'𝗠','N':'𝗡','O':'𝗢','P':'𝗣','Q':'𝗤','R':'𝗥','S':'𝗦','T':'𝗧','U':'𝗨','V':'𝗩','W':'𝗪','X':'𝗫','Y':'𝗬','Z':'𝗭'};
  return str.split('').map(c => map[c] || c).join('');
}

async function welcomeParticipantUpdate(james, update) {
  try {
    if (!update || !update.id || !Array.isArray(update.participants)) return;
    const chatId = update.id;
    const action = update.action;
    if (action !== 'add' && action !== 'remove') return;

    const isJoin = action === 'add';
    const cfg = isJoin
      ? ((global.welcomeSettings && global.welcomeSettings[chatId]) || { enabled: false })
      : ((global.goodbyeSettings && global.goodbyeSettings[chatId]) || { enabled: false });
    if (!cfg.enabled) return;

    // fetch group metadata (use cache)
    let subject = chatId, memberCount = 0;
    try {
      const _c = _gmCache[chatId]; const _now = Date.now();
      const meta = (_c && _now - _c.ts < _GM_TTL) ? _c.data : await james.groupMetadata(chatId).catch(() => ({}));
      if (meta.subject) subject = meta.subject;
      memberCount = meta.participants ? meta.participants.length : 0;
      _gmCache[chatId] = { data: meta, ts: Date.now() };
    } catch (e) {}

    for (const participant of update.participants) {
      const user = participant.split('@')[0];
      const mentions = [participant];
      const styledGroup = toItalicScript(subject);
      const styledUser = toBold(user);

      let text;
      if (isJoin) {
        const template = (cfg.template && cfg.template.trim())
          ? cfg.template
          : `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  🌟  𝗪𝗲𝗹𝗰𝗼𝗺𝗲\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n👤  @{{user}}\n🏠  {{group}}\n👥  {{member_count}} members\n\n_Welcome to the group — say hi!_`;
        text = template
          .replace(/\{\{user\}\}/g, user)
          .replace(/\{\{user_mention\}\}/g, '@' + user)
          .replace(/\{\{group\}\}/g, styledGroup)
          .replace(/\{\{member_count\}\}/g, String(memberCount));
      } else {
        const template = (cfg.template && cfg.template.trim())
          ? cfg.template
          : `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  👋  𝗚𝗼𝗼𝗱𝗯𝘆𝗲\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n👤  @{{user}}\n🏠  {{group}}\n👥  {{member_count}} members left\n\n_Take care — see you around._`;
        text = template
          .replace(/\{\{user\}\}/g, user)
          .replace(/\{\{user_mention\}\}/g, '@' + user)
          .replace(/\{\{group\}\}/g, styledGroup)
          .replace(/\{\{member_count\}\}/g, String(memberCount));
      }

      // try to get profile pic for welcome
      let pic = null;
      if (cfg.sendImage && isJoin) {
        try {
          pic = await james.profilePictureUrl(participant, 'image').catch(() => null);
          if (!pic) pic = await james.profilePictureUrl(chatId, 'image').catch(() => null);
        } catch (e) {}
      }

      try {
        if (pic) {
          await james.sendMessage(chatId, { image: { url: pic }, caption: text, mentions });
        } else {
          await james.sendMessage(chatId, { text, mentions });
        }
      } catch (e) {
        try { await james.sendMessage(chatId, { text, mentions }); } catch (e2) {}
      }
    }
  } catch (err) {}
}

async function setBio(client, text) {
  try {
    // try common method names in order
    if (typeof client.updateProfileStatus === 'function') {
      if (global.autobio.debug) console.log('[autobio] using updateProfileStatus');
      return await client.updateProfileStatus(text);
    }
    if (typeof client.setStatus === 'function') {
      if (global.autobio.debug) console.log('[autobio] using setStatus');
      return await client.setStatus(text);
    }
    // some forks expose profile update under 'updateProfile' => updateProfile({ status: '...' })
    if (typeof client.updateProfile === 'function') {
      if (global.autobio.debug) console.log('[autobio] using updateProfile');
      return await client.updateProfile({ status: text });
    }
    // another fallback pattern: setProfileStatus
    if (typeof client.setProfileStatus === 'function') {
      if (global.autobio.debug) console.log('[autobio] using setProfileStatus');
      return await client.setProfileStatus(text);
    }
    // last fallback: try direct query (likely to fail on some forks) — keep it non-throwing
    console.warn('[autobio] No supported status update method found on client');
    throw new Error('No supported method to update profile status on this Baileys client. Check your fork API.');
  } catch (e) {
    console.error('[autobio] setBio error:', e && (e.stack || e.message || e));
    throw e;
  }
}

// Start the auto-bio loop (call once after connection ready)
function startAutoBio(client, store) {
  try {
    // clear existing timer
    if (global.autobio.timerRef) {
      clearInterval(global.autobio.timerRef);
      global.autobio.timerRef = null;
    }
    if (!global.autobio.enabled) {
      if (global.autobio.debug) console.log('[autobio] disabled, not starting loop');
      return;
    }
    // immediate run once
    (async () => {
      try {
        const tpl = global.autobio.templates[global.autobio.index % global.autobio.templates.length] || global.autobio.templates[0];
        const text = formatTemplate(tpl, client, store);
        if (global.autobio.debug) console.log('[autobio] setting bio ->', text);
        await setBio(client, text);
      } catch (e) {
        console.error('[autobio] immediate set failed', e);
      }
    })();

    // set interval
    global.autobio.timerRef = setInterval(async () => {
      try {
        global.autobio.index = (global.autobio.index + 1) % Math.max(1, global.autobio.templates.length);
        const tpl = global.autobio.templates[global.autobio.index];
        const text = formatTemplate(tpl, client, store);
        if (global.autobio.debug) console.log('[autobio] interval set bio ->', text);
        await setBio(client, text);
      } catch (e) {
        console.error('[autobio] interval set failed', e);
      }
    }, global.autobio.interval);

    if (global.autobio.debug) console.log('[autobio] started with interval', global.autobio.interval);
  } catch (err) {
    console.error('[autobio] startAutoBio error', err);
  }
}

// Stop the loop
function stopAutoBio() {
  try {
    if (global.autobio.timerRef) {
      clearInterval(global.autobio.timerRef);
      global.autobio.timerRef = null;
    }
  } catch (e) {
    console.error('[autobio] stop error', e);
  }
}
if (typeof global.autostatusSettings === 'undefined') {
  global.autostatusSettings = {
    enabled: false,        // master switch
    // optional: onlyFrom - array of JIDs whose statuses to auto view (empty => all)
    onlyFrom: []           // e.g. ["2547xxxxxxx@s.whatsapp.net"]
  };
}

// ─── AURA SYSTEM — module-level helpers ──────────────────────────────────────
if (typeof global.jamesAuraData === 'undefined') {
  const _aPath = require('path').join(__dirname, 'aura_data.json');
  try { global.jamesAuraData = JSON.parse(require('fs').readFileSync(_aPath, 'utf-8')); }
  catch(e) { global.jamesAuraData = {}; }
}
function _saveAura() {
  const _aPath = require('path').join(__dirname, 'aura_data.json');
  try { require('fs').writeFileSync(_aPath, JSON.stringify(global.jamesAuraData, null, 2)); } catch(e) {}
}
function _getAuraLevel(count) {
  if (count >= 10000) return { level: 7, emoji: '🌟', title: 'Mythic' };
  if (count >= 5000)  return { level: 6, emoji: '👑', title: 'Legend' };
  if (count >= 2500)  return { level: 5, emoji: '💎', title: 'Elite' };
  if (count >= 1000)  return { level: 4, emoji: '🔥', title: 'Hot' };
  if (count >= 500)   return { level: 3, emoji: '⚡', title: 'Active' };
  if (count >= 100)   return { level: 2, emoji: '💫', title: 'Rising' };
  return { level: 1, emoji: '🌱', title: 'Newbie' };
}
function _auraBar(count) {
  const steps = [0, 100, 500, 1000, 2500, 5000, 10000];
  const lvl = _getAuraLevel(count).level;
  const lo  = steps[lvl - 1], hi = steps[lvl] || lo + 15000;
  const pct = Math.min((count - lo) / (hi - lo), 1);
  const f = Math.round(pct * 10);
  return '▰'.repeat(f) + '▱'.repeat(10 - f);
}
// ─── END AURA HELPERS ─────────────────────────────────────────────────────────

function loadAutostatusSettings(){
// ---------- group tools helpers (paste near top once) ----------
if (typeof global.jamesOnlineCache === 'undefined') global.jamesOnlineCache = {};   // { jid: { lastSeen: timestamp, online: bool, lastPresence: {}}}
if (typeof global.jamesStatusViewers === 'undefined') global.jamesStatusViewers = {}; // { statusOwnerJid: Set([...viewerJids]) }

function notePresence(jid, info = {}) {
  // jid like '2547xxx@s.whatsapp.net'
  if (!jid) return;
  if (!global.jamesOnlineCache[jid]) global.jamesOnlineCache[jid] = { lastSeen: 0, online: false, lastPresence: {} };
  global.jamesOnlineCache[jid].lastPresence = Object.assign(global.jamesOnlineCache[jid].lastPresence || {}, info);
  if (info.type === 'available' || info.presence === 'available' || info.isOnline) {
    global.jamesOnlineCache[jid].online = true;
    global.jamesOnlineCache[jid].lastSeen = Date.now();
  } else if (info.type === 'unavailable' || info.presence === 'unavailable' || info.isOnline === false) {
    global.jamesOnlineCache[jid].online = false;
    global.jamesOnlineCache[jid].lastSeen = Date.now();
  } else if (info.timestamp) {
    global.jamesOnlineCache[jid].lastSeen = info.timestamp;
  } else {
    // fallback: update lastSeen to now when we get any presence
    global.jamesOnlineCache[jid].lastSeen = Date.now();
  }
}

function registerStatusViewer(statusOwnerJid, viewerJid) {
  if (!statusOwnerJid || !viewerJid) return;
  if (!global.jamesStatusViewers[statusOwnerJid]) global.jamesStatusViewers[statusOwnerJid] = new Set();
  global.jamesStatusViewers[statusOwnerJid].add(viewerJid);
}

// helper to pretty time difference
function prettyTime(ms) {
  if (!ms) return 'unknown';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

// Save/Load caches (optional) — useful for persistent listdead across restarts

function saveGroupToolsCache() {
  try {
    const plain = {
      online: Object.entries(global.jamesOnlineCache || {}).map(([k,v])=>[k,v.lastSeen,v.online]),
      statusViewers: Object.entries(global.jamesStatusViewers || {}).map(([k, set]) => [k, [...set]])
    };
    fs.writeFileSync(CACHE_FILE, JSON.stringify(plain, null,2), 'utf8');
  } catch (e) { console.error('[group_tools] save cache failed', e); }
}
function loadGroupToolsCache() {
  try {
    if (!fs.existsSync(CACHE_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(CACHE_FILE,'utf8') || '{}');
    if (Array.isArray(raw.online)) {
      raw.online.forEach(([jid,lastSeen,online]) => {
        global.jamesOnlineCache[jid] = { lastSeen: lastSeen || 0, online: !!online, lastPresence:{} };
      });
    }
    if (Array.isArray(raw.statusViewers)) {
      raw.statusViewers.forEach(([owner,arr]) => {
        global.jamesStatusViewers[owner] = new Set(arr || []);
      });
    }
  } catch (e) { console.error('[group_tools] load cache failed', e); }
}
loadGroupToolsCache();
// --------- end helpers ----------
  try {
    if (fs.existsSync(AUTOSTATUS_FILE)) {
      const raw = fs.readFileSync(AUTOSTATUS_FILE, 'utf8') || '{}';
      const parsed = JSON.parse(raw);
      global.autostatusSettings = Object.assign(global.autostatusSettings, parsed);
    } else {
      fs.writeFileSync(AUTOSTATUS_FILE, JSON.stringify(global.autostatusSettings, null, 2), 'utf8');
    }
  } catch (e) {
    console.error('[autostatus] failed to load settings', e);
  }
}
function saveAutostatusSettings(){
  try {
    fs.writeFileSync(AUTOSTATUS_FILE, JSON.stringify(global.autostatusSettings, null, 2), 'utf8');
  } catch (e) {
    console.error('[autostatus] failed to save settings', e);
  }
}

loadAutostatusSettings();

// default settings
if (typeof global.autoblockSettings === 'undefined') {
  global.autoblockSettings = {
    enabled: false,                     // overall on/off
    mode: 'silent',                     // 'silent' | 'notify'
    whitelist: [],                      // array of phone numbers (digits only) to never block
    blockedCache: {}                    // runtime cache { '<jid>': timestamp } to avoid duplicates
  };
}

function loadAutoblockSettings() {
  try {
    if (fs.existsSync(AUTOBLOCK_FILE)) {
      const raw = fs.readFileSync(AUTOBLOCK_FILE, 'utf8') || '{}';
      const parsed = JSON.parse(raw);
      global.autoblockSettings = Object.assign(global.autoblockSettings, parsed);
    } else {
      fs.writeFileSync(AUTOBLOCK_FILE, JSON.stringify(global.autoblockSettings, null, 2), 'utf8');
    }
  } catch (e) {
    console.error('[autoblock] failed to load settings', e);
  }
}
function saveAutoblockSettings() {
  try {
    fs.writeFileSync(AUTOBLOCK_FILE, JSON.stringify(global.autoblockSettings, null, 2), 'utf8');
  } catch (e) {
    console.error('[autoblock] failed to save settings', e);
  }
}

// Helper: normalize phone string to digits-only
function normalizePhone(x) {
  if (!x) return '';
  return String(x).replace(/[^0-9]/g, '');
}

// Helper: is a jid owner-listed?
function isOwnerJid(jid) {
  try {
    const owners = (global.owner || []).map(v => normalizePhone(v));
    const phone = normalizePhone(String(jid || '').split('@')[0]);
    return owners.includes(phone);
  } catch (e) { return false; }
}

// Helper: do not block these jids
function isProtectedJid(jid) {
  if (!jid) return true;
  const phone = normalizePhone(jid.split('@')[0] || '');
  // never block owners, whitelist, or bot itself
  const botJid = (james && james.user && String(james.user.id || '')).split(':')[0] + '@s.whatsapp.net';
  if (jid === botJid) return true;
  if (isOwnerJid(jid)) return true;
  if ((global.autoblockSettings.whitelist || []).map(normalizePhone).includes(phone)) return true;
  return false;
}

// init load
loadAutoblockSettings();
// ---------- Auto Profile Picture (autopp) helper / init ----------
// Place this near other global initializations at the top of your file.


// ensure temp dir

if (!fs.existsSync(AUTOPP_TMP)) fs.mkdirSync(AUTOPP_TMP, { recursive: true });

if (typeof global.autopp === 'undefined') {
  global.autopp = {
    enabled: false,          // whether rotating is currently running
    intervalSec: 3600,      // default interval (seconds)
    images: [],             // array of { source: 'local'|'url', data: '<path or url>' }
    timerId: null,
    debug: false
  };
}

/**
 * Helper: fetch image buffer from either a local path or URL or quoted message buffer
 * Accepts:
 *  - { quotedMsg } to download via m.quoted.download() if provided by caller
 *  - or imagePathOrUrl string
 */
async function autopProfileFetchBuffer(james, imagePathOrUrl, quotedMsg) {
  // 1) If quotedMsg provided and has a download method in your base, try that first
  if (quotedMsg) {
    try {
      // your base has m.quoted.download() style in many places: try it if available
      if (typeof quotedMsg.download === 'function') {
        const buf = await quotedMsg.download();
        if (buf && buf.length) return Buffer.from(buf);
      }
      // also attempt using your downloadContentFromMessage helper if available
      if (typeof downloadContentFromMessage === 'function') {
        const stream = await downloadContentFromMessage(quotedMsg, 'image');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
        if (buffer.length) return buffer;
      }
    } catch (e) {
      if (global.autopp.debug) console.error('[autopp] quoted download error', e);
    }
  }

  // 2) If imagePathOrUrl is a local path and exists
  if (imagePathOrUrl && fs.existsSync(imagePathOrUrl)) {
    try {
      return fs.readFileSync(imagePathOrUrl);
    } catch (e) {
      if (global.autopp.debug) console.error('[autopp] read local failed', e);
    }
  }

  // 3) If it's a web URL -> fetch via axios
  if (imagePathOrUrl && /^https?:\/\//i.test(imagePathOrUrl)) {
    try {
      const resp = await axios.get(imagePathOrUrl, { responseType: 'arraybuffer', timeout: 20000 });
      return Buffer.from(resp.data);
    } catch (e) {
      if (global.autopp.debug) console.error('[autopp] fetch url failed', e.message || e);
    }
  }

  return null;
}

/**
 * Helper: set profile picture buffer for the bot
 * Tries a few fallbacks. Replace or adapt if your Baileys variant has a different method.
 */
async function autopProfileSet(james, buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) throw new Error('No buffer provided');

  // decode bot jid
  const botJid = (await james.decodeJid(james.user.id)).split(':')[0] + '@s.whatsapp.net';

  // 1) preferred method: many baileys versions implement updateProfilePicture
  try {
    if (typeof james.updateProfilePicture === 'function') {
      await james.updateProfilePicture(botJid, buffer);
      if (global.autopp.debug) console.log('[autopp] updated profile via updateProfilePicture');
      return true;
    }
  } catch (e) {
    if (global.autopp.debug) console.error('[autopp] updateProfilePicture failed', e);
  }

  // 2) another common pattern: send a "setProfilePicture" query via WABinary (less universal)
  try {
    // some forks accept this query shape; it's best-effort and may fail — catch silently
    await james.query({
      tag: 'iq', attrs: { to: 's.whatsapp.net', type: 'set', xmlns: 'w:profile:picture' },
      content: [{ tag: 'picture', attrs: {}, content: [{ tag: 'image', attrs: {} , content: buffer }] }]
    });
    if (global.autopp.debug) console.log('[autopp] updated via query fallback');
    return true;
  } catch (e) {
    if (global.autopp.debug) console.error('[autopp] query fallback failed', e);
  }

  // 3) As last fallback, attempt to upload file then call updateProfilePicture with url (some forks accept urls)
  try {
    if (typeof james.waUploadToServer === 'function') {
      // upload as image to WhatsApp servers and send updateProfilePicture with returned image
      const media = await james.waUploadToServer(buffer);
      if (media && media.url) {
        try {
          await james.updateProfilePicture(botJid, { url: media.url });
          if (global.autopp.debug) console.log('[autopp] updated via upload url fallback');
          return true;
        } catch (e) { if (global.autopp.debug) console.error('[autopp] upload-url update failed', e); }
      }
    }
  } catch (e) {
    if (global.autopp.debug) console.error('[autopp] waUploadToServer fallback failed', e);
  }

  throw new Error('All profile-update methods failed for this Baileys variant.');
}

/**
 * Core: pick random image from global.autopp.images and set it as profile
 */
async function autopProfileRunOnce(james) {
  if (!global.autopp.images || global.autopp.images.length === 0) {
    if (global.autopp.debug) console.log('[autopp] no images configured');
    return false;
  }

  const pick = global.autopp.images[Math.floor(Math.random() * global.autopp.images.length)];
  if (!pick) return false;

  // fetch buffer using either stored url or local path or by using the raw quoted data
  const buffer = await autopProfileFetchBuffer(james, pick.data, null);
  if (!buffer) {
    if (global.autopp.debug) console.log('[autopp] failed to fetch chosen image buffer');
    return false;
  }

  await autopProfileSet(james, buffer);
  return true;
}

/**
 * Start/stop the interval runner. Controlled by cases only (no auto start on connection).
 */
function autopProfileStart(james) {
  if (global.autopp.timerId) clearInterval(global.autopp.timerId);
  const intervalMs = (global.autopp.intervalSec || 3600) * 1000;
  global.autopp.timerId = setInterval(async () => {
    try {
      await autopProfileRunOnce(james);
    } catch (e) {
      console.error('[autopp] periodic change error', e);
    }
  }, intervalMs);
  global.autopp.enabled = true;
  if (global.autopp.debug) console.log('[autopp] started with interval', global.autopp.intervalSec);
}

function autopProfileStop() {
  if (global.autopp.timerId) {
    clearInterval(global.autopp.timerId);
    global.autopp.timerId = null;
  }
  global.autopp.enabled = false;
  if (global.autopp.debug) console.log('[autopp] stopped');
}
// ---------- antispam/antimedia helpers (top of file) ----------


// default objects
if (typeof global.antispamSettings === 'undefined') global.antispamSettings = {}; // per chat: { modeGroup:'off'|'on', modeDM:'off'|'on', threshold: 5, windowMs:60000, records:{} }
if (typeof global.antimediaSettings === 'undefined') global.antimediaSettings = {}; // per chat: { group:'off'|'on', dm:'off'|'on' }

function loadJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8') || '{}';
      return JSON.parse(raw);
    } else {
      fs.writeFileSync(filePath, JSON.stringify(fallback || {}, null, 2), 'utf8');
      return fallback || {};
    }
  } catch (e) {
    console.error(`[loadJsonSafe] error reading ${filePath}`, e);
    return fallback || {};
  }
}
function saveJsonSafe(filePath, obj) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf8');
  } catch (e) {
    console.error(`[saveJsonSafe] error writing ${filePath}`, e);
  }
}

// init load
global.antispamSettings = loadJsonSafe(ANTISPAM_FILE, global.antispamSettings);
global.antimediaSettings = loadJsonSafe(ANTIMEDIA_FILE, global.antimediaSettings);

// get per-chat antispam config (init default)
function getSpamConfig(chatId) {
  if (!global.antispamSettings[chatId]) {
    global.antispamSettings[chatId] = {
      modeGroup: 'off', // 'off'|'on'
      modeDM: 'off',    // 'off'|'on'
      threshold: 5,     // number messages allowed per window
      windowMs: 60000,  // window size in ms (60s)
      records: {}       // { jid: [timestamp, timestamp, ...] }
    };
    saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);
  }
  return global.antispamSettings[chatId];
}

function getAntimediaConfig(chatId) {
  if (!global.antimediaSettings[chatId]) {
    global.antimediaSettings[chatId] = { group: 'off', dm: 'off' };
    saveJsonSafe(ANTIMEDIA_FILE, global.antimediaSettings);
  }
  return global.antimediaSettings[chatId];
}

// utility: attempt to delete message robustly
async function tryDeleteMessage(conn, chatId, key) {
  try {
    // preferred new API shape
    if (typeof conn.sendMessage === 'function') {
      await conn.sendMessage(chatId, { delete: key });
      return true;
    }
  } catch (e) {
    // ignore and try fallback
    console.warn('[tryDeleteMessage] delete via sendMessage failed', e?.message || e);
  }
  try {
    // fallback: protocolMessage revoke
    const proto = {
      protocolMessage: {
        key,
        type: 0
      }
    };
    const waMsg = generateWAMessageFromContent(chatId, proto, { quoted: key });
    await conn.relayMessage(chatId, waMsg.message, { messageId: waMsg.key.id });
    return true;
  } catch (e2) {
    console.warn('[tryDeleteMessage] protocol revoke fallback failed', e2?.message || e2);
  }
  try {
    // final fallback: request to WhatsApp to delete (older versions)
    if (typeof conn.deleteMessage === 'function') {
      await conn.deleteMessage(chatId, key);
      return true;
    }
  } catch (e3) {
    console.warn('[tryDeleteMessage] final delete fallback failed', e3?.message || e3);
  }
  return false;
}

// helper: is a sender protected (owner/admin/bot)
async function isProtected(senderJid) {
  try {
    if (!senderJid) return true;
    // owner list
    const owners = (global.owner || []).map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
    if (owners.includes(senderJid)) return true;
    // bot id
    const botJid = (james && james.user && String(james.user.id || '')).split(':')[0] + '@s.whatsapp.net';
    if (botJid === senderJid) return true;
    // group admin checks must be done in runtime where group metadata is available (use isAdmins variable)
    return false;
  } catch (e) { return true; }
}
// ========== markStatusAsRead helper ==========
/**
 * Try multiple known Baileys functions to mark a status message as read.
 * Accepts: conn = james, key = message.key (object containing remoteJid, id, participant)
 */
async function markStatusAsRead(conn, key) {
  if (!conn || !key) return false;
  try {
    // Normalize key shape
    const remote = key.remoteJid || key.from || 'status@broadcast';
    const id = key.id || key.stanzaId || key.messageId || (key.key && key.key.id) || undefined;
    const participant = key.participant || key.key?.participant || key.author || undefined;

    // Try multiple method names/variations (most Baileys versions use sendReadReceipt or readMessages)
    const attempts = [];

    // 1) conn.sendReadReceipt(remoteJid, participant, messageId) - common form
    attempts.push(async () => {
      if (typeof conn.sendReadReceipt === 'function') {
        return await conn.sendReadReceipt(remote, participant || conn.user?.id, id);
      }
      throw new Error('sendReadReceipt not available');
    });

    // 2) conn.readMessages([ key ]) or conn.readMessages(remoteJid, [id]) - some variants
    attempts.push(async () => {
      if (typeof conn.readMessages === 'function') {
        // try array form
        if (Array.isArray(conn.readMessages)) throw new Error('readMessages exists but is not callable as expected');
        return await conn.readMessages([ { key } ]);
      }
      throw new Error('readMessages not available');
    });

    // 3) conn.sendPresenceUpdate('available', remoteJid) + sendReadReceipt alternative (best-effort)
    attempts.push(async () => {
      if (typeof conn.sendPresenceUpdate === 'function') {
        await conn.sendPresenceUpdate('available', remote);
        // some bailey forks require a follow-up sendReadReceipt
        if (typeof conn.sendReadReceipt === 'function') {
          return await conn.sendReadReceipt(remote, participant || conn.user?.id, id);
        }
        return true;
      }
      throw new Error('sendPresenceUpdate not available');
    });

    // 4) conn.relayMessage with protocolMessage type 0 (revoke-style read) - best-effort (non-destructive)
    const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');
    attempts.push(async () => {
      // try to craft a protocolMessage read receipt
      const proto = {
        protocolMessage: {
          key: { remoteJid: remote, id: id, participant },
          type: 0
        }
      };
      const waMsg = generateWAMessageFromContent(remote, proto, {});
      await conn.relayMessage(remote, waMsg.message, { messageId: waMsg.key.id });
      return true;
    });

    // Execute attempts in sequence until success
    for (const fn of attempts) {
      try {
        await Promise.race([fn(), new Promise((_,reject) => setTimeout(()=>reject(new Error('attempt timeout')), 8000))]);
        // success
        return true;
      } catch (e) {
        // log debug but continue
        // console.debug('[autostatus] attempt failed:', e.message || e);
        continue;
      }
    }
    return false;
  } catch (err) {
    console.error('[autostatus] markStatusAsRead error:', err);
    return false;
  }
}
// ---------- AntiSimp init (paste near top of file) ----------
if (typeof global.antisimp === 'undefined') {
  global.antisimp = { group: false, dm: false }; // toggles
  global.antisimpWords = [
    'love','lover','sexy','sex','nasty','hot','flirt','baby','babe','darling','kiss','loveu','imat','horny',
    'smut','fuck','naughty','romantic','relations','sext','i love you','i miss you'
  ];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  global._antisimpRegex = new RegExp('\\b(' + global.antisimpWords.map(esc).join('|') + ')\\b', 'i');
  // turn on to see debugging output in console
  global.antisimpDebug = false;
}
// ---------- AntiSimp handler ----------
async function antiSimpHandler(james, m, opts = {}) {
  try {
    const { from, isGroup, isBotAdmins, isOwner, reply } = opts;

    // Build text to check from many shapes
    const textCandidates = [];
    if (typeof m.text === 'string') textCandidates.push(m.text);
    if (m.message) {
      // conversation / extendedText / image/video captions
      const conv = m.message.conversation; if (conv) textCandidates.push(conv);
      const ext = m.message.extendedTextMessage?.text; if (ext) textCandidates.push(ext);
      const cap = m.message.imageMessage?.caption || m.message.videoMessage?.caption || m.message.documentMessage?.caption; if (cap) textCandidates.push(cap);
    }
    // fallback to 'body' variable if you use it
    if (typeof body === 'string' && body) textCandidates.push(body);

    const bodyText = textCandidates.find(t => typeof t === 'string' && t.trim()) || '';

    if (!bodyText) {
      if (global.antisimpDebug) console.log('[antisimp] no text to check');
      return;
    }

    // skip checks for owner and bot
    const sender = m.sender || (m.key && m.key.participant) || '';
    if (!sender) return;
    if (isOwner) { if (global.antisimpDebug) console.log('[antisimp] skip owner'); return; }

    // do regex test
    if (!global._antisimpRegex.test(bodyText)) {
      if (global.antisimpDebug) console.log('[antisimp] no match:', bodyText);
      return;
    }
    if (global.antisimpDebug) console.log('[antisimp] match:', bodyText);

    // build mention
    const mention = [sender];

    // Group case
    if (isGroup) {
      if (!global.antisimp.group) return;
      // if bot admin -> attempt delete
      if (isBotAdmins) {
        try {
          // Preferred: try delete via protocol message
          try {
            await james.relayMessage(from, {
              protocolMessage: {
                key: m.key,
                type: 0
              }
            }, { messageId: generateMessageID() });
          } catch (e1) {
            // Fallback: attempt send delete object (some forks)
            try {
              await james.sendMessage(from, { delete: m.key });
            } catch (e2) {
              // last resort: use delete API if available
              if (typeof james.deleteMessage === 'function') {
                await james.deleteMessage(from, { id: m.key.id, remoteJid: from, fromMe: false }).catch(()=>null);
              } else throw e2;
            }
          }

          // notify group
          const txt = `*ANTI-SIMP* — Removed message from *@${sender.split('@')[0]}* containing prohibited words.`;
          await james.sendMessage(from, { text: txt, mentions: mention });

        } catch (delErr) {
          console.error('[antisimp] delete failed', delErr);
          await james.sendMessage(from, { text: `*ANTI-SIMP DETECTED* — @${sender.split('@')[0]}\nDetected prohibited words but I failed to delete it (check bot admin rights).`, mentions: mention });
        }
      } else {
        // bot not admin -> warn
        await james.sendMessage(from, { text: `*SIMP DETECTED*\n@${sender.split('@')[0]} sent a message containing prohibited words. I am not admin so I couldn't delete it.`, mentions: mention });
      }
      return;
    }

    // DM case
    if (!isGroup) {
      if (!global.antisimp.dm) return;
      await james.sendMessage(from, { text: `*SIMP DETECTED (DM)*\n@${sender.split('@')[0]} sent a message with prohibited words. Please keep it respectful.`, mentions: mention });
      return;
    }

  } catch (e) {
    console.error('[antiSimpHandler] error', e);
  }
}
// ------------- Antilink helpers (paste near top, once) -------------


if (typeof global.antiLinkSettings === 'undefined') {
  global.antiLinkSettings = {}; // shape: { [chatId]: { mode: 'off'|'warn'|'delete'|'kick', threshold: 3, warns: { '<userJid>': count } } }
}

// Load on startup
function loadAntiLinkSettings() {
  try {
    if (fs.existsSync(ANTILINK_FILE)) {
      const raw = fs.readFileSync(ANTILINK_FILE, 'utf8') || '{}';
      global.antiLinkSettings = JSON.parse(raw);
    } else {
      fs.writeFileSync(ANTILINK_FILE, JSON.stringify(global.antiLinkSettings, null, 2), 'utf8');
    }
  } catch (e) {
    console.error('[antilink] load failed', e);
    global.antiLinkSettings = {};
  }
}
function saveAntiLinkSettings() {
  try {
    fs.writeFileSync(ANTILINK_FILE, JSON.stringify(global.antiLinkSettings, null, 2), 'utf8');
  } catch (e) {
    console.error('[antilink] save failed', e);
  }
}

// get or init chat config
function getAntiConfig(chatId) {
  if (!global.antiLinkSettings[chatId]) {
    global.antiLinkSettings[chatId] = { mode: 'off', threshold: 3, warns: {} };
  }
  return global.antiLinkSettings[chatId];
}

// reset warns for a chat if you want (helper)
function resetWarns(chatId) {
  const cfg = getAntiConfig(chatId);
  cfg.warns = {};
  saveAntiLinkSettings();
}

loadAntiLinkSettings();
// ------------- end antlink helpers -------------

// ════════════════════════════════════════════════════════
// ── MUTE SYSTEM — delete messages from muted WA users ──
// ════════════════════════════════════════════════════════
// Structure: { "<groupJid>": ["<userJid>", ...] }
if (typeof global.mutedUsers === 'undefined') global.mutedUsers = {};

function loadMutedUsers() {
  try {
    if (fs.existsSync(MUTE_FILE)) {
      global.mutedUsers = JSON.parse(fs.readFileSync(MUTE_FILE, 'utf8') || '{}');
    } else {
      fs.writeFileSync(MUTE_FILE, JSON.stringify({}, null, 2), 'utf8');
    }
  } catch (e) {
    console.error('[mute] load failed', e);
    global.mutedUsers = {};
  }
}
function saveMutedUsers() {
  try {
    fs.writeFileSync(MUTE_FILE, JSON.stringify(global.mutedUsers, null, 2), 'utf8');
  } catch (e) {
    console.error('[mute] save failed', e);
  }
}
function isMuted(groupJid, userJid) {
  if (!groupJid || !userJid) return false;
  return (global.mutedUsers[groupJid] || []).includes(userJid);
}
function muteUser(groupJid, userJid) {
  if (!groupJid || !userJid) return;
  if (!global.mutedUsers[groupJid]) global.mutedUsers[groupJid] = [];
  if (!global.mutedUsers[groupJid].includes(userJid)) {
    global.mutedUsers[groupJid].push(userJid);
    saveMutedUsers();
  }
}
function unmuteUser(groupJid, userJid) {
  if (!groupJid || !userJid) return;
  if (!global.mutedUsers[groupJid]) return;
  global.mutedUsers[groupJid] = global.mutedUsers[groupJid].filter(j => j !== userJid);
  if (global.mutedUsers[groupJid].length === 0) delete global.mutedUsers[groupJid];
  saveMutedUsers();
}
loadMutedUsers();
// ── end mute helpers ──
// ------------- Antilink runtime check (paste BEFORE switch(command)) -------------
// ========== Autostatus runtime - place where messages are processed ==========
try {
  // Only run when autostatus is enabled
  if (global.autostatusSettings && global.autostatusSettings.enabled) {
    // incoming status messages have remoteJid === 'status@broadcast'
    // in your existing handler you have `let mek = chatUpdate.messages[0];`
    // so here `m` is your normalized message object like in your base.
    // We'll react only for status messages that Baileys exposed.
    const isStatusMessage = m?.key?.remoteJid === 'status@broadcast' || (m?.chat === 'status@broadcast');
    if (isStatusMessage) {
      // optionally filter to specific owners in settings
      const onlyFrom = Array.isArray(global.autostatusSettings.onlyFrom) ? global.autostatusSettings.onlyFrom : [];
      const fromJid = m.key?.participant || m.key?.fromMe ? (m.key?.participant || m.sender) : m.key?.participant;
      if (onlyFrom.length > 0) {
        // normalize both and compare
        const norm = jid => String(jid || '').split('@')[0];
        const ok = onlyFrom.some(s => norm(s) === norm(fromJid));
        if (!ok) {
          // not in allowed list -> skip
        } else {
          // attempt mark read
          (async () => {
            try { await markStatusAsRead(james, m.key); } catch(e){ console.error('[autostatus] mark read failed', e); }
          })();
        }
      } else {
        // no filter => try mark read for all statuses
        (async () => {
          try { await markStatusAsRead(james, m.key); } catch(e){ console.error('[autostatus] mark read failed', e); }
        })();
      }
    }
  }
} catch (e) {
  console.error('[autostatus watcher] unexpected', e);
}
try {
  // only run for groups
  if (m?.isGroup) {
    const cfg = getAntiConfig(from);
    if (cfg.mode && cfg.mode !== 'off') {
      // ignore messages from groups owner/admins or from bot itself
      const sender = m.sender || (m.key && m.key.participant) || '';
      const isFromOwner = isOwner; // your isOwner boolean variable (true if sender is owner)
      const isGroupAdmin = isAdmins; // your isAdmins boolean in base
      const isBotAdmin = isBotAdmins; // your isBotAdmins boolean in base

      // ignore owner, group admins and bot itself
      if (isFromOwner || isGroupAdmin || sender === (await james.decodeJid(james.user.id)).split(':')[0] + '@s.whatsapp.net') {
        // do nothing
      } else {
        // detect link or invite
        const textToCheck = (m.text || m.message?.conversation || m.message?.extendedTextMessage?.text || '') + '';
        let hasLink = /(?:https?:\/\/|www\.|chat\.whatsapp\.com\/|t\.me\/|telegram\.me\/|\.com\/\S+)/i.test(textToCheck);
        // Also check if message has a "url" entity inside buttons/list etc - check for message object shapes
        const protoMsg = m.message || {};
        try {
          // check if an external url field exists in message object
          const jsonStr = JSON.stringify(protoMsg);
          if (!hasLink && /chat\.whatsapp\.com\//i.test(jsonStr)) { hasLink = true; }
        } catch(e){}

        if (hasLink) {
          // perform according to cfg.mode
          try {
            // If mode is delete -> delete the message for everyone (bot must be admin)
            if (cfg.mode === 'delete') {
              if (!isBotAdmin) {
                // can't delete; inform group admins
                await james.sendMessage(from, { text: `⚠️ I need admin to delete links.` }, { quoted: m });
              } else {
                // delete for everyone
                try {
                  await james.sendMessage(from, { delete: m.key });
                } catch (e) {
                  // fallback: try relay revoke style
                  try {
                    await james.sendMessage(from, { protocolMessage: { key: m.key, type: 0 }});
                  } catch(e2){}
                }
              }
            }

            // If mode is warn -> increment warn count and maybe escalate
            if (cfg.mode === 'warn' || cfg.mode === 'kick') {
              const uid = sender;
              cfg.warns = cfg.warns || {};
              cfg.warns[uid] = (cfg.warns[uid] || 0) + 1;
              saveAntiLinkSettings();

              // send warn message
              const warnMsg = `⚠️ AntiLink: <@${uid.split('@')[0]}> posted a link.\nWarning ${cfg.warns[uid]} / ${cfg.threshold}`;
              try {
                await james.sendMessage(from, { text: warnMsg, mentions: [uid] });
              } catch(e){}

              // if threshold reached -> escalate
              if (cfg.warns[uid] >= (cfg.threshold || 3)) {
                // reset warn for that user
                cfg.warns[uid] = 0;
                saveAntiLinkSettings();

                if (cfg.mode === 'kick') {
                  // kick flow requires bot admin
                  if (!isBotAdmin) {
                    await james.sendMessage(from, { text: `⚠️ I need to be group admin to kick members on threshold.` }, { quoted: m });
                  } else {
                    try {
                      await james.groupParticipantsUpdate(from, [uid], 'remove');
                      await james.sendMessage(from, { text: `✅ <@${uid.split('@')[0]}> has been removed for repeated anti-link.` , mentions: [uid]});
                    } catch (e) {
                      console.error('[antilink] kick failed', e);
                      await james.sendMessage(from, { text: `❌ Failed to remove <@${uid.split('@')[0]}>. Make sure I have permission.`}, { quoted: m });
                    }
                  }
                } else if (cfg.mode === 'warn') {
                  // if in warn mode and threshold reached - delete message if possible
                  if (isBotAdmin) {
                    try { await james.sendMessage(from, { delete: m.key }); } catch (e) {}
                  }
                }
              }
            } // end warn/kick

          } catch (eInner) {
            console.error('[antilink] handler error', eInner);
          } // end try escalate
        } // end if hasLink
      } // end else not owner/admin
    } // end if enabled
  }
} catch (eAll) {
  console.error('[antilink runtime] unexpected', eAll);
}
// ------------- end antlink runtime check -------------
// helper: safe backup
function backupFile(p) {
  try {
    if (fs.existsSync(p)) {
      const bak = p + '.bak.' + Date.now();
      fs.copyFileSync(p, bak);
      console.warn(`[BOOT] Backed up ${p} -> ${bak}`);
      return bak;
    }
  } catch (e) { console.error('[BOOT] backupFile failed', e); }
  return null;
}
// ========== Autoreply system — custom trigger/response pairs ==========

const AUTOREPLY_FILE = path.join(__dirname, 'autoreply.json');

if (typeof global.autoreplySettings === 'undefined') {
  global.autoreplySettings = {
    enabled: false,
    pairs: []  // [{trigger: string, response: string}]
  };
}

function loadAutoreplySettings() {
  try {
    if (fs.existsSync(AUTOREPLY_FILE)) {
      const raw = fs.readFileSync(AUTOREPLY_FILE, 'utf8') || '{}';
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        global.autoreplySettings.enabled = !!parsed.enabled;
        global.autoreplySettings.pairs = Array.isArray(parsed.pairs) ? parsed.pairs : [];
      }
    } else {
      fs.writeFileSync(AUTOREPLY_FILE, JSON.stringify(global.autoreplySettings, null, 2), 'utf8');
    }
  } catch (e) {}
}

function saveAutoreplySettings() {
  try {
    fs.writeFileSync(AUTOREPLY_FILE, JSON.stringify(global.autoreplySettings, null, 2), 'utf8');
  } catch (e) {}
}

loadAutoreplySettings();

// ── Autoreply runtime: check every message against trigger list ──────────────
try {
  if (global.autoreplySettings && global.autoreplySettings.enabled && body && !m.key.fromMe && !isOwner) {
    const bodyLower = body.trim().toLowerCase();
    const pairs = global.autoreplySettings.pairs || [];
    for (const pair of pairs) {
      if (!pair.trigger || !pair.response) continue;
      const trig = pair.trigger.trim().toLowerCase();
      if (bodyLower === trig || bodyLower.includes(trig)) {
        try {
          await james.sendMessage(m.chat, { text: pair.response }, { quoted: m });
        } catch (e) {}
        break;
      }
    }
  }
} catch (eAutoAll) {}
// helper: attempt to clean non-JSON syntax from a JSON-like file (strip comments, =, ;, trailing commas)
function cleanJsonLike(src) {
  // remove block comments /* ... */
  let s = src.replace(/\/\*[\s\S]*?\*\//g, '');
  // remove line comments //
  s = s.replace(/(^|[^\\:])\/\/.*$/gm, (m, p1) => p1);
  // remove trailing semicolons after values (e.g. "key": "val";)
  s = s.replace(/;(?=\s*[\}\]])/g, '');
  // remove stray equals (e.g. "key": = "val")
  s = s.replace(/=\s*/g, '');
  // fix single quotes -> double quotes for property values (best-effort)
  s = s.replace(/'([^']*)'/g, (m, g1) => {
    // if already valid json string, keep
    if (/^".*"$/.test(m)) return m;
    // escape any double quotes inside g1
    return JSON.stringify(g1);
  });
  // remove trailing commas before closing } or ]
  s = s.replace(/,(\s*[\}\]])/g, '$1');
  return s;
}

// loader function

function loadSettings() {
  let settings = {};

  // 1) Prefer settings.js (module)
  try {
    if (fs.existsSync(SETTINGS_JS)) {
      try {
        // clear cache to ensure fresh load on restart/hot-reload
        try { delete require.cache[require.resolve(SETTINGS_JS)]; } catch (e) {}
        const loaded = require(SETTINGS_JS);
        // If settings.js exported an object
        if (loaded && typeof loaded === 'object' && !Array.isArray(loaded)) {
          settings = Object.assign({}, loaded);
          // copy exported keys to globals if not present
          Object.keys(settings).forEach(k => {
            if (typeof global[k] === 'undefined') global[k] = settings[k];
          });
          console.log('[BOOT] Loaded settings from settings.js (export object).');
          global.settingsSource = 'settings.js (export)';
          global.settings = settings;
          return settings;
        } else {
          // maybe settings.js sets globals directly
          console.log('[BOOT] settings.js executed (no exported object). Checking globals.');
          // gather likely keys that may have been set by settings.js (fallback)
          settings = {};
          for (const name of Object.keys(global)) {
            // avoid copying Node internals; pick reasonable names: small heuristic
            if (['owner','botName','prefix','apiKey','footer','ownerNumber','sessionName'].includes(name)) {
              settings[name] = global[name];
            }
          }
          global.settingsSource = 'settings.js (globals)';
          global.settings = settings;
          return settings;
        }
      } catch (err) {
        console.error('[BOOT] Failed to require settings.js — falling back to JSON. Error:', err && err.message || err);
        // continue to JSON fallback
      }
    }
  } catch (e) {
    console.error('[BOOT] settings.js existence check failed', e);
  }

  // 2) Fallback to settings.json (if exists)
  try {
    if (fs.existsSync(SETTINGS_JSON)) {
      let raw = fs.readFileSync(SETTINGS_JSON, 'utf8');
      try {
        settings = JSON.parse(raw);
        console.log('[BOOT] Loaded settings from settings.json (valid JSON).');
        global.settingsSource = 'settings.json';
        global.settings = settings;
        return settings;
      } catch (errJson) {
        // try to auto-clean and parse
        console.warn('[BOOT] settings.json parse error, attempting auto-clean. Error:', errJson.message || errJson);
        const bak = backupFile(SETTINGS_JSON);
        try {
          const cleaned = cleanJsonLike(raw);
          settings = JSON.parse(cleaned);
          // overwrite with cleaned JSON (safe)
          fs.writeFileSync(SETTINGS_JSON, JSON.stringify(settings, null, 2), 'utf8');
          console.log('[BOOT] Cleaned and wrote back settings.json (original backed up):', bak);
          global.settingsSource = 'settings.json (cleaned)';
          global.settings = settings;
          return settings;
        } catch (errClean) {
          console.error('[BOOT] Failed to auto-clean settings.json. Restoring backup if any. Error:', errClean);
          // restore backup if parse failed (we already backed up original)
          if (bak) {
            try { fs.copyFileSync(bak, SETTINGS_JSON); console.log('[BOOT] Restored original settings.json from backup.'); } catch (e) {}
          }
        }
      }
    }
  } catch (e) {
    console.error('[BOOT] Failed reading settings.json fallback', e);
  }

  // 3) No settings found — create safe defaults (no JSON for settings required)
  console.warn('[BOOT] No usable settings.js or valid settings.json found. Using default empty settings object.');
  settings = {};
  global.settingsSource = 'defaults';
  global.settings = settings;
  return settings;
}

// run loader now
try {
  const s = loadSettings();
  // expose convenient aliases
  global.settings = global.settings || s || {};
  // expose common keys individually for legacy code if they exist
  if (global.settings && typeof global.settings === 'object') {
    Object.keys(global.settings).forEach(k => {
      if (typeof global[k] === 'undefined') global[k] = global.settings[k];
    });
  }
} catch (e) {
  console.error('[BOOT] Unexpected error loading settings', e);
  global.settings = {};
}

// ensure connectedUsers persistence path exists and helper functions
const connectedUsersFilePath = path.join(__dirname, 'connected_users.json');
global.connectedUsersFilePath = connectedUsersFilePath;
if (typeof global.connectedUsers === 'undefined') global.connectedUsers = {};

// loadConnectedUsers safe function (no crash)
function loadConnectedUsersSafe() {
  try {
    if (fs.existsSync(global.connectedUsersFilePath)) {
      const raw = fs.readFileSync(global.connectedUsersFilePath, 'utf8');
      try {
        global.connectedUsers = JSON.parse(raw || '{}');
      } catch(e) {
        console.warn('[BOOT] connected_users.json invalid JSON — backing up and resetting');
        backupFile(global.connectedUsersFilePath);
        global.connectedUsers = {};
        fs.writeFileSync(global.connectedUsersFilePath, JSON.stringify(global.connectedUsers, null, 2), 'utf8');
      }
    } else {
      fs.writeFileSync(global.connectedUsersFilePath, JSON.stringify({}), 'utf8');
      global.connectedUsers = {};
    }
  } catch (e) {
    console.error('[BOOT] loadConnectedUsersSafe failed', e);
    global.connectedUsers = {};
  }
}
loadConnectedUsersSafe();

function saveConnectedUsersSafe() {
  try {
    fs.writeFileSync(global.connectedUsersFilePath, JSON.stringify(global.connectedUsers || {}, null, 2), 'utf8');
  } catch (e) {
    console.error('[BOOT] saveConnectedUsersSafe failed', e);
  }
}
// expose if not defined
if (typeof saveConnectedUsers !== 'function') global.saveConnectedUsers = saveConnectedUsersSafe;

console.log('[BOOT] Settings loader finished. Source:', global.settingsSource);

const loli = {
  key: {
    fromMe: false,
    participant: "13135550002@s.whatsapp.net",
    remoteJid: "status@broadcast"
  },
  message: {
    orderMessage: {
      orderId: "2009",
      thumbnail: thumb,
      itemCount: "9741",
      status: "INQUIRY",
      surface: "CATALOG",
      message: `Sender : @${m.sender.split('@')[0]}\nCommand : ${command}`,
      token: "AR6xBKbXZn0Xwmu76Ksyd7rnxI+Rx87HfinVlW4lwXa6JA=="
    }
  },
  contextInfo: {
    mentionedJid: ["120363369514105242@s.whatsapp.net"],
    forwardingScore: 999,
    isForwarded: true,
  }
}
//========================================================\\
// ---------- Settings & paths bootstrap (paste at top of your main file) ----------

// ensure both names are defined (some code used SETTING_FILE vs SETTINGS_FILE)
// ---------- antispam + antimedia runtime (paste BEFORE switch) ----------
try {
  // normalize basics
  const chatId = from;
  const sender = m.sender || (m.key && m.key.participant) || '';
  const cfgSpam = getSpamConfig(chatId);
  const cfgMedia = getAntimediaConfig(chatId);

  // determine whether this is group or dm
  const isGroupMsg = !!isGroup;
  const spamModeActive = (isGroupMsg && cfgSpam.modeGroup === 'on') || (!isGroupMsg && cfgSpam.modeDM === 'on');
  const mediaModeActive = (isGroupMsg && cfgMedia.group === 'on') || (!isGroupMsg && cfgMedia.dm === 'on');

  // always ignore owners & admins & bot
  const senderIsProtected = await isProtected(sender) || isOwner || isAdmins || isBotAdmins;
  if (senderIsProtected) {
    // reset spam records for owner/admin if desired (not necessary)
  } else {
    // ---------- ANTISPAM ----------
    if (spamModeActive) {
      try {
        const now = Date.now();
        // keep timestamps array per sender
        cfgSpam.records = cfgSpam.records || {};
        cfgSpam.records[sender] = cfgSpam.records[sender] || [];
        // purge old timestamps outside window
        cfgSpam.records[sender] = cfgSpam.records[sender].filter(ts => now - ts <= (cfgSpam.windowMs || 60000));
        // add current
        cfgSpam.records[sender].push(now);
        // persist occasionally (only when counts change)
        saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);

        // evaluate
        const count = cfgSpam.records[sender].length || 0;
        if (count > (cfgSpam.threshold || 5)) {
          // action: delete offending message and warn (only if bot is admin)
          try {
            let deleted = false;
            if (isBotAdmins) {
              deleted = await tryDeleteMessage(james, chatId, m.key);
            }
            if (deleted) {
              try { await james.sendMessage(chatId, { text: `⚠️ *AntiSpam:* @${sender.split('@')[0]} messages deleted (spam).`, mentions: [sender] }); }
              catch (e) {}
            } else {
              try { await james.sendMessage(chatId, { text: `⚠️ *AntiSpam* detected spam from @${sender.split('@')[0]}.${isBotAdmins ? '' : ' (make me admin to delete)'}`, mentions: [sender] }); }
              catch (e) {}
            }
            // optionally escalate: remove user (requires isBotAdmins)
            // if escalation wanted, you can implement here.
            // clear records for this user to avoid repeated immediate deletes
            cfgSpam.records[sender] = [];
            saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);
          } catch (e) {
            console.error('[antispam] action error', e);
          }
        }
      } catch (e) { console.error('[antispam] runtime error', e); }
    }

    // ---------- ANTIMEDIA ----------
    if (mediaModeActive) {
      try {
        // detect media types
        const mime = (m.msg && (m.msg.mimetype || m.msg.mediaType)) || (m.mtype || '') || '';
        // shapes: m.message.imageMessage, videoMessage, stickerMessage, documentMessage, audioMessage
        const hasImage = !!m.message?.imageMessage || /image\/.*/i.test(mime);
        const hasVideo = !!m.message?.videoMessage || /video\/.*/i.test(mime);
        const hasSticker = !!m.message?.stickerMessage;
        const hasAudio = !!m.message?.audioMessage || /audio\/.*/i.test(mime);
        const hasDocument = !!m.message?.documentMessage;
        const hasAnyMedia = hasImage || hasVideo || hasSticker || hasAudio || hasDocument;

        if (hasAnyMedia) {
          // delete and notify — only if bot is admin
          try {
            let didDelete = false;
            if (isBotAdmins) {
              didDelete = await tryDeleteMessage(james, chatId, m.key);
            }
            if (didDelete) {
              try { await james.sendMessage(chatId, { text: `⛔ *AntiMedia:* Media from @${sender.split('@')[0]} removed.`, mentions: [sender] }); }
              catch (e) {}
            } else {
              try { await james.sendMessage(chatId, { text: `⛔ *AntiMedia* detected media from @${sender.split('@')[0]}.${isBotAdmins ? '' : ' (make me admin to delete)'}`, mentions: [sender] }); }
              catch (e) {}
            }
          } catch (e) {}
        }
      } catch (e) { console.error('[antimedia] runtime error', e); }
    }
  }
} catch (watchErr) {
  console.error('[antispam/antimedia watcher] unexpected', watchErr);
}
// ---------- end watcher ----------

if (typeof global.autoread_gc === 'undefined' || typeof global.autoread_dm === 'undefined') {
  // default values
  global.autoread_gc = false;
  global.autoread_dm = false;
}

// load persisted settings if present
try {
  if (fs.existsSync(SETTINGS_FILE)) {
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw || '{}');
    if (typeof parsed.autoread_gc === 'boolean') global.autoread_gc = parsed.autoread_gc;
    if (typeof parsed.autoread_dm === 'boolean') global.autoread_dm = parsed.autoread_dm;
  } else {
    // save defaults file
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({
      autoread_gc: global.autoread_gc,
      autoread_dm: global.autoread_dm
    }, null, 2));
  }
} catch (e) {
  console.error('Failed to load/save bot_settings.json', e);
}
function saveSettings() {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({
      autoread_gc: Boolean(global.autoread_gc),
      autoread_dm: Boolean(global.autoread_dm)
    }, null, 2));
  } catch (e) { console.error('Failed to save settings', e); }
}
// ---------- end settings loader ----------
// ---------- Auto-read runner (put near top of handler so it runs for every message) ----------
try {
  // skip if message is from bot itself
  if (m && m.key && !m.key.fromMe) {
    // group auto-read
    if (global.autoread_gc && m.isGroup) {
      (async () => {
        try {
          // Try multiple read APIs (some Baileys versions differ)
          if (typeof james.readMessages === 'function') {
            await james.readMessages([m.key]).catch(()=>{});
          } else if (typeof james.sendReadReceipt === 'function') {
            // sendReadReceipt(remoteJid, participant, messageIds)
            const participant = m.key.participant || m.sender || undefined;
            await james.sendReadReceipt(m.chat, participant, [m.key.id]).catch(()=>{});
          } else if (typeof james.sendReadStatus === 'function') {
            await james.sendReadStatus(m.chat, m.key).catch(()=>{});
          } else {
            // fallback: try to send presence update to mimic 'reading'
            if (typeof james.sendPresenceUpdate === 'function') {
              await james.sendPresenceUpdate('composing', m.chat).catch(()=>{});
              await new Promise(r => setTimeout(r, 500));
              await james.sendPresenceUpdate('paused', m.chat).catch(()=>{});
            }
          }
        } catch (e) {
          console.error('autoread_gc error', e);
        }
      })();
    }

    // dm auto-read (private chats)
    if (global.autoread_dm && !m.isGroup) {
      (async () => {
        try {
          if (typeof james.readMessages === 'function') {
            await james.readMessages([m.key]).catch(()=>{});
          } else if (typeof james.sendReadReceipt === 'function') {
            const participant = m.key.participant || m.sender || undefined;
            await james.sendReadReceipt(m.chat, participant, [m.key.id]).catch(()=>{});
          } else if (typeof james.sendReadStatus === 'function') {
            await james.sendReadStatus(m.chat, m.key).catch(()=>{});
          } else {
            if (typeof james.sendPresenceUpdate === 'function') {
              await james.sendPresenceUpdate('composing', m.chat).catch(()=>{});
              await new Promise(r => setTimeout(r, 500));
              await james.sendPresenceUpdate('paused', m.chat).catch(()=>{});
            }
          }
        } catch (e) {
          console.error('autoread_dm error', e);
        }
      })();
    }
  }
} catch (err) {
  console.error('auto-read runner top error', err);
}
// ---------- end auto-read runner ----------
// ---------- AutoReact listener (put after you calculate m, from, isGroup, etc.) ----------
try {
  // initialize flags if missing
  if (typeof global.autoReact_dm === 'undefined') global.autoReact_dm = false;
  if (typeof global.autoReact_group === 'undefined') global.autoReact_group = false;

  // emojis pool (customize)
  const reactEmojis = ['😁','🔥','😈','❤️','🤡','😎','🤖','💀','🤨','😄','⚡','👑','🗿','😱','👍','👌'];

  // only process real messages with keys
  if (m && m.key && !m.key.fromMe) {
    // do not react to status, protocol messages or notifications
    const isProtocol = m.mtype === 'protocolMessage' || m.message && m.message.protocolMessage;
    if (isProtocol) {
      // skip
    } else {
      // DM (private chat)
      if (!m.isGroup && global.autoReact_dm) {
        try {
          const emoji = reactEmojis[Math.floor(Math.random() * reactEmojis.length)];
          if (typeof james.sendMessage === 'function') {
            await james.sendMessage(m.chat, { react: { text: emoji, key: m.key } });
          }
        } catch (e) {
          console.error('autoReact_dm error', e);
        }
      }

      // GROUP
      if (m.isGroup && global.autoReact_group) {
        try {
          const emoji = reactEmojis[Math.floor(Math.random() * reactEmojis.length)];
          if (typeof james.sendMessage === 'function') {
            await james.sendMessage(m.chat, { react: { text: emoji, key: m.key } });
          }
        } catch (e) {
          console.error('autoReact_group error', e);
        }
      }
    }
  }
} catch (errAutoReact) {
  console.error('AutoReact listener top error', errAutoReact);
}
// ---------- end AutoReact ----------
// ---------- Presence & simple auto-actions ----------
try {
  // ensure globals exist and are boolean
  if (typeof global.autoRecording === 'undefined') global.autoRecording = false;
  if (typeof global.autoTyping === 'undefined') global.autoTyping = false;
  if (typeof global.autorecordtype === 'undefined') global.autorecordtype = false;
  if (typeof global.autoswview === 'undefined') global.autoswview = false;

  // send presence updates according to flags (single call each message)
  if (global.autorecordtype) {
    // choose randomly between 'recording' and 'composing'
    const modes = ['recording', 'composing'];
    const pick = modes[Math.floor(Math.random() * modes.length)];
    if (typeof james.sendPresenceUpdate === 'function') {
      try { await james.sendPresenceUpdate(pick, from); } catch (e) { console.error('presence err', e); }
    }
  } else {
    if (global.autoRecording) {
      if (typeof james.sendPresenceUpdate === 'function') {
        try { await james.sendPresenceUpdate('recording', from); } catch (e) { console.error('presence err', e); }
      }
    }
    if (global.autoTyping) {
      if (typeof james.sendPresenceUpdate === 'function') {
        try { await james.sendPresenceUpdate('composing', from); } catch (e) { console.error('presence err', e); }
      }
    }
  }
// ------------- Autoblock runtime watcher (paste BEFORE switch) -------------
try {
  // only consider direct messages (not groups), and only if enabled
  if (!m?.isGroup && global.autoblockSettings && global.autoblockSettings.enabled) {
    const senderJid = m.sender || (m.key && m.key.participant) || '';
    // safety: if protected, ignore
    if (isProtectedJid(senderJid)) {
      // do nothing for owners/whitelist/bot
    } else {
      // avoid blocking same jid repeatedly within short time (cache 60s)
      const last = global.autoblockSettings.blockedCache[senderJid] || 0;
      const now = Date.now();
      if (now - last < 60 * 1000) {
        // recently processed — skip
      } else {
        // mark processed now
        global.autoblockSettings.blockedCache[senderJid] = now;
        // perform block based on mode
        (async () => {
          try {
            const mode = (global.autoblockSettings.mode || 'silent').toLowerCase();
            // notify then block, or silent block
            if (mode === 'notify') {
              try {
                // non-spam short notification; do not await too long
                await james.sendMessage(senderJid, { text: `You have been blocked by this bot (auto-block).` });
              } catch (e) {
                // ignore send errors (user may have privacy settings)
              }
            }
            // perform block; Baileys exposes updateBlockStatus(jid, action)
            try {
              if (typeof james.updateBlockStatus === 'function') {
                await james.updateBlockStatus(senderJid, 'block');
              } else if (typeof james.updateBlockStatus === 'undefined' && typeof james.contactBlock === 'function') {
                // older wrappers sometimes expose contactBlock
                await james.contactBlock(senderJid);
              } else {
                // fallback: try to call relay/protocol (best-effort)
                console.warn('[autoblock] no known block function on james. Skipping actual block — implement james.updateBlockStatus');
              }
            } catch (e) {
              console.error('[autoblock] block call failed', e?.message || e);
            }
          } catch (eRun) {
            console.error('[autoblock runtime] inner error', eRun);
          }
        })();
      }
    }
  }
} catch (e) {
  console.error('[autoblock watcher] unexpected error', e);
}
// ------------- end watcher -------------
  // simple auto status view toggle (if enabled, you may implement view logic elsewhere)
  // autoswview flag is available for other handlers you might add

  // Example group mention reaction (replace number with the one you want)
  if (m.isGroup) {
    // check for mention of specific number (normalize to without + or spaces)
    const mentionNumber = '254704955033'; // change if needed
    if (body && body.includes(`@${mentionNumber}`)) {
      // only call reaction if function exists
      if (typeof reaction === 'function') {
        try { reaction(m.chat, "❓"); } catch (e) { console.error('reaction error', e); }
      } else {
        // fallback: send a small reaction message (non-intrusive)
        try { await james.sendMessage(m.chat, { text: "❓my owner Caelestia was tagged and i dislike it , please behave" }, { quoted: m }); } catch (e) {}
      }
    }
  }
} catch (ePresence) {
  console.error('presence handler error:', ePresence);
}
// ---------- end presence ----------
const replbbby = {
key: {
remoteJid: 'status@broadcast',
fromMe: false,
participant: '0@s.whatsapp.net'
},
message: {
newsletterAdminInviteMessage: {
newsletterJid: `120363421884253535@newsletter`,
newsletterName: `Caelestia`,
jpegThumbnail: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
caption: 'fuck you',
inviteExpiration: Date.now() + 1814400000
}
}}

const replyFwd = async(subject) => { 
james.sendMessage(m.chat, { text : subject,
contextInfo: {
mentionedJid: [m.sender],
forwardingScore: 9999, 
isForwarded: true, 
forwardedNewsletterMessageInfo: {
newsletterJid: '120363421884253535@newsletter',
serverMessageId: 20,
newsletterName: 'Caelestia'
},
externalAdReply: {
title: "Caelestia", 
body: "",
thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png', 
sourceUrl: null,
mediaType: 1
}}}, { quoted : loli })
}
function stylishReply(text) {
    return `${text}`;
}
const reply = (text) => james.sendMessage(from, { text: stylishReply(text) }, { quoted: m });
const love = fs.readFileSync('./media/thumbnail.png')
const face = fs.readFileSync('./media/thumbnail.png')


async function reply2(text) {
            james.sendMessage(m.chat, {
                text: text,
                contextInfo: {
                    mentionedJid: [sender],
                    externalAdReply: {
                        title:"Caelestia",
                        body: "by ҲЄƝ",
                        thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                        sourceUrl: "https://t.me/andromedaxs",
                        renderLargerThumbnail: false,
                    }
                }
            }, { quoted:m})
        }
        
        
// ════════════════════════════════════════════════
// ── MUTE RUNTIME: delete messages from muted users
// ════════════════════════════════════════════════
try {
  if (m?.isGroup && !m.key.fromMe) {
    const muteTarget = m.sender || m.key?.participant || '';
    if (muteTarget && isMuted(from, muteTarget) && !isOwner && !isAdmins) {
      // Bot must be admin to delete
      if (isBotAdmins) {
        try {
          await james.sendMessage(from, { delete: m.key });
        } catch (e1) {
          try {
            await james.sendMessage(from, { protocolMessage: { key: m.key, type: 0 } });
          } catch (e2) {
            console.warn('[mute] delete failed:', e2?.message || e2);
          }
        }
      }
      return; // Don't process further
    }
  }
} catch (muteErr) {
  console.error('[mute runtime] unexpected:', muteErr?.message || muteErr);
}
// ── end mute runtime ──

// ─── AURA TRACKING: count every group message ────────────────────────────────
try {
  if (m?.isGroup && !m?.key?.fromMe && sender && from) {
    const _gAura = global.jamesAuraData[from];
    if (_gAura && _gAura.enabled) {
      if (!_gAura.members) _gAura.members = {};
      if (!_gAura.members[sender]) _gAura.members[sender] = { messages: 0, lastMessage: 0, name: '' };
      _gAura.members[sender].messages++;
      _gAura.members[sender].lastMessage = Date.now();
      _gAura.members[sender].name = (pushname || sender.split('@')[0] || '').slice(0, 30);
      if (_gAura.members[sender].messages % 20 === 0) _saveAura();
    }
  }
} catch(_auraErr) { /* noop */ }
// ─── END AURA TRACKING ───────────────────────────────────────────────────────

// ══════════════════════════════════════════════════════════════════════════════
// ── VOIDBUG SYSTEM — Intelligent Group Crash-Bug Protection ──────────────────
// ══════════════════════════════════════════════════════════════════════════════
if (typeof global.voidBugSettings === 'undefined') global.voidBugSettings = {};
const VOIDBUG_FILE = path.join(__dirname, 'voidbug.json');
function loadVoidBugSettings() {
  try {
    if (fs.existsSync(VOIDBUG_FILE))
      global.voidBugSettings = JSON.parse(fs.readFileSync(VOIDBUG_FILE, 'utf8') || '{}');
  } catch(e) { global.voidBugSettings = {}; }
}
function saveVoidBugSettings() {
  try { fs.writeFileSync(VOIDBUG_FILE, JSON.stringify(global.voidBugSettings, null, 2)); } catch(e) {}
}
loadVoidBugSettings();

/**
 * detectBugAttack — scores a message for crash-vector content.
 *
 * DETECTS (high score → kick + delete):
 *   - Zalgo combining-diacritic floods (crash renderer)
 *   - Null / C0 control characters
 *   - Unicode noncharacters (U+FDD0–FDEF, FFFE/FFFF)
 *   - RTL override (U+202E) abuse
 *   - Zero-width character DoS floods
 *   - C1 control / binary garbage blobs
 *
 * SAFE (score reduced, never kicked):
 *   - Normal emoji (any amount)
 *   - Readmore trick (U+200E × 4000)
 *   - Box-drawing / ASCII border art
 *   - Mathematical Unicode stylish fonts
 *   - Long texts, Arabic, Korean, Japanese normal content
 */
function detectBugAttack(text) {
  if (!text || typeof text !== 'string') return { isBug: false, score: 0, flags: '' };
  const len = text.length;
  if (len < 80) return { isBug: false, score: 0, flags: '' }; // too short to be a crash bug

  let score = 0;
  const flags = [];

  // 1. ZALGO: combining diacritical marks in extreme density
  const combiningCount = (text.match(/[\u0300-\u036f\u0483-\u0489\u0591-\u05bd\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7\u06e8\u06ea-\u06ed\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g) || []).length;
  const combiningRatio = combiningCount / len;
  if (combiningRatio > 0.25) { score += 65; flags.push('zalgo-crash'); }
  else if (combiningRatio > 0.12) { score += 35; flags.push('zalgo-moderate'); }

  // 2. NULL bytes and C0 control characters — definite crash vectors
  const controlChars = (text.match(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g) || []).length;
  if (controlChars > 0) { score += 70; flags.push('control-chars'); }

  // 3. Unicode noncharacters (U+FDD0–U+FDEF, U+FFFE, U+FFFF)
  const nonchars = (text.match(/[\ufdd0-\ufdef\ufffe\uffff]/g) || []).length;
  if (nonchars > 2) { score += 55; flags.push('noncharacters'); }

  // 4. RTL Override abuse (U+202E) — few is fine in Arabic, many is malicious
  const rtlOverrides = (text.match(/\u202e/g) || []).length;
  if (rtlOverrides > 4) { score += 45; flags.push('rtl-override'); }

  // 5. Zero-width flood (U+200B, U+200C, U+200D, U+2060–2064, U+FEFF)
  // Note: U+200E (LTR Mark, used for readmore) is EXCLUDED — different code point
  const zwCount = (text.match(/[\u200b\u200c\u200d\u2060\u2061\u2062\u2063\u2064\ufeff]/g) || []).length;
  const zwRatio = zwCount / len;
  if (zwRatio > 0.5) { score += 45; flags.push('zw-flood'); }
  else if (zwRatio > 0.3) { score += 22; flags.push('zw-high'); }

  // 6. C1 control characters (0x80–0x9F, binary garbage / encoding confusion attacks)
  const c1Count = (text.match(/[\x80-\x9f]/g) || []).length;
  if (c1Count / len > 0.15) { score += 45; flags.push('c1-flood'); }

  // 7. Mass repetition of known crash-vector characters (200+ consecutive)
  const crashRepeat = text.match(/([\u0300-\u036f\u200b\u200c\u200d\u2060-\u2064\ufeff\u202e])\1{199,}/);
  if (crashRepeat) { score += 50; flags.push('crash-repeat'); }

  // 8. Very large message with almost no recognisable characters (garbage blob)
  if (len > 10000) {
    const knownChars =
      (text.match(/[a-zA-Z0-9 .,!?\u0600-\u06ff\u4e00-\u9fff\u3040-\u30ff]/g) || []).length
      + (text.match(/[\uD800-\uDFFF]/g) || []).length   // emoji surrogate pairs
      + combiningCount;
    if (knownChars / len < 0.1) { score += 30; flags.push('garbage-blob'); }
  }

  // === SAFE CONTENT INDICATORS — reduce score so legit content is never flagged ===

  // Box-drawing / ASCII border art (╭╮╯╰─│┌└ etc.)
  const boxDraw = (text.match(/[\u2500-\u257f]/g) || []).length;
  if (boxDraw > 2) score = Math.max(0, score - 15);

  // Stylish mathematical Unicode fonts (𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶) — surrogate-lead U+D835
  const mathFont = (text.match(/\uD835/g) || []).length;
  if (mathFont > 2) score = Math.max(0, score - 10);

  // Lots of normal emoji = almost certainly a human message
  const normalEmoji = (text.match(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu) || []).length;
  if (normalEmoji > 8) score = Math.max(0, score - 15);

  // Readmore trick: U+200E (LTR Mark) repeated thousands of times — completely safe
  const ltrMarks = (text.match(/\u200e/g) || []).length;
  if (ltrMarks > 2000) score = Math.max(0, score - 25);

  // Normal Arabic text (not crash chars) combined with low combining ratio
  const arabicNormal = (text.match(/[\u0600-\u06ff]/g) || []).length;
  if (arabicNormal > 20 && combiningRatio < 0.1) score = Math.max(0, score - 10);

  return { isBug: score >= 50, score, flags: flags.join(', ') };
}

// ─── VoidBug runtime check (runs on every group message before switch) ────────
try {
  if (m?.isGroup && !m?.key?.fromMe && !isOwner && !isAdmins) {
    const vbCfg = global.voidBugSettings[from];
    if (vbCfg && vbCfg.enabled && isBotAdmins) {
      const msgText =
        m.message?.conversation ||
        m.message?.extendedTextMessage?.text ||
        m.message?.imageMessage?.caption ||
        m.message?.videoMessage?.caption ||
        m.message?.documentMessage?.caption || '';

      const detection = detectBugAttack(msgText);

      if (detection.isBug) {
        // 1. Delete the crash message
        try {
          await james.sendMessage(from, { delete: m.key });
        } catch(e1) {
          try {
            await james.relayMessage(from, {
              protocolMessage: { key: m.key, type: 0 }
            }, { messageId: generateMessageID() });
          } catch(e2) {}
        }

        // 2. Kick the attacker
        try {
          await james.groupParticipantsUpdate(from, [sender], 'remove');
        } catch(eKick) { console.error('[voidbug] kick failed', eKick); }

        // 3. Notify the group
        await james.sendMessage(from, {
          text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛡️  𝗩𝗼𝗶𝗱𝗕𝘂𝗴  —  𝗔𝘁𝘁𝗮𝗰𝗸 𝗕𝗹𝗼𝗰𝗸𝗲𝗱
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘶𝘴𝘦𝘳   ·  @${sender.split('@')[0]}
│  𝘵𝘩𝘳𝘦𝘢𝘵  ·  ${detection.flags || 'crash-vector'}
│  𝘴𝘤𝘰𝘳𝘦   ·  ${detection.score}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_Attacker removed from group_`,
          mentions: [sender],
          contextInfo: {
            externalAdReply: {
              title: '🛡️ VoidBug — Attack Blocked',
              body: 'Crash-bug neutralized',
              thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
              mediaType: 1,
              renderLargerThumbnail: false
            }
          }
        });
      }
    }
  }
} catch(evb) { console.error('[voidbug runtime]', evb); }
// ─── END VOIDBUG RUNTIME ─────────────────────────────────────────────────────

switch (command) {

 // ============================================
// Caelestia - MULTIPLE MENU SYSTEM
// ============================================
// Copy all these cases into your bot's command handler

case "menu": {
    let mainMenu = `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│       𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶        
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│ 𝘶𝘴𝘦𝘳  ·  ${pushname}
│ 𝘩𝘰𝘴𝘵  ·  𝘈𝘯𝘥𝘳𝘰𝘮𝘦𝘥𝘢
│ 𝘷𝘦𝘳   ·  I
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📌  .𝘪𝘯𝘧𝘰𝘮𝘦𝘯𝘶
│  👑  .𝘰𝘸𝘯𝘦𝘳𝘮𝘦𝘯𝘶
│  💻  .𝘥𝘦𝘷𝘮𝘦𝘯𝘶
│  🛠️  .𝘶𝘵𝘪𝘭𝘮𝘦𝘯𝘶
│  📥  .𝘥𝘰𝘸𝘯𝘭𝘰𝘢𝘥𝘮𝘦𝘯𝘶
│  👥  .𝘨𝘳𝘰𝘶𝘱𝘮𝘦𝘯𝘶
│  ⭐  .𝘯𝘦𝘸𝘮𝘦𝘯𝘶
│  🎨  .𝘮𝘦𝘥𝘪𝘢𝘮𝘦𝘯𝘶
│  🎭  .𝘧𝘶𝘯𝘮𝘦𝘯𝘶
│  🛡️  .𝘴𝘦𝘤𝘶𝘳𝘪𝘵𝘺𝘮𝘦𝘯𝘶
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
`
    await james.sendMessage(m.chat, {
        text: mainMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶",
                body: "by ҲЄƝ  ·  Andromeda",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;


case "allmenu": {
    let mainMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│       𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶        
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│ 𝘶𝘴𝘦𝘳  ·  ${pushname}
│ 𝘩𝘰𝘴𝘵  ·  𝘈𝘯𝘥𝘳𝘰𝘮𝘦𝘥𝘢
│ 𝘷𝘦𝘳   ·  I
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📌  𝗜𝗻𝗳𝗼
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘳𝘦𝘱𝘰    ◈  𝘴𝘤    ◈  𝘤𝘳𝘦𝘥𝘪𝘵𝘴
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  👑  𝗢𝘄𝗻𝗲𝗿  𝗖𝗼𝗻𝘁𝗿𝗼𝗹𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘢𝘶𝘵𝘰𝘣𝘭𝘰𝘤𝘬    ◈  𝘢𝘯𝘵𝘪𝘴𝘱𝘢𝘮
│  ◈  𝘴𝘦𝘭𝘧          ◈  𝘱𝘶𝘣𝘭𝘪𝘤
│  ◈  𝘢𝘶𝘵𝘰𝘳𝘦𝘱𝘭𝘺    ◈  𝘢𝘯𝘵𝘪𝘥𝘦𝘭𝘦𝘵𝘦
│  ◈  𝘣𝘭𝘰𝘤𝘬         ◈  𝘶𝘯𝘣𝘭𝘰𝘤𝘬
│  ◈  𝘢𝘶𝘵𝘰𝘳𝘦𝘢𝘥     ◈  𝘢𝘶𝘵𝘰𝘴𝘵𝘢𝘵𝘶𝘴
│  ◈  𝘸𝘦𝘭𝘤𝘰𝘮𝘦       ◈  𝘭𝘨𝘰𝘰𝘥𝘣𝘺𝘦
│  ◈  𝘢𝘯𝘵𝘪𝘮𝘦𝘥𝘪𝘢    ◈  𝘢𝘶𝘵𝘰𝘳𝘦𝘱𝘭𝘺
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  💻  𝗗𝗲𝘃  𝗧𝗼𝗼𝗹𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘧𝘦𝘵𝘤𝘩    ◈  𝘦𝘷𝘢𝘭    ◈  𝘪𝘯𝘴𝘱𝘦𝘤𝘵
│  ◈  𝘦𝘯𝘤𝘳𝘺𝘱𝘵  ◈  𝘨𝘦𝘵𝘧𝘪𝘭𝘦
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛠️  𝗨𝘁𝗶𝗹𝗶𝘁𝘆
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘱𝘪𝘯𝘨  ◈  𝘰𝘸𝘯𝘦𝘳  ◈  𝘴𝘤𝘳𝘪𝘱𝘵
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📥  𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝘀  &  𝗙𝘂𝗻
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘱𝘭𝘢𝘺 / 𝘴𝘰𝘯𝘨 / 𝘺𝘵𝘢𝘶𝘥𝘪𝘰
│  ◈  𝘱𝘭𝘢𝘺2 / 𝘺𝘵𝘷𝘪𝘥𝘦𝘰
│  ◈  𝘴𝘱𝘰𝘵𝘪𝘧𝘺  ◈  𝘢𝘪
│  ◈  𝘧𝘢𝘤𝘦𝘣𝘰𝘰𝘬  ◈  𝘵𝘪𝘬𝘵𝘰𝘬  ◈  𝘪𝘨
│  ◈  𝘴𝘵𝘪𝘤𝘬𝘦𝘳  ◈  𝘳𝘦𝘮𝘰𝘷𝘦𝘣𝘨  ◈  𝘵𝘰𝘪𝘮𝘨
│  ◈  𝘵𝘰𝘶𝘳𝘭   ◈  𝘴𝘩𝘰𝘳𝘵𝘶𝘳𝘭  ◈  𝘵𝘪𝘯𝘺
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  👥  𝗚𝗿𝗼𝘂𝗽  𝗖𝗼𝗺𝗺𝗮𝗻𝗱𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨 𝘰𝘯/𝘰𝘧𝘧  ◈  𝘬𝘪𝘤𝘬
│  ◈  𝘢𝘯𝘵𝘪𝘭𝘪𝘯𝘬      ◈  𝘢𝘯𝘵𝘪𝘴𝘱𝘢𝘮
│  ◈  𝘱𝘳𝘰𝘮𝘰𝘵𝘦       ◈  𝘥𝘦𝘮𝘰𝘵𝘦
│  ◈  𝘩𝘪𝘥𝘦𝘵𝘢𝘨       ◈  𝘵𝘢𝘨𝘢𝘭𝘭
│  ◈  𝘸𝘢𝘳𝘯          ◈  𝘳𝘦𝘴𝘦𝘵𝘸𝘢𝘳𝘯
│  ◈  𝘮𝘶𝘵𝘦          ◈  𝘶𝘯𝘮𝘶𝘵𝘦
│  ◈  𝘱𝘰𝘭𝘭          ◈  𝘨𝘳𝘰𝘶𝘱
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🌟  𝗔𝘂𝗿𝗮  𝗦𝘆𝘀𝘁𝗲𝗺
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘢𝘶𝘳𝘢 𝘰𝘯/𝘰𝘧𝘧/𝘴𝘵𝘢𝘵𝘶𝘴/𝘳𝘦𝘴𝘦𝘵
│  ◈  𝘢𝘶𝘳𝘢𝘣𝘰𝘢𝘳𝘥  ◈  𝘢𝘶𝘳𝘢𝘴𝘵𝘢𝘵
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ⭐  𝗡𝗲𝘄  𝗙𝗲𝗮𝘁𝘂𝗿𝗲𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨  ◈  𝘧𝘧𝘭𝘶𝘹    ◈  𝘨𝘦𝘯𝘪𝘮𝘨
│  ◈  𝘪𝘯𝘴𝘱𝘪𝘳𝘰  ◈  𝘳𝘷𝘰      ◈  𝘱𝘰𝘭𝘭
│  ◈  𝘢𝘶𝘳𝘢    ◈  𝘢𝘶𝘳𝘢𝘣𝘰𝘢𝘳𝘥
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
`
    await james.sendMessage(m.chat, {
        text: mainMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶",
                body: "by ҲЄƝ  ·  Andromeda",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// IMPORTANT MENU
// ============================================
case "infomenu": {
    let importantMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📌  𝗜𝗻𝗳𝗼
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘳𝘦𝘱𝘰
│  ◈  𝘴𝘤
│  ◈  𝘤𝘳𝘦𝘥𝘪𝘵𝘴
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`

    await james.sendMessage(m.chat, {
        text: importantMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "Caelestia — Important",
                body: "Essential commands",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// OWNER MENU
// ============================================
case "ownermenu": {
    let ownerMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  👑  𝗢𝘄𝗻𝗲𝗿  𝗖𝗼𝗻𝘁𝗿𝗼𝗹𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘢𝘶𝘵𝘰𝘣𝘭𝘰𝘤𝘬    ◈  𝘢𝘯𝘵𝘪𝘴𝘱𝘢𝘮
│  ◈  𝘴𝘦𝘭𝘧          ◈  𝘱𝘶𝘣𝘭𝘪𝘤
│  ◈  𝘢𝘶𝘵𝘰𝘳𝘦𝘱𝘭𝘺    ◈  𝘢𝘯𝘵𝘪𝘥𝘦𝘭𝘦𝘵𝘦
│  ◈  𝘣𝘭𝘰𝘤𝘬         ◈  𝘶𝘯𝘣𝘭𝘰𝘤𝘬
│  ◈  𝘢𝘶𝘵𝘰𝘳𝘦𝘢𝘥     ◈  𝘢𝘶𝘵𝘰𝘴𝘵𝘢𝘵𝘶𝘴
│  ◈  𝘢𝘶𝘵𝘰𝘱𝘱        ◈  𝘸𝘦𝘭𝘤𝘰𝘮𝘦
│  ◈  𝘢𝘶𝘵𝘰𝘣𝘪𝘰      ◈  𝘢𝘯𝘵𝘪𝘮𝘦𝘥𝘪𝘢
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`

    await james.sendMessage(m.chat, {
        text: ownerMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "Caelestia — Owner",
                body: "Admin & Owner only",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// DEVELOPER MENU
// ============================================
case "devmenu": {
    let devMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  💻  𝗗𝗲𝘃  𝗧𝗼𝗼𝗹𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘧𝘦𝘵𝘤𝘩      ◈  𝘦𝘷𝘢𝘭
│  ◈  𝘪𝘯𝘴𝘱𝘦𝘤𝘵    ◈  𝘦𝘯𝘤𝘳𝘺𝘱𝘵
│  ◈  𝘨𝘦𝘵𝘧𝘪𝘭𝘦
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`

    await james.sendMessage(m.chat, {
        text: devMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "Caelestia — Dev",
                body: "Developer tools — ҲЄƝ",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// UTILITY MENU
// ============================================
case "utilmenu": {
    let utilityMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛠️  𝗨𝘁𝗶𝗹𝗶𝘁𝘆
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘱𝘪𝘯𝘨    ◈  𝘰𝘸𝘯𝘦𝘳   ◈  𝘴𝘤𝘳𝘪𝘱𝘵
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`

    await james.sendMessage(m.chat, {
        text: utilityMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "Caelestia — Utility",
                body: "Helpful utility tools",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// DOWNLOAD & FUN MENU
// ============================================
case "downloadmenu": {
    let downloadMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📥  𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝘀  &  𝗙𝘂𝗻
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘱𝘭𝘢𝘺 / 𝘴𝘰𝘯𝘨 / 𝘺𝘵𝘢𝘶𝘥𝘪𝘰
│  ◈  𝘱𝘭𝘢𝘺2 / 𝘺𝘵𝘷𝘪𝘥𝘦𝘰
│  ◈  𝘴𝘱𝘰𝘵𝘪𝘧𝘺    ◈  𝘢𝘪
│  ◈  𝘧𝘢𝘤𝘦𝘣𝘰𝘰𝘬   ◈  𝘵𝘪𝘬𝘵𝘰𝘬   ◈  𝘪𝘨
│  ◈  𝘴𝘵𝘪𝘤𝘬𝘦𝘳   ◈  𝘳𝘦𝘮𝘰𝘷𝘦𝘣𝘨  ◈  𝘵𝘰𝘪𝘮𝘨
│  ◈  𝘵𝘰𝘶𝘳𝘭    ◈  𝘴𝘩𝘰𝘳𝘵𝘶𝘳𝘭  ◈  𝘵𝘪𝘯𝘺
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: downloadMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — Downloads",
                body: "Music · Video · Media",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// GROUP MENU
// ============================================
case "groupmenu": {
    let groupMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  👥  𝗚𝗿𝗼𝘂𝗽  𝗖𝗼𝗺𝗺𝗮𝗻𝗱𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘬𝘪𝘤𝘬          ◈  𝘬𝘪𝘤𝘬𝘢𝘭𝘭2
│  ◈  𝘭𝘪𝘴𝘵𝘰𝘯𝘭𝘪𝘯𝘦   ◈  𝘭𝘪𝘴𝘵𝘥𝘦𝘢𝘥
│  ◈  𝘭𝘪𝘴𝘵𝘨𝘩𝘰𝘴𝘵𝘴  ◈  𝘬𝘪𝘤𝘬𝘥𝘦𝘢𝘥
│  ◈  𝘱𝘳𝘰𝘮𝘰𝘵𝘦𝘢𝘭𝘭  ◈  𝘥𝘦𝘮𝘰𝘵𝘦𝘢𝘭𝘭
│  ◈  𝘱𝘳𝘰𝘮𝘰𝘵𝘦      ◈  𝘥𝘦𝘮𝘰𝘵𝘦
│  ◈  𝘩𝘪𝘥𝘦𝘵𝘢𝘨      ◈  𝘵𝘢𝘨𝘢𝘭𝘭
│  ◈  𝘢𝘯𝘵𝘪𝘭𝘪𝘯𝘬     ◈  𝘢𝘯𝘵𝘪𝘮𝘦𝘥𝘪𝘢
│  ◈  𝘢𝘯𝘵𝘪𝘴𝘱𝘢𝘮    ◈  𝘨𝘦𝘵𝘨𝘳𝘰𝘶𝘱𝘥𝘱
│  ◈  𝘸𝘢𝘳𝘯         ◈  𝘸𝘢𝘳𝘯𝘭𝘪𝘴𝘵
│  ◈  𝘳𝘦𝘴𝘦𝘵𝘸𝘢𝘳𝘯   ◈  𝘱𝘰𝘭𝘭
│  ◈  𝘮𝘶𝘵𝘦         ◈  𝘶𝘯𝘮𝘶𝘵𝘦
│  ◈  𝘨𝘳𝘰𝘶𝘱 𝘰𝘱𝘦𝘯/𝘤𝘭𝘰𝘴𝘦/𝘭𝘪𝘯𝘬/𝘪𝘯𝘧𝘰
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛡️  𝗩𝗼𝗶𝗱𝗕𝘂𝗴  𝗣𝗿𝗼𝘁𝗲𝗰𝘁𝗶𝗼𝗻
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨 𝘰𝘯
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨 𝘰𝘧𝘧
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨 𝘴𝘵𝘢𝘵𝘶𝘴
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🌟  𝗔𝘂𝗿𝗮  𝗦𝘆𝘀𝘁𝗲𝗺
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘢𝘶𝘳𝘢 𝘰𝘯/𝘰𝘧𝘧/𝘴𝘵𝘢𝘵𝘶𝘴/𝘳𝘦𝘴𝘦𝘵
│  ◈  𝘢𝘶𝘳𝘢𝘣𝘰𝘢𝘳𝘥  ◈  𝘢𝘶𝘳𝘢𝘴𝘵𝘢𝘵
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: groupMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — Groups",
                body: "Group management & protection",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// NEW COMMANDS MENU
// ============================================
case "newmenu": {
    let newMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ⭐  𝗡𝗲𝘄  𝗙𝗲𝗮𝘁𝘂𝗿𝗲𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨      ◈  𝘧𝘧𝘭𝘶𝘹
│  ◈  𝘱𝘭𝘢𝘺 / 𝘴𝘰𝘯𝘨  ◈  𝘱𝘭𝘢𝘺2
│  ◈  𝘨𝘦𝘯𝘪𝘮𝘨       ◈  𝘳𝘷𝘰
│  ◈  𝘪𝘯𝘴𝘱𝘪𝘳𝘰      ◈  𝘵𝘪𝘬𝘵𝘰𝘬   ◈  𝘪𝘨
│  ◈  𝘸𝘢𝘳𝘯         ◈  𝘱𝘰𝘭𝘭    ◈  𝘢𝘶𝘳𝘢
│  ◈  𝘳𝘦𝘢𝘥𝘷𝘪𝘦𝘸𝘰𝘯𝘤𝘦  ◈  𝘢𝘶𝘳𝘢𝘣𝘰𝘢𝘳𝘥
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: newMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — New",
                body: "Latest features",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// MEDIA MENU
// ============================================
case "mediamenu": {
    let mediaMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│  🎨  𝗠𝗲𝗱𝗶𝗮  &  𝗜𝗺𝗮𝗴𝗲
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│  ◈  𝘴𝘵𝘪𝘤𝘬𝘦𝘳     ·  𝘮𝘢𝘬𝘦 𝘴𝘵𝘪𝘤𝘬𝘦𝘳
│  ◈  𝘵𝘰𝘪𝘮𝘨      ·  𝘴𝘵𝘪𝘤𝘬𝘦𝘳 → 𝘪𝘮𝘢𝘨𝘦
│  ◈  𝘳𝘦𝘮𝘰𝘷𝘦𝘣𝘨   ·  𝘳𝘦𝘮𝘰𝘷𝘦 𝘣𝘨
│  ◈  𝘨𝘦𝘯𝘪𝘮𝘨     ·  𝘈𝘐 𝘪𝘮𝘢𝘨𝘦 𝘨𝘦𝘯
│  ◈  𝘷𝘷         ·  𝘷𝘪𝘦𝘸-𝘰𝘯𝘤𝘦 𝘳𝘦𝘤𝘰𝘷𝘦𝘳
│  ◈  𝘷𝘷𝘪        ·  𝘷𝘪𝘦𝘸-𝘰𝘯𝘤𝘦 → 𝘋𝘔
│  ◈  𝘧𝘧𝘭𝘶𝘹      ·  𝘷𝘪𝘥𝘦𝘰 𝘦𝘧𝘧𝘦𝘤𝘵𝘴
│  ◈  𝘳𝘷𝘰        ·  𝘳𝘦𝘷𝘦𝘳𝘴𝘦 𝘷𝘪𝘥𝘦𝘰
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: mediaMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — Media",
                body: "Images · Stickers · Video",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// FUN MENU
// ============================================
case "funmenu": {
    let funMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│  🎭  𝗙𝘂𝗻  &  𝗘𝗻𝘁𝗲𝗿𝘁𝗮𝗶𝗻𝗺𝗲𝗻𝘁
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│  ◈  𝘱𝘭𝘢𝘺       ·  𝘴𝘵𝘳𝘦𝘢𝘮 𝘢𝘶𝘥𝘪𝘰
│  ◈  𝘱𝘭𝘢𝘺2      ·  𝘴𝘵𝘳𝘦𝘢𝘮 𝘷𝘪𝘥𝘦𝘰
│  ◈  𝘴𝘱𝘰𝘵𝘪𝘧𝘺   ·  𝘚𝘱𝘰𝘵𝘪𝘧𝘺 𝘥𝘭
│  ◈  𝘵𝘪𝘬𝘵𝘰𝘬    ·  𝘛𝘪𝘬𝘛𝘰𝘬 𝘥𝘭
│  ◈  𝘪𝘨         ·  𝘐𝘯𝘴𝘵𝘢𝘨𝘳𝘢𝘮 𝘥𝘭
│  ◈  𝘧𝘢𝘤𝘦𝘣𝘰𝘰𝘬  ·  𝘍𝘣 𝘥𝘭
│  ◈  𝘢𝘪         ·  𝘈𝘐 𝘤𝘩𝘢𝘵
│  ◈  𝘪𝘯𝘴𝘱𝘪𝘳𝘰   ·  𝘪𝘯𝘴𝘱𝘪𝘳𝘦 𝘲𝘶𝘰𝘵𝘦
│  ◈  𝘱𝘰𝘭𝘭       ·  𝘤𝘳𝘦𝘢𝘵𝘦 𝘱𝘰𝘭𝘭
│  ◈  𝘢𝘶𝘳𝘢       ·  𝘢𝘶𝘳𝘢 𝘴𝘺𝘴𝘵𝘦𝘮
│  ◈  𝘢𝘶𝘳𝘢𝘣𝘰𝘢𝘳𝘥 ·  𝘭𝘦𝘢𝘥𝘦𝘳𝘣𝘰𝘢𝘳𝘥
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: funMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — Fun",
                body: "Music · Downloads · AI",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ============================================
// SECURITY MENU
// ============================================
case "securitymenu": {
    let secMenu = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
│  🛡️  𝗦𝗲𝗰𝘂𝗿𝗶𝘁𝘆  &  𝗣𝗿𝗼𝘁𝗲𝗰𝘁𝗶𝗼𝗻
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┤
│  ◈  𝘢𝘯𝘵𝘪𝘭𝘪𝘯𝘬    ·  𝘣𝘭𝘰𝘤𝘬 𝘭𝘪𝘯𝘬𝘴
│  ◈  𝘢𝘯𝘵𝘪𝘴𝘱𝘢𝘮   ·  𝘴𝘱𝘢𝘮 𝘧𝘪𝘭𝘵𝘦𝘳
│  ◈  𝘢𝘯𝘵𝘪𝘮𝘦𝘥𝘪𝘢  ·  𝘣𝘭𝘰𝘤𝘬 𝘮𝘦𝘥𝘪𝘢
│  ◈  𝘢𝘶𝘵𝘰𝘣𝘭𝘰𝘤𝘬  ·  𝘢𝘶𝘵𝘰-𝘣𝘭𝘰𝘤𝘬
│  ◈  𝘣𝘭𝘰𝘤𝘬      ·  𝘣𝘭𝘰𝘤𝘬 𝘶𝘴𝘦𝘳
│  ◈  𝘶𝘯𝘣𝘭𝘰𝘤𝘬    ·  𝘶𝘯𝘣𝘭𝘰𝘤𝘬 𝘶𝘴𝘦𝘳
│  ◈  𝘮𝘶𝘵𝘦       ·  𝘴𝘪𝘭𝘦𝘯𝘤𝘦 𝘶𝘴𝘦𝘳
│  ◈  𝘶𝘯𝘮𝘶𝘵𝘦     ·  𝘶𝘯𝘴𝘪𝘭𝘦𝘯𝘤𝘦 𝘶𝘴𝘦𝘳
│  ◈  𝘷𝘰𝘪𝘥𝘣𝘶𝘨   ·  𝘣𝘶𝘨 𝘱𝘳𝘰𝘵𝘦𝘤𝘵𝘪𝘰𝘯
│  ◈  𝘸𝘢𝘳𝘯      ·  𝘸𝘢𝘳𝘯 𝘮𝘦𝘮𝘣𝘦𝘳
│  ◈  𝘬𝘪𝘤𝘬      ·  𝘳𝘦𝘮𝘰𝘷𝘦 𝘶𝘴𝘦𝘳
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯
_𝘛𝘺𝘱𝘦 .𝘮𝘦𝘯𝘶 𝘵𝘰 𝘳𝘦𝘵𝘶𝘳𝘯_
`
    await james.sendMessage(m.chat, {
        text: secMenu,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: "𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶 — Security",
                body: "Protection · Moderation",
                mediaType: 1,
                thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                sourceUrl: "https://t.me/andromedaxs",
                renderLargerThumbnail: true
            }
        }
    }, { quoted: m });
}
break;

// ---------- Cases: .welcome on | off | status | setmsg | setimg ----------
case 'runtime':
// uptime command removed
// UNBLOCK
case 'unblock': {
  if (!isOwner) return reply('Owner only.');
  let target = (m.mentionedJid && m.mentionedJid[0]) || (m.quoted && m.quoted.sender) || args[0];
  if (!target) return reply('Usage: unblock @user or unblock <number>');
  if (typeof target === 'string' && !target.includes('@')) target = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

  try {
    if (typeof james.updateBlockStatus === 'function') {
      try { await james.updateBlockStatus([target], 'unblock'); }
      catch { await james.updateBlockStatus(target, 'unblock'); }
    } else if (typeof james.updateBlock === 'function') {
      await james.updateBlock(target, 'unblock');
    } else if (typeof james.unblock === 'function') {
      await james.unblock(target);
    } else {
      return reply('Unblock API not available on this Baileys version.');
    }
    reply(`✅ Unblocked ${target.replace('@s.whatsapp.net','')}`);
  } catch (e) {
    console.error(e);
    reply('Failed to unblock: ' + (e.message || e));
  }
}
break

// HIDETAG - send message mentioning everyone (used to "hide" sender by notifying all)
case 'hidetag': {
  if (!isGroup) return reply('This command is for groups only.');
  if (!isAdmins && !isOwner) return reply('You must be a group admin to use hidetag.');
  // message text
  const text = q || ' ';
  // collect jids from participants (exclude bot)
  const members = participants.map(p => p.jid).filter(j => j && j !== botNumber);
  if (!members.length) return reply('No members found to mention.');

  try {
    // If too many mentions, avoid spam (WhatsApp limits may apply). Adjust limit if needed.
    if (members.length > 256) return reply(`Too many members (${members.length}). Hidetag aborted.`);

    // use modern 'mentions' field
    await james.sendMessage(from, {
      text: text,
      mentions: members
    }, { quoted: m });

    // reply small confirmation (without mentioning)
    await james.sendMessage(from, { text: `✅ Hidetag sent to ${members.length} members.` }, { quoted: m });
  } catch (e) {
    console.error(e);
    reply('Failed to hidetag: ' + (e.message || e));
  }
}
break

// TAGALL - show a message with a list and mention everyone (admin-only)
case 'tagall': {
  if (!isGroup) return reply('This command is for groups only.');
  if (!isAdmins && !isOwner) return reply('Only group admins can use tagall.');

  // message to send with tags
  let text = q ? q : `Attention everyone —`;
  // collect members
  const members = participants.map(p => p.jid || p.id).filter(j => j && j !== botNumber);
  if (!members.length) return reply('No members to tag.');

  // For large groups, automatically chunk to avoid bans
  if (members.length > 100) {
    const CHUNK = 50; const DELAY = 3500;
    const chunks = Math.ceil(members.length / CHUNK);
    await james.sendMessage(from, { text: `📢 Tagging ${members.length} members in ${chunks} parts...` }, { quoted: m });
    for (let i = 0; i < members.length; i += CHUNK) {
      const chunk = members.slice(i, i + CHUNK);
      const mention = chunk.map(j => `@${j.split('@')[0]}`).join(' ');
      await james.sendMessage(from, { text: `${text}\n\n${mention}\n_[${Math.floor(i/CHUNK)+1}/${chunks}]_`, mentions: chunk });
      if (i + CHUNK < members.length) await new Promise(r => setTimeout(r, DELAY));
    }
    break;
  }

  // build mention list (human-friendly)
  const mentionList = members.map((jid, i) => `${i+1}. @${jid.split('@')[0]}`).join('\n');

  const fullMsg = `${text}\n\n${mentionList}`;

  try {
    await james.sendMessage(from, {
      text: fullMsg,
      mentions: members
    }, { quoted: m });

    reply(`✅ Tagged ${members.length} members.`);
  } catch (e) {
    console.error(e);
    reply('Failed to tagall: ' + (e.message || e));
  }
}
break

// ------------------ PASTE END ------------------
// ------------------ PASTE START ------------------
case 'enc':
case 'encrypt': {
  const JsConfuser = require('js-confuser');

  // Ensure user replied to a message with a document
  if (!m.message.extendedTextMessage || !m.message.extendedTextMessage.contextInfo?.quotedMessage) {
    return reply('❌ Please reply to a .js file to encrypt.');
  }

  const quotedMessage = m.message.extendedTextMessage.contextInfo.quotedMessage;
  const quotedDocument = quotedMessage.documentMessage;
  if (!quotedDocument || !quotedDocument.fileName || !quotedDocument.fileName.endsWith('.js')) {
    return reply('❌ Please reply to a JavaScript file (.js) to encrypt.');
  }

  try {
    const fileName = quotedDocument.fileName;

    // Download the quoted document into a Buffer using baileys helper downloadContentFromMessage
    const stream = await downloadContentFromMessage(quotedMessage, 'document');
    let buffer = Buffer.from([]);
    for await (const chunk of stream) {
      buffer = Buffer.concat([buffer, chunk]);
    }
    if (!buffer || buffer.length === 0) return reply('❌ Failed to download the file.');

    // react to show processing (uses your james client)
    await james.sendMessage(m.chat, { react: { text: '🕛', key: m.key } });

    // Run obfuscation
    const obfuscatedCode = await JsConfuser.obfuscate(buffer.toString('utf8'), {
      target: "node",
      preset: "high",
      compact: true,
      minify: true,
      flatten: true,
      identifierGenerator: function () {
        const originalString = "素JAMESTECH晴HARD晴" + "素JAMESTECH晴HARD晴";
        const removeUnwantedChars = (input) => input.replace(/[^a-zA-Z素JAMESTECH晴HARD晴]/g, "");
        const randomString = (length) => {
          let result = "";
          const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
          for (let i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * characters.length));
          }
          return result;
        };
        return removeUnwantedChars(originalString) + randomString(2);
      },
      renameVariables: true,
      renameGlobals: true,
      stringEncoding: true,
      stringSplitting: 0.0,
      stringConcealing: true,
      stringCompression: true,
      duplicateLiteralsRemoval: 1.0,
      shuffle: { hash: 0.0, true: 0.0 },
      stack: true,
      controlFlowFlattening: 1.0,
      opaquePredicates: 0.9,
      deadCode: 0.0,
      dispatcher: true,
      rgf: false,
      calculator: true,
      hexadecimalNumbers: true,
      movedDeclarations: true,
      objectExtraction: true,
      globalConcealing: true,
    });

    // Send back obfuscated file as document
    await james.sendMessage(m.chat, {
      document: Buffer.from(obfuscatedCode, 'utf8'),
      mimetype: 'application/javascript',
      fileName: fileName,
      caption: `• Successful Encrypt\n• Type: Hard Code\n• anime md`
    }, { quoted: m });

  } catch (err) {
    console.error('Error during encryption:', err);
    return reply(`❌ An error occurred: ${err.message || err}`);
  }
}
break;

// 1) inspect - analyze a webpage and list important components detected
case 'inspect': {
  // usage: inspect <url>
  const url = args[0];
  if (!url) return reply('Usage: inspect <url>');
  try {
    const res = await fetch(url, { redirect: 'follow', timeout: 15000 });
    const headers = {};
    res.headers.forEach((v, k) => headers[k] = v);
    const ctype = headers['content-type'] || '';
    // only parse HTML
    if (!/text\/html/.test(ctype)) {
      return reply(`Content-Type: ${ctype}\nHeaders:\n${Object.entries(headers).map(([k,v])=>`${k}: ${v}`).join('\n')}`);
    }
    const text = await res.text();
    // Basic extractions
    const get = (re, fallback='') => (text.match(re) || [fallback])[1] || fallback;
    const title = get(/<title[^>]*>([^<]*)<\/title>/i, '').trim();
    const metas = Array.from(text.matchAll(/<meta\s+([^>]+)>/gi)).map(m => m[1]);
    const metaGenerator = (text.match(/<meta\s+name=["']?generator["']?\s+content=["']?([^"'>]+)["']?/i) || [])[1] || '';
    const links = Array.from(text.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*href=["']([^"']+)["']/gi)).map(m=>m[1]);
    const scripts = Array.from(text.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)).map(m=>m[1]);
    const inlineScriptsCount = (text.match(/<script(?![^>]*src)/gi) || []).length;
    const images = Array.from(text.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)).map(m=>m[1]);

    // heuristics for frameworks / platforms
    const hints = [];
    if (/<div[^>]+id=["']?root["']?/i.test(text) || /data-reactroot/i.test(text) || scripts.some(s=>/react|react-dom/i.test(s))) hints.push('React (possible)');
    if (/__NEXT_DATA__/.test(text) || scripts.some(s=>/next\.js|nextcdn/i.test(s))) hints.push('Next.js (possible)');
    if (/<div[^>]+id=["']?app["']?/i.test(text) || /ng-app/i.test(text) || scripts.some(s=>/angular/i.test(s))) hints.push('Angular (possible)');
    if (/id=["']?__nuxt["']?/.test(text) || scripts.some(s=>/nuxt/i.test(s))) hints.push('Nuxt/Vue (possible)');
    if (scripts.some(s=>/vue(\.min)?\.js|cdn\.vuejs/i.test(s)) || /vue-meta/i.test(text)) hints.push('Vue.js (possible)');
    if (scripts.some(s=>/jquery(\.min)?\.js|jquery-|jquerycdn/i.test(s))) hints.push('jQuery');
    if (/wp-content/i.test(text) || /wp-includes/i.test(text)) hints.push('WordPress');
    if (scripts.some(s=>/bootstrap(\.min)?\.js/i) || links.some(l=>/bootstrap(\.min)?\.css/i)) hints.push('Bootstrap');
    if (text.includes('tailwindcss') || /class=["'][^"']*tw-/i.test(text) || /cdn\.tailwindcss/i.test(text)) hints.push('Tailwind CSS (possible)');
    if (metaGenerator) hints.push(`Generator: ${metaGenerator}`);

    // Build response (limit lengths)
    let out = `🔎 Inspect result for: ${url}\n\n`;
    if (title) out += `📌 Title: ${title}\n`;
    out += `📄 Content-Type: ${ctype}\n`;
    out += `🔗 Links (stylesheets): ${links.length}\n`;
    if (links.length) out += `  • ${links.slice(0,6).join('\n  • ')}${links.length>6?`\n  • ...(+${links.length-6})`:''}\n`;
    out += `\n🧩 Scripts: ${scripts.length} (external) • Inline scripts: ${inlineScriptsCount}\n`;
    if (scripts.length) out += `  • ${scripts.slice(0,8).join('\n  • ')}${scripts.length>8?`\n  • ...(+${scripts.length-8})`:''}\n`;
    out += `\n🖼 Images: ${images.length}${images.length?`\n  • ${images.slice(0,6).join('\n  • ')}${images.length>6?`\n  • ...(+${images.length-6})`:''}` : ''}\n`;
    out += `\n💡 Detections: ${hints.length ? hints.join(', ') : 'None detected'}\n`;

    // include short HTML snippet preview
    const snippet = text.replace(/\s+/g,' ').slice(0,1000);
    out += `\n⎯⎯ HTML preview (first 1000 chars) ⎯⎯\n${snippet}${text.length > 1000 ? '\n... (truncated)' : ''}`;

    // Send as message (if too long send as file)
    if (out.length > 1500) {
      // write file and send
      const tmp = `./data/inspect_${Date.now()}.txt`;
      if (!fs.existsSync('./data')) fs.mkdirSync('./data');
      fs.writeFileSync(tmp, out);
      await james.sendMessage(m.chat, { document: fs.readFileSync(tmp), fileName: `inspect-${Date.now()}.txt`, mimetype: 'text/plain' }, { quoted: m });
      try { fs.unlinkSync(tmp) } catch(e){}
    } else {
      await reply(out);
    }
  } catch (err) {
    reply('Inspect failed: ' + (err.message || err));
  }
}
break


// 2) eval - execute JavaScript (owner only)
case 'eval': {
  if (!isOwner) return reply('Owner only.');
  const code = body.replace(/^eval\s*/i, '').trim() || q;
  if (!code) return reply('Usage: eval <js code>');
  try {
    // run in async wrapper so await works
    let result = await (async () => { return await eval(`(async ()=>{ ${code} })()`); })();
    const util = require('util');
    let out = typeof result === 'string' ? result : util.inspect(result, { depth: 2 });
    if (out.length > 3000) {
      const tmp = `./data/eval_${Date.now()}.txt`;
      if (!fs.existsSync('./data')) fs.mkdirSync('./data');
      fs.writeFileSync(tmp, out);
      await james.sendMessage(m.chat, { document: fs.readFileSync(tmp), fileName: `eval-output-${Date.now()}.txt`, mimetype: 'text/plain' }, { quoted: m });
      try { fs.unlinkSync(tmp) } catch(e){}
    } else {
      await reply(`✅ Result:\n\n${out}`);
    }
  } catch (err) {
    // show error
    const em = (err && err.stack) ? err.stack : String(err);
    if (em.length > 1500) {
      const tmp = `./data/eval_err_${Date.now()}.txt`;
      if (!fs.existsSync('./data')) fs.mkdirSync('./data');
      fs.writeFileSync(tmp, em);
      await james.sendMessage(m.chat, { document: fs.readFileSync(tmp), fileName: `eval-error-${Date.now()}.txt`, mimetype: 'text/plain' }, { quoted: m });
      try { fs.unlinkSync(tmp) } catch(e){}
    } else {
      await reply(`❌ Error:\n${em}`);
    }
  }
}
break


// 3) fetch - fetch URL and return headers + smart preview of content
case 'fetch': {
  // usage: fetch <url>
  const url = args[0];
  if (!url) return reply('Usage: fetch <url>');
  try {
    const res = await fetch(url, { redirect: 'follow', timeout: 15000 });
    const headers = {};
    res.headers.forEach((v, k) => headers[k] = v);
    const ctype = headers['content-type'] || '';
    let out = `🔗 Fetched: ${url}\nStatus: ${res.status} ${res.statusText}\nContent-Type: ${ctype}\n\nHeaders:\n`;
    out += Object.entries(headers).map(([k,v])=>`${k}: ${v}`).join('\n');

    // Decide how to present body
    if (/application\/json/.test(ctype) || url.match(/\.json$/i)) {
      const json = await res.text();
      let parsed;
      try { parsed = JSON.stringify(JSON.parse(json), null, 2); } catch (e) { parsed = json; }
      if (parsed.length > 3500) {
        const tmp = `./data/fetch_${Date.now()}.json`;
        if (!fs.existsSync('./data')) fs.mkdirSync('./data');
        fs.writeFileSync(tmp, parsed);
        await james.sendMessage(m.chat, { document: fs.readFileSync(tmp), fileName: `fetch-${Date.now()}.json`, mimetype: 'application/json' }, { quoted: m });
        try { fs.unlinkSync(tmp) } catch(e){}
        return;
      } else {
        out += `\n\nBody (JSON preview):\n${parsed}`;
        return reply(out);
      }
    } else if (/text\/html/.test(ctype) || url.match(/\.(html?|php|asp)$/i)) {
      const txt = await res.text();
      const snippet = txt.replace(/\s+/g,' ').slice(0,1500);
      out += `\n\nHTML preview (first 1500 chars):\n${snippet}${txt.length>1500?'\n... (truncated)':''}`;
      if (out.length > 3000) {
        const tmp = `./data/fetch_${Date.now()}.txt`;
        if (!fs.existsSync('./data')) fs.mkdirSync('./data');
        fs.writeFileSync(tmp, out);
        await james.sendMessage(m.chat, { document: fs.readFileSync(tmp), fileName: `fetch-${Date.now()}.txt`, mimetype: 'text/plain' }, { quoted: m });
        try { fs.unlinkSync(tmp) } catch(e){}
      } else {
        return reply(out);
      }
    } else {
      // other binary / large files: return basic info
      out += `\n\nBody: not displayed (binary or unsupported). Use the URL in a browser or provide a file extension to request typed handling.`;
      return reply(out);
    }
  } catch (err) {
    reply('Fetch failed: ' + (err.message || err));
  }
}
break

// ------------------ PASTE END ------------------
// ------------------ PASTE START ------------------
// ping
case 'ping': {
  const start = Date.now();
  await james.sendMessage(m.chat, { react: { text: "🕶️", key: m.key } });
  const latency = Date.now() - start;
  const used = process.memoryUsage();
  const upSec = Math.floor(process.uptime());
  const upH = Math.floor(upSec / 3600);
  const upM = Math.floor((upSec % 3600) / 60);
  const upS = upSec % 60;
  const ram = (used.rss / 1024 / 1024).toFixed(1);
  let text = `${readmore}
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  —  online
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ⚡  𝘱𝘪𝘯𝘨    ·  ${latency}ms
│  🕒  𝘶𝘱𝘵𝘪𝘮𝘦  ·  ${upH}h ${upM}m ${upS}s
│  🧠  𝘳𝘢𝘮     ·  ${ram} MB
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_instead of lurking in the shadows_`;
  await james.sendMessage(m.chat, { text }, { quoted: m });
}
break

// owner
case 'owner': {
  // uses global.owner array from your codebase
  const owners = (global.owner || []).map(o => o.replace(/[^0-9]/g, "") + "@s.whatsapp.net");
  await james.sendMessage(m.chat, {
    contacts: owners.map(v => ({ displayName: "Bot Owner", vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:Owner\nTEL;waid:${v.split('@')[0]}:${v.split('@')[0]}\nEND:VCARD` }))
  }, { quoted: m });
}
break

// toimg - convert webp sticker to png (reply to sticker)
case 'toimg': {
  if (!m.quoted) return reply('Reply to a sticker.');
  if (!/webp/.test(mime || '')) return reply('That is not a sticker.');
  try {
    const media = m.quoted;
    const input = await downloadAndSaveMediaMessage(media, `./tmp/stk_${Date.now()}.webp`);
    const output = `./tmp/stk_${Date.now()}.png`;
    // requires ffmpeg installed on host
    exec(`ffmpeg -i "${input}" "${output}"`, async (err) => {
      try {
        if (err) return reply('Conversion failed (is ffmpeg installed?)');
        const img = fs.readFileSync(output);
        await james.sendMessage(m.chat, { image: img }, { quoted: m });
      } catch (e) {
        reply('Error: ' + e.message);
      } finally {
        try { fs.unlinkSync(input) } catch {}
        try { fs.unlinkSync(output) } catch {}
      }
    });
  } catch (e) {
    reply('Failed: ' + e.message);
  }
}
break

// Group: kick (remove), promote, demote
case 'kick': {
  if (!isGroup) return reply('This command is for groups only.');
  if (!isAdmins) return reply('You must be admin to use this.');
  if (!isBotAdmins) return reply('I must be admin to perform this.');
  // target: mention or reply
  const target = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : (m.quoted ? m.quoted.sender : null);
  if (!target) return reply('Mention or reply to the user to kick.');
  try {
    await james.groupParticipantsUpdate(from, [target], 'remove');
    reply('User removed.');
  } catch (e) {
    reply('Failed to remove: ' + e.message);
  }
}
break

case 'promote': {
  if (!isGroup) return reply('Groups only.');
  if (!isAdmins) return reply('You must be admin.');
  if (!isBotAdmins) return reply('Bot must be admin.');
  const target = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : (m.quoted ? m.quoted.sender : null);
  if (!target) return reply('Mention or reply to the user to promote.');
  try {
    await james.groupParticipantsUpdate(from, [target], 'promote');
    reply('User promoted to admin.');
  } catch (e) {
    reply('Failed to promote: ' + e.message);
  }
}
break

case 'demote': {
  if (!isGroup) return reply('Groups only.');
  if (!isAdmins) return reply('You must be admin.');
  if (!isBotAdmins) return reply('Bot must be admin.');
  const target = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : (m.quoted ? m.quoted.sender : null);
  if (!target) return reply('Mention or reply to the user to demote.');
  try {
    await james.groupParticipantsUpdate(from, [target], 'demote');
    reply('User demoted.');
  } catch (e) {
    reply('Failed to demote: ' + e.message);
  }
}
break

// ════════════════════════════════════════════════
// ── MUTE COMMANDS (WhatsApp Group)
// ════════════════════════════════════════════════

case 'wmute':
case 'mute': {
  if (!isGroup) return reply('This command is for groups only.');
  if (!isAdmins && !isOwner) return reply('You need to be a group admin to mute users.');
  if (!isBotAdmins) return reply('I need to be a group admin to enforce mutes (delete messages).');
  const muteTarget = m.mentionedJid && m.mentionedJid[0]
    ? m.mentionedJid[0]
    : (m.quoted ? m.quoted.sender : null);
  if (!muteTarget) return reply('Mention or reply to the user you want to mute.');
  if (muteTarget === botNumber) return reply("I can't mute myself.");
  const tPhone = muteTarget.split('@')[0];
  const isTargetOwner = (global.owner || []).map(v => v.replace(/[^0-9]/g, '')).includes(tPhone);
  if (isTargetOwner) return reply("I can't mute the bot owner.");
  muteUser(from, muteTarget);
  await james.sendMessage(from, {
    text: `🔇 *MUTED*\n@${tPhone} has been muted in this group.\nAll their messages will be deleted automatically.`,
    mentions: [muteTarget]
  }, { quoted: m });
  break;
}

case 'wunmute':
case 'unmute': {
  if (!isGroup) return reply('This command is for groups only.');
  if (!isAdmins && !isOwner) return reply('You need to be a group admin to unmute users.');
  const unmuteTarget = m.mentionedJid && m.mentionedJid[0]
    ? m.mentionedJid[0]
    : (m.quoted ? m.quoted.sender : null);
  if (!unmuteTarget) return reply('Mention or reply to the user you want to unmute.');
  if (!isMuted(from, unmuteTarget)) return reply(`@${unmuteTarget.split('@')[0]} is not muted.`);
  unmuteUser(from, unmuteTarget);
  await james.sendMessage(from, {
    text: `🔊 *UNMUTED*\n@${unmuteTarget.split('@')[0]} has been unmuted and can speak again.`,
    mentions: [unmuteTarget]
  }, { quoted: m });
  break;
}

case 'mutelist': {
  if (!isGroup) return reply('This command is for groups only.');
  const groupMuted = (global.mutedUsers[from] || []);
  if (groupMuted.length === 0) return reply('📋 No users are currently muted in this group.');
  let muteListText = `🔇 *Muted Users in this Group:*\n\n`;
  groupMuted.forEach((jid, i) => {
    muteListText += `${i + 1}. @${jid.split('@')[0]}\n`;
  });
  await james.sendMessage(from, {
    text: muteListText,
    mentions: groupMuted
  }, { quoted: m });
  break;
}

// ── end mute commands ──
// ------------------ PASTE END ------------------
// ---- friends / credits / updates cases ----



case 'credits': {
  // show bot credits / contributors
  const owners = (global.owner || []).map(o => o.replace(/[^0-9]/g, ""));
  const ownerList = owners.length ? owners.map(o => `@${o}`).join(', ') : 'Unknown';
  const pkg = (() => {
    try { return require(path.join(__dirname, 'package.json')); } catch (e) { return {}; }
  })();

  const creditsText = `𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶
╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘥𝘦𝘷      ·  ҲЄƝ
│  𝘩𝘰𝘴𝘵     ·  Andromeda
│  𝘧𝘢𝘮𝘪𝘭𝘺   ·  Andromeda
│  𝘷𝘦𝘳𝘴𝘪𝘰𝘯  ·  ${pkg.version || '1.0'}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
𝒵𝑒𝒹  ·  𝐿𝑜𝓇𝒹 𝐵𝓇𝑜𝓀𝑒𝓃  ·  𝒟𝒹𝑒𝓍  ·  𝒞𝒽𝒶𝓇𝓂𝒶𝒾𝓃𝑒  ·  𝒫𝓇𝒾𝓂𝑒`.trim();
  await james.sendMessage(m.chat, {
    image: thumb,
    caption: creditsText,
    contextInfo: { mentionedJid: owners.map(o => o + '@s.whatsapp.net') }
  }, { quoted: m });
}
break



        case "self": {
                                if (!isOwner) return m.reply("you must be the owner first")
                                reply("succes change status to self")
                                james.public = false
                await james.sendMessage(m.chat, { 
           audio: { url: 'https://files.catbox.moe/kyp1ze.mp3' },
           mimetype: 'audio/mp4', 
           ptt: true 
       },{ quoted: m }
     );
                        }
                        break                              
  case "public": {
                                if (!isOwner) return m.reply ("you must be the owner first")
                                reply("succes change status to public")
                                james.public = true
        await james.sendMessage(m.chat, { 
           audio: { url: 'https://files.catbox.moe/kyp1ze.mp3' },
           mimetype: 'audio/mp4', 
           ptt: true 
       },{ quoted: m }
     );        
                        }
                        break

// ════════════════════════════════════════════════════════════════════
// ── NEW FEATURES (ported from OURIN + brand new AURA system) ──────
// ════════════════════════════════════════════════════════════════════

// ─── TIKTOK DOWNLOAD ────────────────────────────────────────────────
case 'tiktok':
case 'tt': {
  if (!isCmd) break;
  const ttUrl = args[0] || (m.quoted?.text || '').match(/https?:\/\/(vm\.|vt\.|www\.)?tiktok\.com\/\S+/)?.[0];
  if (!ttUrl) return reply('📎 Kirim link TikTok.\n\nContoh: .tiktok https://vm.tiktok.com/xxx');
  james.sendMessage(from, { react: { text: '⏳', key: m.key } });
  try {
    const axios = require('axios');
    const cheerio = require('cheerio');

    async function _ttToken() {
      const r = await axios.get('https://savett.cc/en1/download', { timeout: 15000 });
      return {
        csrf: (r.data.match(/name="csrf_token" value="([^"]+)"/) || [])[1],
        cookie: (r.headers['set-cookie'] || []).map(c => c.split(';')[0]).join('; ')
      };
    }

    const { csrf, cookie } = await _ttToken();
    if (!csrf) return reply('❌ Gagal mengambil token. Coba lagi.');

    const _ttHeaders = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'text/html,application/xhtml+xml',
      'Origin': 'https://savett.cc',
      'Referer': 'https://savett.cc/en1/download',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36',
      Cookie: cookie
    };

    const resHtml = await axios.post(
      'https://savett.cc/en1/download',
      `csrf_token=${encodeURIComponent(csrf)}&url=${encodeURIComponent(ttUrl)}`,
      { headers: _ttHeaders, timeout: 20000 }
    );

    const $ = cheerio.load(resHtml.data);
    const username = $('#video-info h3').first().text().trim() || 'Unknown';
    const duration = $('#video-info p.text-muted').first().text().replace(/Duration:/i, '').trim();

    // Try slides (photo) first
    const slides = $('.carousel-item[data-data]');
    if (slides.length) {
      const urls = [];
      slides.each((_, el) => {
        try {
          const json = JSON.parse($(el).attr('data-data').replace(/&quot;/g, '"'));
          if (Array.isArray(json.URL)) urls.push(...json.URL);
        } catch {}
      });
      if (!urls.length) return reply('❌ Tidak ada media ditemukan.');
      james.sendMessage(from, { react: { text: '📸', key: m.key } });
      await reply(`📸 *TikTok Slideshow*\n👤 ${username}\n🖼️ ${urls.length} foto`);
      for (let i = 0; i < Math.min(urls.length, 10); i++) {
        await james.sendMessage(from, { image: { url: urls[i] }, caption: `${i + 1}/${urls.length}` }, { quoted: m });
      }
      break;
    }

    // Video
    let videoUrl = null;
    $('#formatselect option').each((_, el) => {
      if (videoUrl) return;
      const label = $(el).text().toLowerCase();
      const raw = $(el).attr('value');
      if (!raw || label.includes('watermark')) return;
      try {
        const json = JSON.parse(raw.replace(/&quot;/g, '"'));
        if (json.URL && Array.isArray(json.URL) && json.URL[0]) videoUrl = json.URL[0];
      } catch {}
    });

    if (!videoUrl) return reply('❌ Gagal mendapatkan link download. Link mungkin private atau sudah dihapus.');
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      video: { url: videoUrl },
      caption: `🎵 *TikTok Download*\n👤 ${username}${duration ? `\n⏱️ ${duration}` : ''}`,
      contextInfo: {
        externalAdReply: {
          title: '🎵 TikTok Downloader',
          body: `@${username}`,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1,
          renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch (e) {
    console.error('[tiktok]', e.message);
    reply('❌ Gagal download TikTok: ' + (e.message || 'Unknown error'));
  }
}
break

// ─── INSTAGRAM DOWNLOAD ────────────────────────────────────────────
case 'ig':
case 'instagram': {
  if (!isCmd) break;
  const igUrl = args[0] || '';
  if (!igUrl || !igUrl.includes('instagram.com')) return reply('📎 Kirim link Instagram.\n\nContoh: .ig https://www.instagram.com/p/xxx');
  james.sendMessage(from, { react: { text: '⏳', key: m.key } });
  try {
    const axios = require('axios');
    const igRes = await axios.get(
      `https://api.tiklydown.eu.org/api/download/v2?url=${encodeURIComponent(igUrl)}`,
      { timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    const data = igRes.data;
    if (!data || data.error) return reply('❌ Gagal mengambil media Instagram.');

    const medias = data.medias || [];
    if (!medias.length) return reply('❌ Tidak ada media ditemukan di link tersebut.');

    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    let caption = `📸 *Instagram Download*`;
    if (data.author?.name) caption += `\n👤 ${data.author.name}`;
    if (data.description) caption += `\n📝 ${data.description.slice(0, 200)}`;

    for (let i = 0; i < Math.min(medias.length, 5); i++) {
      const med = medias[i];
      const isVideo = med.type === 'video' || (med.url || '').includes('.mp4');
      const ctxInfo = {
        externalAdReply: {
          title: '📸 Instagram Downloader',
          body: data.author?.name || 'Instagram',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1,
          renderLargerThumbnail: false
        }
      };
      if (isVideo) {
        await james.sendMessage(from, { video: { url: med.url }, caption: i === 0 ? caption : ``, contextInfo: ctxInfo }, { quoted: m });
      } else {
        await james.sendMessage(from, { image: { url: med.url || med.thumbnail }, caption: i === 0 ? caption : ``, contextInfo: ctxInfo }, { quoted: m });
      }
    }
  } catch (e) {
    console.error('[instagram]', e.message);
    reply('❌ Gagal download Instagram: ' + (e.message || 'Unknown error'));
  }
}
break

// ─── WARN SYSTEM ────────────────────────────────────────────────────
case 'warn': {
  if (!isGroup) return reply('🚫 Grup only.');
  if (!isAdmins && !isOwner) return reply('🔒 Harus admin untuk warn member.');
  const warnTarget = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : null);
  if (!warnTarget) return reply('❓ Mention atau reply pesan member yang ingin di-warn.');
  if (warnTarget === sender) return reply('❌ Tidak bisa warn diri sendiri.');
  if (warnTarget === botNumber) return reply('❌ Tidak bisa warn bot.');

  if (!global.jamesWarnData) global.jamesWarnData = {};
  const wReason = args.join(' ').replace(/@\d+/g, '').trim() || 'Tidak ada alasan';
  const wKey = `${from}::${warnTarget}`;
  if (!global.jamesWarnData[wKey]) global.jamesWarnData[wKey] = [];
  global.jamesWarnData[wKey].push({ reason: wReason, by: sender, time: Date.now() });
  const wCount = global.jamesWarnData[wKey].length;
  const MAX_WARN = 3;
  const wNum = warnTarget.split('@')[0];

  if (wCount >= MAX_WARN) {
    try { await james.groupParticipantsUpdate(from, [warnTarget], 'remove'); } catch(e) {}
    global.jamesWarnData[wKey] = [];
    await james.sendMessage(from, {
      text: `⚠️ *WARN ${wCount}/${MAX_WARN}*\n@${wNum} telah di-*kick* karena mencapai batas warn!\n\n📋 Alasan: ${wReason}`,
      mentions: [warnTarget],
      contextInfo: {
        externalAdReply: {
          title: '⚠️ Member Kicked (Max Warn)',
          body: `Warn ${wCount}/${MAX_WARN} - ${wReason}`,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } else {
    await james.sendMessage(from, {
      text: `⚠️ *WARN ${wCount}/${MAX_WARN}*\n@${wNum} mendapat peringatan.\n\n📋 Alasan: ${wReason}\n⚡ Warn ke-${wCount} dari ${MAX_WARN}. Kick otomatis saat warn ke-${MAX_WARN}.`,
      mentions: [warnTarget],
      contextInfo: {
        externalAdReply: {
          title: `⚠️ Warning ${wCount}/${MAX_WARN}`,
          body: wReason,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  }
}
break

case 'warnlist': {
  if (!isGroup) return reply('🚫 Grup only.');
  if (!isAdmins && !isOwner) return reply('🔒 Harus admin.');
  if (!global.jamesWarnData) global.jamesWarnData = {};
  const wEntries = Object.entries(global.jamesWarnData).filter(([k, v]) => k.startsWith(from + '::') && v?.length > 0);
  if (!wEntries.length) return reply('✅ Tidak ada member yang di-warn di grup ini.');
  let wTxt = `⚠️ *WARN LIST*\n\n`;
  const mentions = [];
  wEntries.forEach(([k, warns]) => {
    const jid = k.split('::')[1];
    mentions.push(jid);
    wTxt += `👤 @${jid.split('@')[0]} — *${warns.length}/3* warn\n`;
    warns.forEach((w, i) => { wTxt += `  ${i+1}. ${w.reason}\n`; });
    wTxt += '\n';
  });
  await james.sendMessage(from, {
    text: wTxt, mentions,
    contextInfo: {
      externalAdReply: {
        title: '⚠️ Warn List',
        body: `${wEntries.length} member dengan warn`,
        thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
        mediaType: 1, renderLargerThumbnail: false
      }
    }
  }, { quoted: m });
}
break

case 'resetwarn':
case 'warnreset': {
  if (!isGroup) return reply('🚫 Grup only.');
  if (!isAdmins && !isOwner) return reply('🔒 Harus admin.');
  if (!global.jamesWarnData) global.jamesWarnData = {};
  const rwTarget = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : null);
  if (!rwTarget) return reply('❓ Mention atau reply member yang warnnya ingin direset.');
  const rwKey = `${from}::${rwTarget}`;
  global.jamesWarnData[rwKey] = [];
  await james.sendMessage(from, {
    text: `✅ Warn @${rwTarget.split('@')[0]} telah di-reset.`,
    mentions: [rwTarget],
    contextInfo: {
      externalAdReply: {
        title: '✅ Warn Reset',
        body: `Warn ${rwTarget.split('@')[0]} dihapus`,
        thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
        mediaType: 1, renderLargerThumbnail: false
      }
    }
  }, { quoted: m });
}
break

// ─── POLL ───────────────────────────────────────────────────────────
case 'poll': {
  if (!isGroup) return reply('🚫 Grup only.');
  const pollInput = text.trim();
  if (!pollInput) return reply(
    '📊 *Format Poll:*\n\n.poll Pertanyaan | Opsi1, Opsi2, Opsi3\n\n_Contoh:_\n.poll Makan apa? | Nasi Goreng, Mie Ayam, Bakso'
  );
  const pollParts = pollInput.split('|').map(p => p.trim());
  if (pollParts.length < 2) return reply('❌ Format salah. Gunakan:\n.poll Pertanyaan | Opsi1, Opsi2');
  const pollQuestion = pollParts[0];
  const pollOptions = pollParts[1].split(',').map(o => o.trim()).filter(Boolean);
  if (pollOptions.length < 2) return reply('❌ Minimal 2 pilihan dipisahkan koma.');
  if (pollOptions.length > 12) return reply('❌ Maksimal 12 pilihan.');
  try {
    await james.sendMessage(from, {
      poll: {
        name: pollQuestion,
        values: pollOptions,
        selectableCount: 1
      }
    }, { quoted: m });
  } catch(e) {
    reply('❌ Gagal membuat poll: ' + e.message);
  }
}
break

// ═══════════════════════════════════════════════════════════════════
// ── AURA SYSTEM (brand new — group leaderboard & levels) ──────────
// ═══════════════════════════════════════════════════════════════════

case 'aura': {
  if (!isGroup) return reply('🚫 Perintah ini hanya untuk grup.');

  const subAura = (args[0] || '').toLowerCase();
  const groupAura = global.jamesAuraData[from] || {};

  if (!subAura || subAura === 'help') {
    return await james.sendMessage(from, {
      text:
        `╭━━━━━━━━━━━━━━━━━╮\n` +
        `┃ 🌟 *ᴀᴜʀᴀ sʏsᴛᴇᴍ*\n` +
        `╰━━━━━━━━━━━━━━━━━╯\n\n` +
        `Ranking & level system based on group chat activity.\n\n` +
        `*Perintah:*\n` +
        `▸ *.aura on* — Enable for this group\n` +
        `▸ *.aura off* — Disable for this group\n` +
        `▸ *.aura status* — Show Stats\n` +
        `▸ *.auraboard* — Show leaderboard\n` +
        `▸ *.aurastat* — Check out your aura\n\n` +
        `*Level Aura:*\n` +
        `🌱 Newbie (0–99) → 💫 Rising (100) → ⚡ Active (500)\n` +
        `🔥 Hot (1k) → 💎 Elite (2.5k) → 👑 Legend (5k) → 🌟 Mythic (10k)\n\n` +
        `> _Present status: ${groupAura.enabled ? '✅ ON' : '❌ OFF'}_`,
      contextInfo: {
        externalAdReply: {
          title: '🌟 Aura System',
          body: `Status: ${groupAura.enabled ? 'Active ' : 'Inactive'}`,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: true
        }
      }
    }, { quoted: m });
  }

  if (!isAdmins && !isOwner) return reply('🔒 Only admins can change aura settings.');

  if (subAura === 'on') {
    if (!global.jamesAuraData[from]) global.jamesAuraData[from] = {};
    global.jamesAuraData[from].enabled = true;
    if (!global.jamesAuraData[from].members) global.jamesAuraData[from].members = {};
    _saveAura();
    await james.sendMessage(from, {
      text:
        `╭━━━━━━━━━━━━━━━━━╮\n` +
        `┃ 🌟 *ᴀᴜʀᴀ ᴀᴋᴛɪꜰ!*\n` +
        `╰━━━━━━━━━━━━━━━━━╯\n\n` +
        `✅ Aura System has been *activated* in this group.\n\n` +
        `Every message sent will be counted.\n` +
        `Use *.auraboard* to see the rankings!\n\n` +
        `> _Good luck farming aura! 🌟_`,
      contextInfo: {
        externalAdReply: {
          title: '🌟 Aura System Active!',
          body: 'Start sending messages & climb the ranks!',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: true
        }
      }
    }, { quoted: m });

  } else if (subAura === 'off') {
    if (!global.jamesAuraData[from]) global.jamesAuraData[from] = {};
    global.jamesAuraData[from].enabled = false;
    _saveAura();
    await james.sendMessage(from, {
      text:
        `╭━━━━━━━━━━━━━━━━━╮\n` +
        `┃ 🔕 *ᴀᴜʀᴀ ᴍᴀᴛɪ*\n` +
        `╰━━━━━━━━━━━━━━━━━╯\n\n` +
        `❌ Aura System has been *deactivated*.\n` +
        `Data is not deleted, can be reactivated anytime.`,
      contextInfo: {
        externalAdReply: {
          title: '🔕 Aura System Inactive',
          body: 'Message tracking stopped',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } else if (subAura === 'status') {
    const totalMembers = Object.keys(groupAura.members || {}).length;
    const totalMsgs = Object.values(groupAura.members || {}).reduce((a, v) => a + (v.messages || 0), 0);
    await james.sendMessage(from, {
      text:
        `╭━━━━━━━━━━━━━━━━━╮\n` +
        `┃ 📊 *ᴀᴜʀᴀ sᴛᴀᴛᴜs*\n` +
        `╰━━━━━━━━━━━━━━━━━╯\n\n` +
        `▸ Status: ${groupAura.enabled ? '✅ Active' : '❌ Inactive'}\n` +
        `▸ Total Members Tracked: *${totalMembers}*\n` +
        `▸ Total Messages Recorded: *${totalMsgs.toLocaleString()}*\n\n` +
        `> Use *.auraboard* to see rankings.`,
      contextInfo: {
        externalAdReply: {
          title: '📊 Aura Status',
          body: `${totalMembers} members, ${totalMsgs} messages`,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } else if (subAura === 'reset') {
    if (!isOwner) return reply('🔒 Only bot owner can reset aura data.');
    global.jamesAuraData[from] = { enabled: groupAura.enabled || false, members: {} };
    _saveAura();
    reply('🗑️ Aura data for this group has been reset.');

  } else {
    reply('❓ Unknown sub-command. Type *.aura* for help.');
  }
}
break

// ─── AURA LEADERBOARD ──────────────────────────────────────────────
case 'auraboard':
case 'auralb':
case 'aurarank':
case 'auraleaderboard': {
  if (!isGroup) return reply('🚫 Grup only.');
  const lbData = global.jamesAuraData[from];
  if (!lbData || !lbData.enabled) return reply('❌ Aura has not been activated in this group.\nUse *.aura on* first.');
  const members = lbData.members || {};
  const entries = Object.entries(members)
    .filter(([, v]) => v.messages > 0)
    .sort(([, a], [, b]) => b.messages - a.messages)
    .slice(0, 10);
  if (!entries.length) return reply('📭 No data yet. Send messages to start tracking!');

  const medals = ['🥇', '🥈', '🥉'];
  const mentions = entries.map(([jid]) => jid);

  let lb = `╭━━━━━━━━━━━━━━━━━━╮\n`;
  lb    += `┃ 🌟 *ᴀᴜʀᴀ ʟᴇᴀᴅᴇʀʙᴏᴀʀᴅ*\n`;
  lb    += `╰━━━━━━━━━━━━━━━━━━╯\n\n`;

  entries.forEach(([jid, v], i) => {
    const rank   = medals[i] || `${i + 1}.`;
    const name   = v.name || jid.split('@')[0];
    const msgs   = v.messages || 0;
    const lvl    = _getAuraLevel(msgs);
    const bar    = _auraBar(msgs);
    lb += `${rank} *${name}*\n`;
    lb += `   ${lvl.emoji} ${lvl.title} (Lv.${lvl.level})\n`;
    lb += `   💬 ${msgs.toLocaleString()} messages\n`;
    lb += `   ${bar}\n\n`;
  });

  lb += `> _Top ${entries.length} of ${Object.keys(members).length} active members_`;

  await james.sendMessage(from, {
    text: lb,
    mentions,
    contextInfo: {
      forwardingScore: 9999,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: '120363421884253535@newsletter',
        newsletterName: 'Caelestia',
        serverMessageId: 127
      },
      externalAdReply: {
        title: '🌟 Aura Leaderboard',
        body: `Top ${entries.length} paling aktif di grup ini`,
        thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
        mediaType: 1,
        renderLargerThumbnail: true
      }
    }
  }, { quoted: m });
}
break

// ─── AURA PERSONAL STATS ───────────────────────────────────────────
case 'aurastat':
case 'myaura':
case 'aurastats': {
  if (!isGroup) return reply('🚫 Grup only.');
  const asData = global.jamesAuraData[from];
  if (!asData || !asData.enabled) return reply('❌ Aura has not been activated in this group.');
  const members = asData.members || {};

  let targetJid = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : sender);
  const targetStat = members[targetJid];
  if (!targetStat || !targetStat.messages) {
    return reply(`❓ No aura data yet for @${targetJid.split('@')[0]}. Send messages first!`);
  }

  const msgs   = targetStat.messages;
  const lvl    = _getAuraLevel(msgs);
  const bar    = _auraBar(msgs);
  const tName  = targetStat.name || targetJid.split('@')[0];

  // Calculate rank
  const sorted = Object.entries(members)
    .filter(([, v]) => v.messages > 0)
    .sort(([, a], [, b]) => b.messages - a.messages);
  const myRank = sorted.findIndex(([jid]) => jid === targetJid) + 1;
  const totalTracked = sorted.length;

  // Next level threshold
  const thresholds = [100, 500, 1000, 2500, 5000, 10000];
  const nextThresh  = thresholds[lvl.level - 1];
  const toNext = nextThresh ? nextThresh - msgs : 0;

  let stTxt = `╭━━━━━━━━━━━━━━━━━╮\n`;
  stTxt    += `┃ ✨ *ᴀᴜʀᴀ sᴛᴀᴛs*\n`;
  stTxt    += `╰━━━━━━━━━━━━━━━━━╯\n\n`;
  stTxt    += `👤 *${tName}*\n`;
  stTxt    += `\n`;
  stTxt    += `${lvl.emoji} *${lvl.title}* (Level ${lvl.level})\n`;
  stTxt    += `${bar}\n\n`;
  stTxt    += `╭┈┈ 📊 Stats ┈┈╮\n`;
  stTxt    += `┃ 💬 Messages : *${msgs.toLocaleString()}*\n`;
  stTxt    += `┃ 🏆 Rank    : *#${myRank}* of ${totalTracked}\n`;
  if (toNext > 0) stTxt += `┃ 🎯 Next    : *${toNext.toLocaleString()}* more messages\n`;
  else stTxt += `┃ 🎯 Next  : *MAX LEVEL!* 🌟\n`;
  stTxt    += `╰┈┈┈┈┈┈┈┈┈┈┈┈╯\n\n`;
  stTxt    += `> _Keep going, stay active! 💪_`;

  await james.sendMessage(from, {
    text: stTxt,
    mentions: [targetJid],
    contextInfo: {
      externalAdReply: {
        title: `${lvl.emoji} ${tName} — ${lvl.title}`,
        body: `${msgs.toLocaleString()} messages · Rank #${myRank}`,
        thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
        mediaType: 1,
        renderLargerThumbnail: true
      }
    }
  }, { quoted: m });
}
break

// ════════════════════════════════════════════════
// ── END NEW FEATURES ─────────────────────────
// ════════════════════════════════════════════════

// ─── VOIDBUG COMMAND ─────────────────────────────────────────────────────────
case 'voidbug': {
  if (!isGroup) return reply('🚫 VoidBug is for group chats only.');
  if (!isAdmins && !isOwner) return reply('🔒 Only group admins can manage VoidBug.');

  if (!global.voidBugSettings[from]) global.voidBugSettings[from] = { enabled: false };
  const vbCfg = global.voidBugSettings[from];
  const sub = (args[0] || '').toLowerCase();

  if (sub === 'on') {
    if (!isBotAdmins) return reply('⚠️ I need to be a group admin first. Promote me, then try again.');
    vbCfg.enabled = true;
    saveVoidBugSettings();
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛡️  𝗩𝗼𝗶𝗱𝗕𝘂𝗴  —  𝗔𝗰𝘁𝗶𝘃𝗮𝘁𝗲𝗱
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘴𝘵𝘢𝘵𝘶𝘴      ·  ✅ 𝘰𝘯𝘭𝘪𝘯𝘦
│  𝘱𝘳𝘰𝘵𝘦𝘤𝘵𝘪𝘰𝘯  ·  𝘮𝘢𝘹𝘪𝘮𝘶𝘮
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

𝘞𝘩𝘢𝘵 𝘪𝘵 𝘣𝘭𝘰𝘤𝘬𝘴:
◈  Zalgo / combining-char crash attacks
◈  Unicode null & control-char floods
◈  RTL override exploits (U+202E)
◈  Zero-width character DoS floods
◈  Binary garbage blob attacks
◈  Unicode noncharacter injection

_Normal emoji, long texts, readmore, ASCII art_
_& stylish Unicode fonts will NOT be flagged._`,
      contextInfo: {
        externalAdReply: {
          title: '🛡️ VoidBug Active',
          body: 'Group crash protection online',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: true
        }
      }
    }, { quoted: m });

  } else if (sub === 'off') {
    vbCfg.enabled = false;
    saveVoidBugSettings();
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🔕  𝗩𝗼𝗶𝗱𝗕𝘂𝗴  —  𝗗𝗲𝗮𝗰𝘁𝗶𝘃𝗮𝘁𝗲𝗱
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

Group crash protection is now off.`,
      contextInfo: {
        externalAdReply: {
          title: '🔕 VoidBug Off',
          body: 'Protection disabled',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } else if (sub === 'status') {
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛡️  𝗩𝗼𝗶𝗱𝗕𝘂𝗴  𝗦𝘁𝗮𝘁𝘂𝘀
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘴𝘵𝘢𝘵𝘶𝘴    ·  ${vbCfg.enabled ? '✅ active' : '❌ inactive'}
│  𝘣𝘰𝘵𝘢𝘥𝘮𝘪𝘯  ·  ${isBotAdmins ? '✅ yes' : '⚠️ no (needed)'}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`,
      contextInfo: {
        externalAdReply: {
          title: '🛡️ VoidBug Status',
          body: vbCfg.enabled ? 'Protection active' : 'Protection inactive',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } else {
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🛡️  𝗩𝗼𝗶𝗱𝗕𝘂𝗴
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘨𝘳𝘰𝘶𝘱 𝘤𝘳𝘢𝘴𝘩-𝘣𝘶𝘨 𝘱𝘳𝘰𝘵𝘦𝘤𝘵𝘪𝘰𝘯
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

𝘜𝘴𝘢𝘨𝘦:
◈  .voidbug on      — activate
◈  .voidbug off     — deactivate
◈  .voidbug status  — check status

𝘋𝘦𝘵𝘦𝘤𝘵𝘴:
◈  Zalgo character crash attacks
◈  Unicode crash sequences & nonchars
◈  RTL override exploits
◈  Zero-width DoS floods
◈  Binary garbage blobs

_Safely ignores: normal emoji, long texts,_
_readmore, ASCII art & stylish Unicode fonts._`,
      contextInfo: {
        externalAdReply: {
          title: '🛡️ VoidBug — Group Crash Shield',
          body: 'Intelligent anti-bug protection',
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: true
        }
      }
    }, { quoted: m });
  }
}
break

// ─── YOUTUBE AUDIO (.play / .song / .ytaudio) ────────────────────────────────
case 'play':
case 'song':
case 'ytaudio': {
  if (!q) return reply(
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎵  𝘜𝘴𝘢𝘨𝘦
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.play <song name or YouTube URL>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .play Blinding Lights
◈  .play https://youtu.be/xxxxx`
  );
  james.sendMessage(from, { react: { text: '🎵', key: m.key } });
  try {
    let ytUrl = q;
    let songTitle = q;
    let thumbUrl = 'https://ik.imagekit.io/apexcloud/thumbnail.png';
    let duration = '';

    // Search YouTube if not a URL
    if (!/youtu\.?be/i.test(q)) {
      const searchResults = await yts(q);
      const vid = searchResults.videos[0];
      if (!vid) return reply('❌ No results found for: ' + q);
      ytUrl = vid.url;
      songTitle = vid.title;
      duration = vid.timestamp || '';
      thumbUrl = vid.thumbnail || thumbUrl;
      await james.sendMessage(from, {
        text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎵  𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗶𝗻𝗴
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘵𝘪𝘵𝘭𝘦     ·  ${songTitle}
│  𝘥𝘶𝘳𝘢𝘵𝘪𝘰𝘯  ·  ${duration}
│  𝘷𝘪𝘦𝘸𝘴    ·  ${(vid.views || 0).toLocaleString()}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`,
        contextInfo: {
          externalAdReply: {
            title: '🎵 ' + songTitle,
            body: duration ? `Duration · ${duration}` : 'Caelestia Music',
            thumbnailUrl: thumbUrl,
            mediaType: 1, renderLargerThumbnail: true
          }
        }
      }, { quoted: m });
    }

    // GiftedTech ytaudio API
    const apiRes = await axios.get('https://api.giftedtech.co.ke/api/download/ytaudio', {
      params: { apikey: 'gifted', url: ytUrl, stream: 'true' },
      timeout: 60000
    });
    const data = apiRes.data;
    const dlUrl =
      data?.result?.download_url || data?.data?.download_url ||
      data?.result?.url          || data?.data?.url          ||
      data?.download_url         || data?.url;
    const title = data?.result?.title || data?.data?.title || data?.title || songTitle;

    if (!dlUrl) {
      james.sendMessage(from, { react: { text: '❌', key: m.key } });
      return reply('❌ Could not get audio download link. Try again later.');
    }

    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      audio: { url: dlUrl },
      mimetype: 'audio/mpeg',
      ptt: false,
      contextInfo: {
        externalAdReply: {
          title: '🎵 ' + title,
          body: 'Caelestia Music',
          thumbnailUrl: thumbUrl,
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } catch(e) {
    console.error('[play/ytaudio]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    reply('❌ Failed to download audio: ' + (e.message || 'Unknown error'));
  }
}
break

// ─── YOUTUBE VIDEO (.play2 / .ytvideo) ───────────────────────────────────────
case 'play2':
case 'ytvideo': {
  if (!q) return reply(
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎬  𝘜𝘴𝘢𝘨𝘦
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.play2 <video name or YouTube URL>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .play2 Blinding Lights
◈  .play2 https://youtu.be/xxxxx`
  );
  james.sendMessage(from, { react: { text: '🎬', key: m.key } });
  try {
    let ytUrl = q;
    let videoTitle = q;
    let thumbUrl = 'https://ik.imagekit.io/apexcloud/thumbnail.png';
    let duration = '';

    if (!/youtu\.?be/i.test(q)) {
      const searchResults = await yts(q);
      const vid = searchResults.videos[0];
      if (!vid) return reply('❌ No results found for: ' + q);
      ytUrl = vid.url;
      videoTitle = vid.title;
      duration = vid.timestamp || '';
      thumbUrl = vid.thumbnail || thumbUrl;
      await james.sendMessage(from, {
        text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎬  𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗶𝗻𝗴
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘵𝘪𝘵𝘭𝘦     ·  ${videoTitle}
│  𝘥𝘶𝘳𝘢𝘵𝘪𝘰𝘯  ·  ${duration}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`,
        contextInfo: {
          externalAdReply: {
            title: '🎬 ' + videoTitle,
            body: duration ? `Duration · ${duration}` : 'Caelestia Downloads',
            thumbnailUrl: thumbUrl,
            mediaType: 1, renderLargerThumbnail: true
          }
        }
      }, { quoted: m });
    }

    // GiftedTech ytvideo API
    const apiRes = await axios.get('https://api.giftedtech.co.ke/api/download/ytvideo', {
      params: { apikey: 'gifted', url: ytUrl },
      timeout: 60000
    });
    const data = apiRes.data;
    const dlUrl =
      data?.result?.download_url || data?.data?.download_url ||
      data?.result?.url          || data?.data?.url          ||
      data?.download_url         || data?.url;
    const title = data?.result?.title || data?.data?.title || data?.title || videoTitle;

    if (!dlUrl) {
      james.sendMessage(from, { react: { text: '❌', key: m.key } });
      return reply('❌ Could not get video download link. Try again later.');
    }

    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      video: { url: dlUrl },
      caption: `🎬 *${title}*\n_Caelestia Downloads_`,
      contextInfo: {
        externalAdReply: {
          title: '🎬 ' + title,
          body: 'Caelestia Downloads',
          thumbnailUrl: thumbUrl,
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });

  } catch(e) {
    console.error('[play2/ytvideo]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    reply('❌ Failed to download video: ' + (e.message || 'Unknown error'));
  }
}
break

// ─── SHORTURL (free, no key) ─────────────────────────────────────────────────
case 'shorturl': {
  const urlToShorten = args[0] || '';
  if (!urlToShorten || !/^https?:\/\//i.test(urlToShorten)) {
    return james.sendMessage(m.chat, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🔗  𝗦𝗵𝗼𝗿𝘁 𝗨𝗥𝗟
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.shorturl <url>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .shorturl https://example.com/very/long/url`
    }, { quoted: m });
  }
  try {
    james.sendMessage(from, { react: { text: '🔗', key: m.key } });
    const res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(urlToShorten)}`, { timeout: 12000, responseType: 'text' });
    const shortUrl = (res.data || '').trim();
    if (!shortUrl || !shortUrl.startsWith('http')) throw new Error('TinyURL returned invalid response');
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🔗  𝗦𝗵𝗼𝗿𝘁 𝗨𝗥𝗟
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘰𝘳𝘪𝘨𝘪𝘯𝘢𝘭  ·  ${urlToShorten.length > 48 ? urlToShorten.slice(0, 48) + '…' : urlToShorten}
│  𝘴𝘩𝘰𝘳𝘵    ·  ${shortUrl}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`,
      contextInfo: {
        externalAdReply: {
          title: '🔗 Short URL',
          body: shortUrl,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[shorturl]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Failed to shorten URL. Try again.' }, { quoted: m });
  }
}
break

// ─── SPOTIFY (search on YT → download audio) ──────────────────────────────
case 'spotify': {
  const spInput = text.trim();
  if (!spInput) {
    return james.sendMessage(m.chat, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎧  𝗦𝗽𝗼𝘁𝗶𝗳𝘆
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.spotify <song name or Spotify link>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .spotify Blinding Lights
◈  .spotify https://open.spotify.com/track/xxx`
    }, { quoted: m });
  }
  james.sendMessage(from, { react: { text: '🎧', key: m.key } });
  try {
    let trackName = spInput;

    // If Spotify link — try spotifydown API first
    if (spInput.includes('spotify.com/track/')) {
      const trackId = spInput.match(/track\/([a-zA-Z0-9]+)/)?.[1];
      if (trackId) {
        try {
          const spRes = await axios.get(`https://spotifydown.com/api/download/${trackId}`, {
            headers: { 'User-Agent': 'Mozilla/5.0', 'Origin': 'https://spotifydown.com', 'Referer': 'https://spotifydown.com' },
            timeout: 18000
          });
          if (spRes.data?.success && spRes.data?.link) {
            const { title, artists, link, cover } = spRes.data;
            james.sendMessage(from, { react: { text: '✅', key: m.key } });
            await james.sendMessage(from, {
              audio: { url: link }, mimetype: 'audio/mpeg', ptt: false,
              contextInfo: {
                externalAdReply: {
                  title: '🎧 ' + (title || trackName),
                  body: artists || 'Spotify',
                  thumbnailUrl: cover || 'https://ik.imagekit.io/apexcloud/thumbnail.png',
                  mediaType: 1, renderLargerThumbnail: false
                }
              }
            }, { quoted: m });
            break;
          }
          if (spRes.data?.title && spRes.data?.artist) trackName = `${spRes.data.artist} ${spRes.data.title}`;
        } catch(spErr) { console.log('[spotify] spotifydown fallback to YT'); }
      }
    }

    // Fallback: search YouTube → download via GiftedTech
    const sr = await yts(trackName);
    const vid = sr.videos[0];
    if (!vid) throw new Error('No YouTube results for: ' + trackName);

    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎧  𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗶𝗻𝗴
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘵𝘪𝘵𝘭𝘦  ·  ${vid.title}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`
    }, { quoted: m });

    const apiRes = await axios.get('https://api.giftedtech.co.ke/api/download/ytaudio', {
      params: { apikey: 'gifted', url: vid.url }, timeout: 60000
    });
    const dlUrl = apiRes.data?.result?.download_url || apiRes.data?.data?.download_url || apiRes.data?.result?.url || apiRes.data?.url;
    if (!dlUrl) throw new Error('No audio download link returned');

    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      audio: { url: dlUrl }, mimetype: 'audio/mpeg', ptt: false,
      contextInfo: {
        externalAdReply: {
          title: '🎧 ' + vid.title,
          body: 'Caelestia · Spotify',
          thumbnailUrl: vid.thumbnail || 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[spotify]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Spotify download failed: ' + (e.message || 'Unknown error') }, { quoted: m });
  }
}
break

// ─── INSPIRO ──────────────────────────────────────────────────────────────
case 'inspiro': {
  try {
    james.sendMessage(from, { react: { text: '✨', key: m.key } });
    const res = await axios.get('https://inspirobot.me/api?generate=1', { timeout: 12000, responseType: 'text' });
    const imgUrl = (res.data || '').trim();
    if (!imgUrl || !imgUrl.startsWith('http')) throw new Error('Invalid Inspirobot response');
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      image: { url: imgUrl },
      caption: `✨ *Inspiro*\n_Caelestia · InspiroBot_`,
      contextInfo: {
        externalAdReply: {
          title: '✨ AI Inspiration',
          body: 'Caelestia · InspiroBot',
          thumbnailUrl: imgUrl,
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[inspiro]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Failed to get inspirational image. Try again.' }, { quoted: m });
  }
}
break

// ─── GENIMG (Pollinations AI — free, no key) ──────────────────────────────
case 'genimg':
case 'genim': {
  const genPrompt = text.trim();
  if (!genPrompt) {
    return james.sendMessage(m.chat, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🎨  𝗔𝗜 𝗜𝗺𝗮𝗴𝗲 𝗚𝗲𝗻
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.genimg <prompt>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .genimg a cyberpunk city at night
◈  .genimg anime girl in space, digital art`
    }, { quoted: m });
  }
  james.sendMessage(from, { react: { text: '🎨', key: m.key } });
  try {
    const seed = Math.floor(Math.random() * 99999);
    const encodedPrompt = encodeURIComponent(genPrompt);
    const imgUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=turbo&width=1024&height=1024&seed=${seed}&nologo=true`;
    const imgRes = await axios.get(imgUrl, {
      responseType: 'arraybuffer',
      timeout: 90000,
      maxRedirects: 10,
      validateStatus: s => s === 200
    });
    const ct = imgRes.headers['content-type'] || '';
    if (!ct.startsWith('image/')) throw new Error(`Unexpected content-type: ${ct}`);
    const imgBuf = Buffer.from(imgRes.data);
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      image: imgBuf,
      caption: `🎨 *AI Image*\n\n_Prompt: ${genPrompt}_\n\n_Caelestia · Pollinations AI_`,
      contextInfo: {
        externalAdReply: {
          title: '🎨 AI Generated Image',
          body: genPrompt.slice(0, 50),
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[genimg]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Image generation failed. Try a different prompt or try again later.' }, { quoted: m });
  }
}
break

// ─── FFLUX (Flux AI via Pollinations — free) ──────────────────────────────
case 'fflux': {
  const fluxPrompt = text.trim();
  if (!fluxPrompt) {
    return james.sendMessage(m.chat, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ⚡  𝗙𝗹𝘂𝘅 𝗔𝗜
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.fflux <prompt>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .fflux ultra realistic portrait photography
◈  .fflux cinematic sci-fi landscape 8K`
    }, { quoted: m });
  }
  james.sendMessage(from, { react: { text: '⚡', key: m.key } });
  try {
    const seed = Math.floor(Math.random() * 99999);
    const enhancedPrompt = fluxPrompt + ', ultra detailed, high quality, photorealistic';
    const encodedPrompt  = encodeURIComponent(enhancedPrompt);
    const imgUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=flux&width=1024&height=1024&seed=${seed}&nologo=true`;
    const imgRes = await axios.get(imgUrl, {
      responseType: 'arraybuffer',
      timeout: 90000,
      maxRedirects: 10,
      validateStatus: s => s === 200
    });
    const imgBuf = Buffer.from(imgRes.data);
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      image: imgBuf,
      caption: `⚡ *Flux AI*\n\n_Prompt: ${fluxPrompt}_\n\n_Caelestia · Flux Model_`,
      contextInfo: {
        externalAdReply: {
          title: '⚡ Flux AI Image',
          body: fluxPrompt.slice(0, 50),
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[fflux]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Flux generation failed. Try again later.' }, { quoted: m });
  }
}
break

// ─── REMOVEBG ─────────────────────────────────────────────────────────────
case 'removebg': {
  if (!m.quoted) return james.sendMessage(m.chat, { text: '↩️ Reply to an image to remove its background.' }, { quoted: m });
  if (!/image/.test(mime || '')) return james.sendMessage(m.chat, { text: '↩️ That is not an image. Reply to an image message.' }, { quoted: m });
  const apiKey = process.env.REMOVEBG_KEY || '';
  if (!apiKey) return james.sendMessage(m.chat, { text: '⚙️ REMOVEBG_KEY is not set in .env. Get a free key at remove.bg and add it.' }, { quoted: m });
  james.sendMessage(from, { react: { text: '🖼️', key: m.key } });
  try {
    const stream = await downloadContentFromMessage(m.quoted.msg || m.quoted, 'image');
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const imgBuf = Buffer.concat(chunks);
    const base64 = imgBuf.toString('base64');
    const bgRes = await axios.post('https://api.remove.bg/v1.0/removebg',
      `image_file_b64=${encodeURIComponent(base64)}&size=auto`,
      {
        headers: {
          'X-Api-Key': apiKey,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: 50 * 1024 * 1024
      }
    );
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      image: Buffer.from(bgRes.data),
      caption: '🖼️ *Background Removed*\n_Caelestia · RemoveBG_',
      mimetype: 'image/png'
    }, { quoted: m });
  } catch(e) {
    console.error('[removebg]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    const errMsg = e.response?.status === 402 ? '❌ RemoveBG quota exceeded. Try again tomorrow or upgrade your key.' :
                   e.response?.status === 403 ? '❌ Invalid RemoveBG API key. Check your REMOVEBG_KEY in .env.' :
                   '❌ Background removal failed: ' + (e.message || 'Unknown error');
    james.sendMessage(m.chat, { text: errMsg }, { quoted: m });
  }
}
break

// ─── FACEBOOK DOWNLOAD ────────────────────────────────────────────────────
case 'facebook':
case 'fb': {
  const fbUrl = args[0] || '';
  if (!fbUrl || !fbUrl.includes('facebook.com')) {
    return james.sendMessage(m.chat, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📘  𝗙𝗮𝗰𝗲𝗯𝗼𝗼𝗸
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.facebook <Facebook video URL>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .fb https://www.facebook.com/reel/xxx`
    }, { quoted: m });
  }
  james.sendMessage(from, { react: { text: '⏳', key: m.key } });
  try {
    // Try GiftedTech FB downloader
    let dlUrl = null; let title = 'Facebook Video';
    try {
      const fbRes = await axios.get('https://api.giftedtech.co.ke/api/download/fbdl', {
        params: { apikey: 'gifted', url: fbUrl }, timeout: 30000
      });
      dlUrl = fbRes.data?.result?.download_url || fbRes.data?.data?.download_url || fbRes.data?.result?.url || fbRes.data?.url;
      title = fbRes.data?.result?.title || fbRes.data?.data?.title || title;
    } catch(e1) { console.log('[facebook] primary API failed:', e1.message); }

    // Fallback: tiklydown
    if (!dlUrl) {
      const altRes = await axios.get(`https://api.tiklydown.eu.org/api/download/v2?url=${encodeURIComponent(fbUrl)}`, { timeout: 20000 });
      dlUrl = altRes.data?.medias?.[0]?.url;
      if (altRes.data?.description) title = altRes.data.description.slice(0, 80);
    }

    if (!dlUrl) throw new Error('No download URL found for this Facebook video');

    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      video: { url: dlUrl },
      caption: `📘 *Facebook Download*\n_${title}_\n\n_Caelestia Downloads_`,
      contextInfo: {
        externalAdReply: {
          title: '📘 Facebook Downloader',
          body: title.slice(0, 50),
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[facebook]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ Facebook download failed: ' + (e.message || 'Unknown error') }, { quoted: m });
  }
}
break

// ─── ANTIDELETE ───────────────────────────────────────────────────────────
case 'antidelete': {
  if (!isGroup) return james.sendMessage(m.chat, { text: '🚫 Group only.' }, { quoted: m });
  if (!isAdmins && !isOwner) return james.sendMessage(m.chat, { text: '🔒 Admins only.' }, { quoted: m });
  if (!global.antideleteSettings) global.antideleteSettings = {};
  const adSub = (args[0] || '').toLowerCase();
  if (adSub === 'on') {
    global.antideleteSettings[from] = true;
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🔄  𝗔𝗻𝘁𝗶𝗗𝗲𝗹𝗲𝘁𝗲  ·  𝗢𝗡
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

Deleted messages will be recovered and re-sent to this group.`
    }, { quoted: m });
  } else if (adSub === 'off') {
    global.antideleteSettings[from] = false;
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🔄  𝗔𝗻𝘁𝗶𝗗𝗲𝗹𝗲𝘁𝗲  ·  𝗢𝗙𝗙
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄`
    }, { quoted: m });
  } else {
    const st = global.antideleteSettings[from] ? '🟢 ON' : '🔴 OFF';
    await james.sendMessage(from, {
      text: `*AntiDelete* [${st}]\n\nUsage:\n.antidelete on\n.antidelete off\n\nRecovers and re-sends deleted messages in this group.`
    }, { quoted: m });
  }
}
break

// ─── TAGALLRISK (chunked tagall — safe for large groups) ──────────────────
case 'tagallrisk': {
  if (!isGroup) return james.sendMessage(m.chat, { text: '🚫 Groups only.' }, { quoted: m });
  if (!isAdmins && !isOwner) return james.sendMessage(m.chat, { text: '🔒 Only group admins can use this.' }, { quoted: m });
  const trMembers = participants.map(p => p.jid || p.id).filter(j => j && j !== botNumber);
  if (!trMembers.length) return james.sendMessage(m.chat, { text: '❌ No members to tag.' }, { quoted: m });
  const trMsg = q || 'Attention everyone —';
  const CHUNK_SIZE = 50;
  const CHUNK_DELAY = 4000;
  const totalChunks = Math.ceil(trMembers.length / CHUNK_SIZE);

  await james.sendMessage(from, {
    text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  📢  𝗧𝗮𝗴𝗔𝗹𝗹 𝗥𝗶𝘀𝗸
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘮𝘦𝘮𝘣𝘦𝘳𝘴  ·  ${trMembers.length}
│  𝘤𝘩𝘶𝘯𝘬𝘴   ·  ${totalChunks} × ${CHUNK_SIZE}
│  𝘥𝘦𝘭𝘢𝘺    ·  ${CHUNK_DELAY / 1000}s between each
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_Sending in safe chunks to avoid bans..._`
  }, { quoted: m });

  for (let i = 0; i < trMembers.length; i += CHUNK_SIZE) {
    const chunk = trMembers.slice(i, i + CHUNK_SIZE);
    const chunkNum = Math.floor(i / CHUNK_SIZE) + 1;
    const mention  = chunk.map(j => `@${j.split('@')[0]}`).join(' ');
    try {
      await james.sendMessage(from, {
        text: `${trMsg}\n\n${mention}\n\n_[${chunkNum}/${totalChunks}]_`,
        mentions: chunk
      });
      if (i + CHUNK_SIZE < trMembers.length) await new Promise(r => setTimeout(r, CHUNK_DELAY));
    } catch(e) {
      console.error('[tagallrisk] chunk error:', e.message);
      await new Promise(r => setTimeout(r, CHUNK_DELAY * 2));
    }
  }
  await james.sendMessage(from, {
    text: `✅ TagAll Risk complete — *${trMembers.length}* members tagged in *${totalChunks}* chunks.`
  }, { quoted: m });
}
break

// ─── AI CHAT (.ai / .gpt / .ask) ─────────────────────────────────────────────
case 'ai':
case 'gpt':
case 'ask': {
  if (!q) return james.sendMessage(m.chat, {
    text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🤖  𝗔𝗜 𝗖𝗵𝗮𝘁
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.ai <your message>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .ai who made you?
◈  .gpt explain quantum computing
◈  .ask what is the meaning of life`
  }, { quoted: m });
  james.sendMessage(from, { react: { text: '🤖', key: m.key } });
  try {
    const aiRes = await axios.get('https://api.giftedtech.co.ke/api/ai/gpt4', {
      params: { apikey: 'gifted', q: q },
      timeout: 30000
    });
    const reply_text =
      aiRes.data?.result  ||
      aiRes.data?.data    ||
      aiRes.data?.message ||
      aiRes.data?.response ||
      (typeof aiRes.data === 'string' ? aiRes.data : null);
    if (!reply_text) throw new Error('Empty AI response');
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  🤖  𝗔𝗜
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘲  ·  ${q.slice(0, 60)}${q.length > 60 ? '…' : ''}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

${reply_text}

_Caelestia · AI_`,
      contextInfo: {
        externalAdReply: {
          title: '🤖 Caelestia AI',
          body: q.slice(0, 60),
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[ai]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: '❌ AI failed to respond. Try again later.' }, { quoted: m });
  }
}
break

// ─── CURRENCY CONVERSION (.currency / .convert / .fx) ────────────────────────
case 'currency':
case 'convert':
case 'fx': {
  // Formats: .currency 100 USD NGN  |  .currency USD NGN  |  .currency USD to NGN
  const rawArgs = q.trim().toUpperCase().replace(/\bTO\b/g, '').split(/\s+/).filter(Boolean);
  let amount = 1, fromCur = '', toCur = '';
  if (!isNaN(rawArgs[0])) {
    [amount, fromCur, toCur] = [parseFloat(rawArgs[0]), rawArgs[1], rawArgs[2]];
  } else {
    [fromCur, toCur] = [rawArgs[0], rawArgs[1]];
  }
  if (!fromCur || !toCur) return james.sendMessage(m.chat, {
    text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  💱  𝗖𝘂𝗿𝗿𝗲𝗻𝗰𝘆
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄

.currency <amount> <FROM> <TO>

𝘌𝘹𝘢𝘮𝘱𝘭𝘦:
◈  .currency 100 USD NGN
◈  .convert 50 EUR GBP
◈  .fx USD to JPY`
  }, { quoted: m });
  james.sendMessage(from, { react: { text: '💱', key: m.key } });
  try {
    const rateRes = await axios.get(`https://open.er-api.com/v6/latest/${fromCur}`, { timeout: 12000 });
    const rates = rateRes.data?.rates;
    if (!rates || rateRes.data?.result === 'error') throw new Error(rateRes.data?.['error-type'] || 'Invalid currency code');
    const rate = rates[toCur];
    if (!rate) throw new Error(`Unknown currency: ${toCur}`);
    const converted = (amount * rate).toFixed(4);
    const rateStr = rate.toFixed(6);
    james.sendMessage(from, { react: { text: '✅', key: m.key } });
    await james.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  💱  𝗖𝘂𝗿𝗿𝗲𝗻𝗰𝘆
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  ${amount.toLocaleString()} ${fromCur}  =  *${converted} ${toCur}*
├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
│  𝘳𝘢𝘵𝘦  ·  1 ${fromCur} = ${rateStr} ${toCur}
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
_Caelestia · Live Exchange Rates_`,
      contextInfo: {
        externalAdReply: {
          title: `💱 ${fromCur} → ${toCur}`,
          body: `${amount} ${fromCur} = ${converted} ${toCur}`,
          thumbnailUrl: 'https://ik.imagekit.io/apexcloud/thumbnail.png',
          mediaType: 1, renderLargerThumbnail: false
        }
      }
    }, { quoted: m });
  } catch(e) {
    console.error('[currency]', e.message);
    james.sendMessage(from, { react: { text: '❌', key: m.key } });
    james.sendMessage(m.chat, { text: `❌ ${e.message || 'Currency conversion failed. Check the currency codes and try again.'}` }, { quoted: m });
  }
}
break

default:
            if (!isOwner) break; // Only owner can use eval/exec

                try {
                    const code = body.trim();

                    // Async eval with <>
                    if (code.startsWith('<')) {
                        const js = code.slice(1);
                        const output = await eval(`(async () => { ${js} })()`);
                        await reply(typeof output === 'string' ? output : JSON.stringify(output, null, 4));
                    } 
                    // Sync eval with >
                    else if (code.startsWith('>')) {
                        const js = code.slice(1);
                        let evaled = await eval(js);
                        if (typeof evaled !== 'string') evaled = util.inspect(evaled, { depth: 0 });
                        await reply(evaled);
                    } 
                    // Shell exec with $
                    else if (code.startsWith('$')) {
                        const cmd = code.slice(1);
                        exec(cmd, (err, stdout, stderr) => {
                            if (err) return reply(`❌ Error:\n${err.message}`);
                            if (stderr) return reply(`⚠️ Stderr:\n${stderr}`);
                            if (stdout) return reply(`✅ Output:\n${stdout}`);
                        });
                    }
                } catch (err) {
                    console.error("Owner eval/exec error:", err);
                    await reply(`❌ Eval/Exec failed:\n${err.message}`);
                }

                break;

// ── VIEW-ONCE RECOVERY ───────────────────────────────────────────────────────
// .vv  — resend recovered media in the current chat
// .vvi — send recovered media to your DM (private)
case 'vv':
case 'vvi': {
  if (!m.quoted) return reply('↩️ Reply to a view-once image or video to recover it.');

  // m.quoted is already unwrapped by smsg() — use the raw contextInfo quotedMessage instead
  const rawQuoted = m.msg?.contextInfo?.quotedMessage || m.quoted?.message || {};

  // unwrap viewOnce envelope (v1, v2, v2Extension) or any quoted media
  const inner =
    rawQuoted.viewOnceMessage?.message ||
    rawQuoted.viewOnceMessageV2?.message ||
    rawQuoted.viewOnceMessageV2Extension?.message ||
    rawQuoted;

  const mtype = ['imageMessage', 'videoMessage', 'audioMessage']
    .find(k => inner[k]);

  if (!mtype) return reply('❌ No recoverable media found. Make sure you replied to a view-once image/video.');

  const mediaMsg = inner[mtype];

  // download the media bytes
  let buf;
  try {
    const mediaType = mtype.replace('Message', '');
    const stream = await downloadContentFromMessage(mediaMsg, mediaType);
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    buf = Buffer.concat(chunks);
  } catch (dlErr) {
    return reply(`❌ Download failed: ${dlErr?.message || dlErr}`);
  }

  const caption = mediaMsg.caption ? `${mediaMsg.caption}\n\n🔓 _Recovered view-once_` : '🔓 _Recovered view-once_';
  const dest = command === 'vvi' ? m.sender : m.chat;

  try {
    if (mtype === 'imageMessage') {
      await james.sendMessage(dest, { image: buf, caption });
    } else if (mtype === 'videoMessage') {
      await james.sendMessage(dest, { video: buf, caption, mimetype: mediaMsg.mimetype || 'video/mp4' });
    } else if (mtype === 'audioMessage') {
      await james.sendMessage(dest, { audio: buf, mimetype: mediaMsg.mimetype || 'audio/ogg; codecs=opus', ptt: !!mediaMsg.ptt });
    }
    if (command === 'vvi' && dest !== m.chat) {
      await james.sendMessage(m.chat, { text: '📩 Sent to your DM!' }, { quoted: m });
    }
  } catch (sendErr) {
    reply(`❌ Failed to send: ${sendErr?.message || sendErr}`);
  }
}
break

// ── AUTOREPLY command ────────────────────────────────────────────────────────
case 'autoreply': {
  if (!isOwner) return reply('Owner only.');
  const sub = args[0]?.toLowerCase();
  if (sub === 'on') {
    global.autoreplySettings.enabled = true;
    saveAutoreplySettings();
    reply('✅ Autoreply enabled.');
  } else if (sub === 'off') {
    global.autoreplySettings.enabled = false;
    saveAutoreplySettings();
    reply('✅ Autoreply disabled.');
  } else if (sub === 'add') {
    // .autoreply add trigger | response
    const rest = args.slice(1).join(' ');
    const sepIdx = rest.indexOf('|');
    if (sepIdx === -1) return reply('Usage: .autoreply add <trigger> | <response>');
    const trigger = rest.slice(0, sepIdx).trim();
    const response = rest.slice(sepIdx + 1).trim();
    if (!trigger || !response) return reply('Both trigger and response are required.');
    const pairs = global.autoreplySettings.pairs || [];
    const existing = pairs.findIndex(p => p.trigger.toLowerCase() === trigger.toLowerCase());
    if (existing >= 0) pairs[existing].response = response;
    else pairs.push({ trigger, response });
    global.autoreplySettings.pairs = pairs;
    saveAutoreplySettings();
    reply(`✅ Autoreply added:\n*Trigger:* ${trigger}\n*Response:* ${response}`);
  } else if (sub === 'remove' || sub === 'delete') {
    const trigger = args.slice(1).join(' ').trim();
    if (!trigger) return reply('Usage: .autoreply remove <trigger>');
    const before = (global.autoreplySettings.pairs || []).length;
    global.autoreplySettings.pairs = (global.autoreplySettings.pairs || []).filter(p => p.trigger.toLowerCase() !== trigger.toLowerCase());
    saveAutoreplySettings();
    const after = global.autoreplySettings.pairs.length;
    reply(before > after ? `✅ Removed trigger: "${trigger}"` : `❌ Trigger not found: "${trigger}"`);
  } else if (sub === 'list') {
    const pairs = global.autoreplySettings.pairs || [];
    if (!pairs.length) return reply('No autoreply pairs set. Use .autoreply add <trigger> | <response>');
    const status = global.autoreplySettings.enabled ? '🟢 on' : '🔴 off';
    let list = `╭┄ *Autoreply* [${status}]\n`;
    pairs.forEach((p, i) => { list += `│ ${i+1}. *${p.trigger}* → ${p.response.slice(0,40)}${p.response.length>40?'...':''}\n`; });
    list += '╰┄';
    reply(list);
  } else {
    reply(`*Autoreply Commands*\n.autoreply on/off\n.autoreply add <trigger> | <response>\n.autoreply remove <trigger>\n.autoreply list`);
  }
}
break

// ── ANTISPAM command ─────────────────────────────────────────────────────────
case 'antispam': {
  if (!isOwner && !isAdmins) return reply('Admins only.');
  if (!isGroup) return reply('Group only.');
  const sub = args[0]?.toLowerCase();
  const cfg = getSpamConfig(from);
  if (sub === 'on') {
    cfg.modeGroup = 'on';
    saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);
    reply(`✅ AntiSpam *ON* for this group.\nThreshold: ${cfg.threshold} msgs / ${Math.round(cfg.windowMs/1000)}s`);
  } else if (sub === 'off') {
    cfg.modeGroup = 'off';
    saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);
    reply('✅ AntiSpam *OFF* for this group.');
  } else if (sub === 'set' && args[1]) {
    cfg.threshold = parseInt(args[1]) || 5;
    saveJsonSafe(ANTISPAM_FILE, global.antispamSettings);
    reply(`✅ AntiSpam threshold set to *${cfg.threshold}* messages.`);
  } else {
    const st = cfg.modeGroup === 'on' ? '🟢 ON' : '🔴 OFF';
    reply(`*AntiSpam* [${st}]\nThreshold: ${cfg.threshold} msgs / ${Math.round(cfg.windowMs/1000)}s\n\nUsage:\n.antispam on\n.antispam off\n.antispam set <number>`);
  }
}
break

// ── ANTIMEDIA command ────────────────────────────────────────────────────────
case 'antimedia': {
  if (!isOwner && !isAdmins) return reply('Admins only.');
  if (!isGroup) return reply('Group only.');
  const sub = args[0]?.toLowerCase();
  const cfg = getAntimediaConfig(from);
  if (sub === 'on') {
    cfg.group = 'on';
    saveJsonSafe(ANTIMEDIA_FILE, global.antimediaSettings);
    reply('✅ AntiMedia *ON* for this group.\nAll media will be deleted (make me admin first).');
  } else if (sub === 'off') {
    cfg.group = 'off';
    saveJsonSafe(ANTIMEDIA_FILE, global.antimediaSettings);
    reply('✅ AntiMedia *OFF* for this group.');
  } else {
    const st = cfg.group === 'on' ? '🟢 ON' : '🔴 OFF';
    reply(`*AntiMedia* [${st}]\n\nUsage:\n.antimedia on\n.antimedia off`);
  }
}
break

// ── WELCOME command ──────────────────────────────────────────────────────────
case 'welcome': {
  if (!isOwner && !isAdmins) return reply('Admins only.');
  if (!isGroup) return reply('Group only.');
  const sub = args[0]?.toLowerCase();
  if (!global.welcomeSettings[from]) global.welcomeSettings[from] = { enabled: false, sendImage: true, template: '' };
  const cfg = global.welcomeSettings[from];
  if (sub === 'on') {
    cfg.enabled = true;
    saveWelcomeSettings();
    reply('✅ Welcome messages *ON* for this group.');
  } else if (sub === 'off') {
    cfg.enabled = false;
    saveWelcomeSettings();
    reply('✅ Welcome messages *OFF* for this group.');
  } else if (sub === 'setmsg') {
    const msg = args.slice(1).join(' ');
    if (!msg) return reply('Usage: .welcome setmsg <message>\nPlaceholders: {{user}} {{group}} {{member_count}}');
    cfg.template = msg;
    saveWelcomeSettings();
    reply(`✅ Welcome message set.\nPlaceholders: {{user}}, {{group}}, {{member_count}}`);
  } else if (sub === 'image') {
    cfg.sendImage = args[1]?.toLowerCase() !== 'off';
    saveWelcomeSettings();
    reply(`✅ Welcome image: ${cfg.sendImage ? 'ON' : 'OFF'}`);
  } else {
    const st = cfg.enabled ? '🟢 ON' : '🔴 OFF';
    reply(`*Welcome* [${st}]\n\nUsage:\n.welcome on\n.welcome off\n.welcome setmsg <message>\n.welcome image on/off\n\nPlaceholders: {{user}} {{group}} {{member_count}}`);
  }
}
break

// ── LGOODBYE command ─────────────────────────────────────────────────────────
case 'lgoodbye':
case 'goodbye': {
  if (!isOwner && !isAdmins) return reply('Admins only.');
  if (!isGroup) return reply('Group only.');
  const sub = args[0]?.toLowerCase();
  if (!global.goodbyeSettings[from]) global.goodbyeSettings[from] = { enabled: false, sendImage: false, template: '' };
  const cfg = global.goodbyeSettings[from];
  if (sub === 'on') {
    cfg.enabled = true;
    saveGoodbyeSettings();
    reply('✅ Goodbye messages *ON* for this group.');
  } else if (sub === 'off') {
    cfg.enabled = false;
    saveGoodbyeSettings();
    reply('✅ Goodbye messages *OFF* for this group.');
  } else if (sub === 'setmsg') {
    const msg = args.slice(1).join(' ');
    if (!msg) return reply('Usage: .lgoodbye setmsg <message>\nPlaceholders: {{user}} {{group}} {{member_count}}');
    cfg.template = msg;
    saveGoodbyeSettings();
    reply(`✅ Goodbye message set.\nPlaceholders: {{user}}, {{group}}, {{member_count}}`);
  } else {
    const st = cfg.enabled ? '🟢 ON' : '🔴 OFF';
    reply(`*Goodbye* [${st}]\n\nUsage:\n.lgoodbye on\n.lgoodbye off\n.lgoodbye setmsg <message>`);
  }
}
break

        }
    } catch (err) {
        console.log(require("util").format(err));
    }
}

// ── Module-level welcome/goodbye export (accessible from index.js) ────────────
{
  const _wf = path.join(__dirname, 'welcome_settings.json');
  const _gf = path.join(__dirname, 'goodbye_settings.json');
  if (!global.welcomeSettings) {
    try { global.welcomeSettings = fs.existsSync(_wf) ? JSON.parse(fs.readFileSync(_wf,'utf8')||'{}') : {}; }
    catch(e) { global.welcomeSettings = {}; }
  }
  if (!global.goodbyeSettings) {
    try { global.goodbyeSettings = fs.existsSync(_gf) ? JSON.parse(fs.readFileSync(_gf,'utf8')||'{}') : {}; }
    catch(e) { global.goodbyeSettings = {}; }
  }
}

module.exports.welcomeParticipantUpdate = async function(conn, update) {
  try {
    if (!update || !update.id || !Array.isArray(update.participants)) return;
    const chatId = update.id;
    const action = update.action;
    if (action !== 'add' && action !== 'remove') return;
    const isJoin = action === 'add';
    const cfg = isJoin
      ? ((global.welcomeSettings && global.welcomeSettings[chatId]) || { enabled: false })
      : ((global.goodbyeSettings && global.goodbyeSettings[chatId]) || { enabled: false });
    if (!cfg.enabled) return;
    let subject = chatId, memberCount = 0;
    try {
      const _c = _gmCache[chatId]; const _now = Date.now();
      const meta = (_c && _now - _c.ts < _GM_TTL) ? _c.data : await conn.groupMetadata(chatId).catch(() => ({}));
      if (meta.subject) subject = meta.subject;
      memberCount = meta.participants ? meta.participants.length : 0;
      _gmCache[chatId] = { data: meta, ts: Date.now() };
    } catch(e) {}
    for (const participant of update.participants) {
      const user = participant.split('@')[0];
      const mentions = [participant];
      const defaultTpl = isJoin
        ? `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  🌟  𝗪𝗲𝗹𝗰𝗼𝗺𝗲\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n👤  @{{user}}\n🏠  {{group}}\n👥  {{member_count}} members\n\n_Welcome to the group — say hi!_`
        : `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  👋  𝗚𝗼𝗼𝗱𝗯𝘆𝗲\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n👤  @{{user}}\n🏠  {{group}}\n👥  {{member_count}} left\n\n_Take care — see you around._`;
      const template = (cfg.template && cfg.template.trim()) ? cfg.template : defaultTpl;
      let text = template
        .replace(/\{\{user\}\}/g, user)
        .replace(/\{\{user_mention\}\}/g, '@' + user)
        .replace(/\{\{group\}\}/g, subject)
        .replace(/\{\{member_count\}\}/g, String(memberCount));
      let pic = null;
      if (cfg.sendImage && isJoin) {
        try {
          pic = await conn.profilePictureUrl(participant, 'image').catch(() => null);
          if (!pic) pic = await conn.profilePictureUrl(chatId, 'image').catch(() => null);
        } catch(e) {}
      }
      try {
        if (pic) await conn.sendMessage(chatId, { image: { url: pic }, caption: text, mentions });
        else await conn.sendMessage(chatId, { text, mentions });
      } catch(e) {
        try { await conn.sendMessage(chatId, { text, mentions }); } catch(e2) {}
      }
    }
  } catch(err) {}
};

let file = require.resolve(__filename)
require('fs').watchFile(file, () => {
  require('fs').unwatchFile(file)
  console.log('\x1b[0;32m'+__filename+' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
