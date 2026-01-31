require('dotenv').config();
const { Client, GatewayIntentBits, Collection, ChannelType } = require('discord.js');
const mongoose = require('mongoose');
const schedule = require('node-schedule');
const { loadCommands } = require('./src/utils/commandLoader');
const { checkPrices } = require('./src/utils/priceChecker');

// Initialize Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
  ],
});

// Command collection
client.commands = new Collection();

// Event listeners
client.on('ready', async () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  
  // Connect to MongoDB
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
  }
  
  // Load commands
  loadCommands(client);
  
  // Start price checking job
  startPriceChecker();
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    await interaction.reply({ 
      content: 'There was an error executing this command!', 
      ephemeral: true 
    });
  }
});

// Price checker job
function startPriceChecker() {
  const interval = parseInt(process.env.PRICE_CHECK_INTERVAL) || 600000; // 10 minutes default
  const minutes = Math.floor(interval / 60000);
  
  console.log(`⏰ Price checker scheduled every ${minutes} minutes`);
  
  // Run immediately on startup
  checkPrices(client).catch(console.error);
  
  // Then schedule recurring checks
  schedule.scheduleJob(`*/${minutes} * * * *`, () => {
    checkPrices(client).catch(console.error);
  });
}

// Login to Discord
client.login(process.env.DISCORD_TOKEN);
