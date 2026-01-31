const User = require('../models/User');
const Alert = require('../models/Alert');
const finnhubClient = require('./finnhubClient');

async function checkPrices(client) {
  try {
    // Get all users
    const users = await User.find();

    if (users.length === 0) {
      console.log('ℹ️ No users to check');
      return;
    }

    console.log(`📊 Checking prices for ${users.length} users...`);

    for (const user of users) {
      if (user.stocks.length === 0) continue;

      for (const stock of user.stocks) {
        try {
          const quote = await finnhubClient.getQuote(stock.symbol);

          if (!quote.c) {
            console.warn(`⚠️ No price data for ${stock.symbol}`);
            continue;
          }

          const currentPrice = quote.c;
          const lastPrice = stock.lastPrice || currentPrice;
          const priceChange = currentPrice - lastPrice;
          const percentChange = Math.abs((priceChange / lastPrice) * 100);

          // Update last price
          stock.lastPrice = currentPrice;

          // Check if threshold exceeded
          if (percentChange >= stock.threshold) {
            const direction = priceChange > 0 ? '📈' : '📉';
            const change = priceChange > 0 ? '+' : '';

            // Save alert
            await Alert.create({
              userId: user.userId,
              guildId: user.guildId,
              symbol: stock.symbol,
              previousPrice: lastPrice,
              currentPrice,
              percentChange: parseFloat(percentChange.toFixed(2)),
              threshold: stock.threshold,
            });

            // Send DM to user
            try {
              const discordUser = await client.users.fetch(user.userId);
              const message = `${direction} **${stock.symbol}** moved ${change}${percentChange.toFixed(2)}%\nFrom $${lastPrice.toFixed(2)} → $${currentPrice.toFixed(2)}`;
              await discordUser.send(message);
              console.log(`✉️ Alert sent to ${user.userId} for ${stock.symbol}`);
            } catch (dmError) {
              console.error(`❌ Failed to DM user ${user.userId}:`, dmError.message);
            }
          }
        } catch (error) {
          console.error(`❌ Error checking ${stock.symbol}:`, error.message);
        }
      }

      // Save updated user
      await user.save();
    }
  } catch (error) {
    console.error('❌ Price check error:', error);
  }
}

module.exports = { checkPrices };
