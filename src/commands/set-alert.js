const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-alert')
    .setDescription('Update alert threshold for a tracked stock')
    .addStringOption(option =>
      option
        .setName('symbol')
        .setDescription('Stock symbol')
        .setRequired(true)
    )
    .addNumberOption(option =>
      option
        .setName('threshold')
        .setDescription('New alert threshold as percentage')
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
      const user = await User.findOne({ userId, guildId });

      if (!user) {
        return interaction.editReply({
          content: '❌ No subscriptions found.',
        });
      }

      const stock = user.stocks.find(s => s.symbol === symbol);

      if (!stock) {
        return interaction.editReply({
          content: `❌ Not tracking \`${symbol}\`. Subscribe with \`/subscribe\`.`,
        });
      }

      const oldThreshold = stock.threshold;
      stock.threshold = threshold;
      await user.save();

      const embed = new EmbedBuilder()
        .setColor('#FFAA00')
        .setTitle('✅ Alert Threshold Updated')
        .addFields(
          { name: 'Symbol', value: symbol, inline: true },
          { name: 'Old Threshold', value: `${oldThreshold}%`, inline: true },
          { name: 'New Threshold', value: `${threshold}%`, inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Set alert command error:', error);
      await interaction.editReply({
        content: '❌ Error updating alert. Please try again.',
      });
    }
  },
};
