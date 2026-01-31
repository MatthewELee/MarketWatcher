# MarketWatcher - AI Coding Agent Instructions

## Project Overview
MarketWatcher is a Discord bot that monitors stock market data and sends real-time alerts to opted-in members when significant price movements occur. The bot integrates with Discord for user management and notifications, and external financial APIs for market data.

## Tech Stack
- **Framework**: discord.js (Node.js)
- **Market Data API**: finnhub (60 calls/min free tier - recommended)
- **Database**: MongoDB Atlas (free tier 512MB) or Supabase PostgreSQL
- **Task Scheduling**: node-schedule or bull for background jobs

## Core Architecture
- **Discord Bot Layer**: discord.js client with slash commands for `/subscribe`, `/unsubscribe`, `/set-alert`
- **Market Data Engine**: finnhub API wrapper that fetches real-time quotes and caches prices
- **Alert System**: Compares current price against stored thresholds, triggers DM/channel alerts
- **Data Storage**: MongoDB collections for users, subscriptions, and price history

## Key Components to Implement
- discord.js bot client with slash command handlers
- finnhub API client wrapper with rate-limit handling
- MongoDB schemas for users, tracked stocks, and alert configurations
- Background job to poll prices every 5-15 minutes (within API limits)
- Price comparison and alert delivery pipeline

## Developer Patterns & Conventions
When building this project:
- **finnhub Integration**: Wrap API calls in a client utility with built-in rate-limiting (60 req/min)
- **Slash Commands**: Use discord.js command handler pattern for `/subscribe stock AAPL --threshold 5%`
- **User Subscriptions**: Store in MongoDB: `{ userId, guildId, stocks: [{ symbol, threshold, lastPrice }] }`
- **Price Polling**: Run every 5-10 minutes via node-schedule; skip if user has no subscriptions
- **Alert Delivery**: Send DMs for personal alerts, use guild-specific channel for server alerts
- **Error Handling**: Gracefully handle invalid symbols, API rate limits, and offline database
- **Logging**: Use winston or pino for monitoring bot health and failed price checks

## Development Workflow
- Set up Discord bot token, finnhub API key, and MongoDB URI in `.env`
- Create a Discord test server and invite bot with `bot` + `applications.commands` scopes
- Install dependencies: `npm install discord.js dotenv mongoose node-schedule axios`
- Test slash commands in test server before deploying to production guild
- Use MongoDB Atlas dashboard or local mongo for testing subscriptions
- Monitor API usage via finnhub dashboard (60 calls/min limit)

## Setup Quick Reference
```bash
npm init -y
npm install discord.js axios mongoose node-schedule dotenv
# Create .env with: DISCORD_TOKEN, FINNHUB_API_KEY, MONGODB_URI
node bot.js
```

## Integration Points
- **Discord API**: User commands, message delivery, guild management
- **Financial Data APIs**: Real-time and historical price data
- **Database**: Persistent storage of user preferences and stock tracking data

## Testing & Debugging
- Mock API responses for unit tests to avoid API quota hits
- Test alert logic with predefined price scenarios
- Verify Discord message delivery in test server before production rollout
