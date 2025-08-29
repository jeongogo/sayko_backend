import express from 'express';
import { NewsService } from '../services/NewsService';

const router = express.Router();
const newsService = new NewsService();

// 테스트 라우트 추가
router.get('/test', (req, res) => {
  console.log('TEST ROUTE CALLED');
  res.json({ message: 'test route works' });
});

router.get('/today', async (req, res) => {
  console.log('=== NEWS ROUTE CALLED ===');
  try {
    console.log('About to call newsService.getTodayNews()');
    const news = await newsService.getTodayNews();
    console.log('News result:', JSON.stringify(news, null, 2));
    console.log('News length:', news?.length);
    res.json(news);
  } catch (error) {
    console.error('Error fetching today news:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

router.get('/article/:id', async (req, res) => {
  try {
    const article = await newsService.getArticleById(req.params.id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json(article);
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ error: 'Failed to fetch article' });
  }
});

export default router;