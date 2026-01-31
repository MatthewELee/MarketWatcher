const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');
const finnhubClient = require('../utils/finnhubClient');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('subscribe')
    .setDescription('Subscribe to stock price alerts')
    .addStringOption(option =>
      option
        .setName('symbol')
        .setDescription('Stock symbol (e.g., AAPL, GOOGL)')
        .setRequired(true)
    )
    .addNumberOption(option =>
      option
        .setName('threshold')
        .setDescription('Alert threshold as percentage (e.g., 5 for 5% change)')
        .setRequired(true)
        .setMinValue(0.1)
    ),

  async execute(interaction) {
    const symbol = interaction.options.getString('symbol').toUpperCase();
    const threshold = interaction.options.getNumber('threshold');
    const userId = interaction.user.id;
    const guildId = interaction.guildId;

    await interaction.deferReply();

    try {
      // Validate symbol exists
      const quote = await finnhubClient.getQuote(symbol);
      
      if (!quote.c) {
        return interaction.editReply({
          content: `❌ Invalid symbol: \`${symbol}\`. Please check and try again.`,
        });
      }

      // Find or create user
      let user = await User.findOne({ userId, guildId });
      
      if (!user) {
        user = new User({
          userId,
          guildId,
          stocks: [],
        });
      }

      // Check if stock already tracked
      const existingStock = user.stocks.find(s => s.symbol === symbol);
      if (existingStock) {
        return interaction.editReply({
          content: `⚠️ Already tracking \`${symbol}\`. Update threshold with \`/set-alert\`.`,
        });
      }

      // Add stock
      user.stocks.push({
        symbol,
        threshold,
        lastPrice: quote.c,
      });

      await user.save();

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('✅ Subscribed to Stock')
        .addFields(
          { name: 'Symbol', value: symbol, inline: true },
          { name: 'Current Price', value: `$${quote.c.toFixed(2)}`, inline: true },
          { name: 'Alert Threshold', value: `${threshold}%`, inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Subscribe command error:', error);
      await interaction.editReply({
        content: '❌ Error subscribing to stock. Please try again.',
      });
    }
  },
};
