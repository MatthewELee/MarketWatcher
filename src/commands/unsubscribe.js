const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unsubscribe')
    .setDescription('Unsubscribe from stock price alerts')
    .addStringOption(option =>
      option
        .setName('symbol')
        .setDescription('Stock symbol to remove')
        .setRequired(true)
    ),

  async execute(interaction) {
    const symbol = interaction.options.getString('symbol').toUpperCase();
    const userId = interaction.user.id;
    const guildId = interaction.guildId;

    await interaction.deferReply();

    try {
      const user = await User.findOne({ userId, guildId });

      if (!user) {
        return interaction.editReply({
          content: '❌ No subscriptions found.',
        });
      }

      const stockIndex = user.stocks.findIndex(s => s.symbol === symbol);
      
      if (stockIndex === -1) {
        return interaction.editReply({
          content: `❌ Not tracking \`${symbol}\`.`,
        });
      }

      user.stocks.splice(stockIndex, 1);
      await user.save();

      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('✅ Unsubscribed from Stock')
        .setDescription(`Removed \`${symbol}\` from tracking.`)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Unsubscribe command error:', error);
      await interaction.editReply({
        content: '❌ Error unsubscribing. Please try again.',
      });
    }
  },
};
