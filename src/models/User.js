const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  guildId: {
    type: String,
    required: true,
  },
  stocks: [
    {
      symbol: {
        type: String,
        required: true,
        uppercase: true,
      },
      threshold: {
        type: Number,
        required: true,
        description: 'Percentage change threshold (e.g., 5 for 5%)',
      },
      lastPrice: {
        type: Number,
        default: null,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
