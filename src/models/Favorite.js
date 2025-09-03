const mongoose = require('mongoose');
const { Schema } = mongoose;

const FavoriteVocabularySchema = new Schema({
  korean: {
    type: String,
    required: true,
    trim: true,
  },
  romanization: {
    type: String,
    required: true,
    trim: true,
  },
  meaning: {
    type: String,
    required: true,
    trim: true,
  },
  dateAdded: {
    type: Date,
    default: Date.now,
  },
});

const FavoriteSentenceSchema = new Schema({
  korean: {
    type: String,
    required: true,
    trim: true,
  },
  translation: {
    type: String,
    required: true,
    trim: true,
  },
  source: {
    type: String,
    required: true,
    trim: true,
  },
  articleId: {
    type: String,
    default: null,
  },
  dateAdded: {
    type: Date,
    default: Date.now,
  },
});

const FavoriteSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  vocabulary: [FavoriteVocabularySchema],
  sentences: [FavoriteSentenceSchema],
}, {
  timestamps: true,
});

// Indexes for better query performance
FavoriteSchema.index({ userId: 1 });
FavoriteSchema.index({ 'vocabulary.korean': 1 });
FavoriteSchema.index({ 'sentences.korean': 1 });
FavoriteSchema.index({ 'vocabulary.dateAdded': -1 });
FavoriteSchema.index({ 'sentences.dateAdded': -1 });

const Favorite = mongoose.model('Favorite', FavoriteSchema);

module.exports = { Favorite };