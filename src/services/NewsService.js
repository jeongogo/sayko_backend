const axios = require('axios');
const cheerio = require('cheerio');

class NewsService {
  constructor() {
    this.NEWS_SOURCES = {
      yonhap: 'https://www.yna.co.kr',
      kbs: 'https://news.kbs.co.kr'
    };
  }

  async getTodayNews() {
    console.log('Getting today news...');
    try {
      const articles = await this.scrapeYonhapNews();
      if (articles.length > 0) {
        return articles.slice(0, 5);
      } else {
        console.log('No articles scraped, returning mock data');
        return this.getMockNews();
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      return this.getMockNews();
    }
  }

  async getArticleById(id) {
    const mockArticles = this.getMockNews();
    return mockArticles.find(article => article.id === id) || null;
  }

  async scrapeYonhapNews() {
    try {
      console.log('Fetching news from Yonhap...');
      const response = await axios.get(this.NEWS_SOURCES.yonhap, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const articles = [];

      // 연합뉴스 메인 페이지의 헤드라인 뉴스 선택자 개선
      const selectors = [
        '.headline-list li a',
        '.main-news li a',
        '.news-list li a',
        '.article-list li a'
      ];

      for (const selector of selectors) {
        $(selector).each((index, element) => {
          if (articles.length >= 10) return false;
          
          const $element = $(element);
          const title = $element.text().trim();
          const href = $element.attr('href');
          
          if (title && href && title.length > 10) {
            const fullUrl = href.startsWith('http') 
              ? href 
              : `${this.NEWS_SOURCES.yonhap}${href}`;
            
            const article = {
              id: `yonhap_${Date.now()}_${index}`,
              title,
              content: this.extractPreviewContent(title),
              summary: this.generateSummary(title),
              url: fullUrl,
              publishedAt: new Date(),
              source: 'Yonhap News',
              difficulty: this.determineDifficulty(title),
              keywords: this.extractKeywords(title)
            };
            
            articles.push(article);
          }
        });
        
        if (articles.length > 0) break;
      }

      console.log(`Successfully scraped ${articles.length} articles from Yonhap`);
      return articles;
    } catch (error) {
      console.error('Error scraping Yonhap news:', error);
      throw error;
    }
  }

  extractPreviewContent(title) {
    return `${title}에 대한 자세한 내용을 확인하세요.`;
  }

  generateSummary(title) {
    return title.length > 50 ? title.substring(0, 50) + '...' : title;
  }

  determineDifficulty(title) {
    const complexWords = ['경제', '정책', '정치', '외교', '금융', '기술', '과학'];
    const simpleWords = ['날씨', '스포츠', '연예', '생활', '문화'];
    
    if (complexWords.some(word => title.includes(word))) {
      return 'advanced';
    } else if (simpleWords.some(word => title.includes(word))) {
      return 'beginner';
    }
    return 'intermediate';
  }

  extractKeywords(title) {
    const keywords = title
      .replace(/[^\w\s가-힣]/g, ' ')
      .split(' ')
      .filter(word => word.length > 1)
      .slice(0, 5);
    return keywords;
  }

  getMockNews() {
    return [
      {
        id: 'mock_1',
        title: '한국 경제, 새로운 성장 동력 찾아',
        content: '한국 경제가 새로운 성장 동력을 찾기 위해 다양한 노력을 기울이고 있습니다. 정부는 혁신 기술과 창업 지원을 통해 경제 활력을 높이고자 합니다.',
        summary: '한국 경제의 새로운 성장 동력 모색에 관한 뉴스',
        url: 'https://example.com/news/1',
        publishedAt: new Date(),
        source: 'Mock News',
        difficulty: 'intermediate',
        keywords: ['경제', '성장', '혁신', '창업']
      },
      {
        id: 'mock_2',
        title: '서울시, 대중교통 요금 조정 검토',
        content: '서울시가 대중교통 요금 조정을 검토하고 있다고 발표했습니다. 시민들의 의견을 수렴하여 합리적인 요금 체계를 만들 계획입니다.',
        summary: '서울시 대중교통 요금 조정 검토 소식',
        url: 'https://example.com/news/2',
        publishedAt: new Date(),
        source: 'Mock News',
        difficulty: 'beginner',
        keywords: ['서울', '대중교통', '요금', '조정']
      }
    ];
  }
}

module.exports = { NewsService };