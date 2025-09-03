const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  password: {
    type: String,
    select: false, // Don't include password in queries by default
  },
  profile: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: null,
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
    },
    experiencePoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalWordsLearned: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalArticlesRead: {
      type: Number,
      default: 0,
      min: 0,
    },
    studyTimeToday: {
      type: Number,
      default: 0,
      min: 0,
    },
    studyTimeWeek: {
      type: Number,
      default: 0,
      min: 0,
    },
    weeklyGoal: {
      type: Number,
      default: 5,
      min: 1,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  preferences: {
    language: {
      type: String,
      enum: ['en', 'ko'],
      default: 'en',
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    notifications: {
      type: Boolean,
      default: true,
    },
    dailyGoal: {
      type: Number,
      default: 30, // minutes
      min: 5,
      max: 180,
    },
  },
  lastLoginAt: {
    type: Date,
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

// Indexes for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ 'profile.level': 1 });
UserSchema.index({ createdAt: -1 });

const User = mongoose.model('User', UserSchema);

module.exports = { User };