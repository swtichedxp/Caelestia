/*
┌─────────────────────────────┐
│         Caelestia           │
└─────────────────────────────┘
*/
module.exports = (bot) => {
  bot.onText(/\/ping/, (msg) => {
    const t = Date.now();
    bot.sendMessage(msg.chat.id, '⏳ Measuring...')
      .then(sent => {
        const latency = Date.now() - t;
        bot.editMessageText(
          `╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  𝒞𝒶𝑒𝓁𝑒𝓈𝓉𝒾𝒶  —  online\n├┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n│  ⚡  ping   ·  ${latency}ms\n│  🟢  status ·  Active\n╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n_instead of lurking in the shadows_`,
          { chat_id: msg.chat.id, message_id: sent.message_id }
        );
      }).catch(console.error);
  });
};
