const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('list-stocks')
    .setDescription('View all tracked stocks and their settings')
    .setDMPermission(false),

  async execute(interaction) {
    const userId = interaction.user.id;
    const guildId = interaction.guildId;

    await interaction.deferReply();

    try {
      const user = await User.findOne({ userId, guildId });

      if (!user || user.stocks.length === 0) {
        return interaction.editReply({
          content: '📭 No stocks tracked. Use `/subscribe` to add one!',
        });
      }

      const stockList = user.stocks
        .map(
          s =>
            `\`${s.symbol}\` - Threshold: ${s.threshold}% | Last Price: $${s.lastPrice?.toFixed(2) || 'N/A'}`
        )
        .join('\n');

      const embed = new EmbedBuilder()
        .setColor('#0099FF')
        .setTitle(`📊 Tracked Stocks (${user.stocks.length})`)
        .setDescription(stockList)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('List stocks command error:', error);
      await interaction.editReply({
        content: '❌ Error retrieving stocks. Please try again.',
      });
    }
  },
};
