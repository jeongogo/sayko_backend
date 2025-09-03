const mongoose = require('mongoose');
const { Schema } = mongoose;

const VocabularyItemSchema = new Schema({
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
});

const QuizQuestionSchema = new Schema({
  question: {
    type: String,
    required: true,
    trim: true,
  },
  options: [{
    type: String,
    required: true,
    trim: true,
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
  },
});

const CulturalNoteSchema = new Schema({
  term: {
    type: String,
    required: true,
    trim: true,
  },
  explanation: {
    type: String,
    required: true,
    trim: true,
  },
});

const GrammarPointSchema = new Schema({
  pattern: {
    type: String,
    required: true,
    trim: true,
  },
  meaning: {
    type: String,
    required: true,
    trim: true,
  },
  example: {
    type: String,
    required: true,
    trim: true,
  },
});

const ArticleSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  summary: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    unique: true,
  },
  source: {
    type: String,
    required: true,
    trim: true,
  },
  publishedAt: {
    type: Date,
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate',
  },
  keywords: [{
    type: String,
    trim: true,
  }],
  vocabulary: [VocabularyItemSchema],
  quizQuestions: [QuizQuestionSchema],
  culturalNotes: [CulturalNoteSchema],
  grammarPoints: [GrammarPointSchema],
  translation: {
    sentences: [{
      korean: {
        type: String,
        required: true,
        trim: true,
      },
      english: {
        type: String,
        required: true,
        trim: true,
      },
    }],
  },
  metadata: {
    readCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    tags: [{
      type: String,
      trim: true,
    }],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
ArticleSchema.index({ publishedAt: -1 });
ArticleSchema.index({ difficulty: 1 });
ArticleSchema.index({ source: 1 });
ArticleSchema.index({ keywords: 1 });
ArticleSchema.index({ 'metadata.tags': 1 });
ArticleSchema.index({ isActive: 1 });
ArticleSchema.index({ url: 1 });
ArticleSchema.index({ title: 'text', content: 'text', summary: 'text' });

const Article = mongoose.model('Article', ArticleSchema);

module.exports = { Article };