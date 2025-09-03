const express = require('express');
const { LearningService } = require('../services/LearningService');

const router = express.Router();
const learningService = new LearningService();

router.post('/explain-word', async (req, res) => {
  try {
    const { word, context } = req.body;
    if (!word) {
      return res.status(400).json({ error: 'Word is required' });
    }
    
    const explanation = await learningService.explainWord(word, context);
    res.json({ word, explanation });
  } catch (error) {
    console.error('Error explaining word:', error);
    res.status(500).json({ error: 'Failed to explain word' });
  }
});

router.post('/translate', async (req, res) => {
  try {
    const { text, targetLanguage = 'en' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }
    
    const translation = await learningService.translateText(text, targetLanguage);
    res.json({ original: text, translation, targetLanguage });
  } catch (error) {
    console.error('Error translating text:', error);
    res.status(500).json({ error: 'Failed to translate text' });
  }
});

router.post('/generate-quiz', async (req, res) => {
  try {
    const { articleId } = req.body;
    if (!articleId) {
      return res.status(400).json({ error: 'Article ID is required' });
    }
    
    const quiz = await learningService.generateQuiz(articleId);
    res.json(quiz);
  } catch (error) {
    console.error('Error generating quiz:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

module.exports = router;