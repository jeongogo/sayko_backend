import axios from 'axios';
import * as cheerio from 'cheerio';
import { NewsArticle } from '../types';

export class NewsService {
  private readonly NEWS_SOURCES = {
    yonhap: 'https://www.yna.co.kr',
    kbs: 'https://news.kbs.co.kr'
  };

  async getTodayNews(): Promise<NewsArticle[]> {
    console.log('Getting today news...');
    try {
      // 임시로 스크래핑 비활성화하고 모크 데이터 반환
      console.log('Returning mock data for now');
      return this.getMockNews();
      
      // const articles = await this.scrapeYonhapNews();
      // if (articles.length > 0) {
      //   return articles.slice(0, 5);
      // } else {
      //   console.log('No articles scraped, returning mock data');
      //   return this.getMockNews();
      // }
    } catch (error) {
      console.error('Error fetching news:', error);
      return this.getMockNews();
    }
  }

  async getArticleById(id: string): Promise<NewsArticle | null> {
    const mockArticles = this.getMockNews();
    return mockArticles.find(article => article.id === id) || null;
  }

  private async scrapeYonhapNews(): Promise<NewsArticle[]> {
    try {
      const response = await axios.get(this.NEWS_SOURCES.yonhap);
      const $ = cheerio.load(response.data);
      const articles: NewsArticle[] = [];

      $('.headline-list li').each((index, element) => {
        const titleElement = $(element).find('a');
        const title = titleElement.text().trim();
        const url = titleElement.attr('href');
        
        if (title && url) {
          articles.push({
            id: `yonhap_${Date.now()}_${index}`,
            title,
            content: '',
            summary: title,
            url: url.startsWith('http') ? url : `${this.NEWS_SOURCES.yonhap}${url}`,
            publishedAt: new Date(),
            source: 'Yonhap',
            difficulty: 'intermediate',
            keywords: []
          });
        }
      });

      return articles;
    } catch (error) {
      console.error('Error scraping Yonhap news:', error);
      throw error;
    }
  }

  private getMockNews(): NewsArticle[] {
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