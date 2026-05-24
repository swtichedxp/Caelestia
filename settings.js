/*
┌─────────────────────────────┐
│         Caelestia           │
├─────────────────────────────┤
│ bot  : Caelestia            │
│ dev  : ҲЄƝ                  │
│ tg   : t.me/andromedaxs     │
└─────────────────────────────┘
*/
const fs = require('fs')

global.xprefix = '.'
global.footer  = 'Caelestia'
global.owner   = ["7422204027"]
global.autoFollowNewsletters    = ["120363351424590490@newsletter"]
global.autoReactNewsletterEmoji = "🔔"
global.newsletterFollowOnConnect = true
global.forwardNewsletterToOwners = false

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(`Update File: ${__filename}`)
  delete require.cache[file]
  require(file)
})
