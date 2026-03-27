const mineflayer = require('mineflayer')
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')
const { GoalNear, GoalBlock } = goals

const bot = mineflayer.createBot({
  host: 'juanma180912.aternos.me',
  port: 63438,
  username: 'momenaso',
  version: false
})

bot.loadPlugin(pathfinder)

let mcData
let defaultMove

// Sistema de "economía" simple
let inventoryCoins = {}
let tradeMode = false

bot.once('spawn', () => {
  mcData = require('minecraft-data')(bot.version)
  defaultMove = new Movements(bot, mcData)
  bot.pathfinder.setMovements(defaultMove)

  bot.chat('Hola, soy momenaso el aldeano 😎')
})

// Detectar día/noche
bot.on('time', async () => {
  const time = bot.time.timeOfDay

  // Noche en Minecraft ~13000+
  if (time > 13000 && time < 23000) {
    dormir()
  }
})

// Función dormir
async function dormir() {
  try {
    const cama = bot.findBlock({
      matching: block => bot.isABed(block),
      maxDistance: 20
    })

    if (!cama) return

    bot.chat('Tengo sueño... 💤')

    await bot.pathfinder.goto(new GoalNear(cama.position.x, cama.position.y, cama.position.z, 1))
    await bot.sleep(cama)

    bot.chat('Zzz...')
  } catch (err) {
    // ignorar errores
  }
}

// Cuando despierta
bot.on('wake', () => {
  bot.chat('Buenos días ☀️')
})

// Sistema de chat
bot.on('chat', async (username, message) => {
  if (username === bot.username) return

  const msg = message.toLowerCase()

  // Registro de jugador
  if (!inventoryCoins[username]) {
    inventoryCoins[username] = 10
  }

  // Activar modo trade
  if (msg === 'trade') {
    tradeMode = true
    bot.chat(`Hola ${username}, escribe "comprar pan" o "comprar manzana"`)
  }

  // Comprar pan
  if (msg === 'comprar pan') {
    if (inventoryCoins[username] >= 5) {
      inventoryCoins[username] -= 5
      bot.chat(`${username} compró pan 🥖 (5 monedas)`)
    } else {
      bot.chat(`${username}, no tienes suficientes monedas`)
    }
  }

  // Comprar manzana
  if (msg === 'comprar manzana') {
    if (inventoryCoins[username] >= 3) {
      inventoryCoins[username] -= 3
      bot.chat(`${username} compró manzana 🍎 (3 monedas)`)
    } else {
      bot.chat(`${username}, no tienes monedas`)
    }
  }

  // Ver dinero
  if (msg === 'dinero') {
    bot.chat(`${username}, tienes ${inventoryCoins[username]} monedas`)
  }

  // Seguir jugador
  if (msg === 'sigueme') {
    const target = bot.players[username]?.entity
    if (!target) return bot.chat('No te veo')

    bot.chat('Te sigo 🚶')
    bot.pathfinder.setGoal(new GoalNear(target.position.x, target.position.y, target.position.z, 2), true)
  }

  // Parar
  if (msg === 'quieto') {
    bot.pathfinder.setGoal(null)
    bot.chat('Me quedo aquí')
  }

  // IA básica tipo aldeano
  if (msg.includes('hola')) {
    bot.chat(`Hmm... hola ${username}`)
  }

  if (msg.includes('trabaja')) {
    bot.chat('Estoy trabajando como aldeano 😤')
  }
})

// Reconectar si se cae
bot.on('end', () => {
  console.log('Bot desconectado, reconectando...')
  setTimeout(() => {
    process.exit()
  }, 5000)
})

bot.on('error', err => console.log(err))