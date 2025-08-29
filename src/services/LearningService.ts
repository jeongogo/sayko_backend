import OpenAI from 'openai';
import { WordExplanation, Quiz, NewsArticle } from '../types';
import { NewsService } from './NewsService';

export class LearningService {
  private openai: OpenAI;
  private newsService: NewsService;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.newsService = new NewsService();
  }

  async explainWord(word: string, context?: string): Promise<WordExplanation> {
    try {
      const prompt = `다음 한국어 단어를 외국인 한국어 학습자를 위해 설명해주세요:
      단어: ${word}
      ${context ? `문맥: ${context}` : ''}
      
      다음 형식으로 답변해주세요:
      - 의미: (간단하고 명확한 설명)
      - 발음: (로마자 표기)
      - 예문: (2-3개의 쉬운 예문)
      - 난이도: (초급/중급/고급)`;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      const response = completion.choices[0]?.message?.content || '';
      
      return this.parseWordExplanation(word, response);
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getMockWordExplanation(word);
    }
  }

  async translateText(text: string, targetLanguage: string = 'en'): Promise<string> {
    try {
      const languageMap: { [key: string]: string } = {
        'en': '영어',
        'ja': '일본어',
        'zh': '중국어',
        'es': '스페인어'
      };

      const targetLangName = languageMap[targetLanguage] || '영어';
      
      const prompt = `다음 한국어 텍스트를 ${targetLangName}로 번역해주세요. 자연스럽고 정확한 번역을 해주세요:

      "${text}"`;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      });

      return completion.choices[0]?.message?.content || text;
    } catch (error) {
      console.error('Translation error:', error);
      return `[Translation not available for: ${text}]`;
    }
  }

  async generateQuiz(articleId: string): Promise<Quiz> {
    try {
      const article = await this.newsService.getArticleById(articleId);
      if (!article) {
        throw new Error('Article not found');
      }

      const prompt = `다음 한국어 뉴스 기사를 바탕으로 한국어 학습자를 위한 퀴즈 5문제를 만들어주세요:

      제목: ${article.title}
      내용: ${article.content}

      각 문제는 다음 형식으로 만들어주세요:
      1. 객관식 4지선다
      2. 문제는 어휘, 문법, 내용 이해를 다양하게 포함
      3. 각 문제마다 정답과 설명 포함

      JSON 형식으로 답변해주세요.`;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      const response = completion.choices[0]?.message?.content || '';
      return this.parseQuiz(articleId, response);
    } catch (error) {
      console.error('Quiz generation error:', error);
      return this.getMockQuiz(articleId);
    }
  }

  private parseWordExplanation(word: string, response: string): WordExplanation {
    const lines = response.split('\n');
    let meaning = '';
    let pronunciation = '';
    const examples: string[] = [];
    let difficulty = 'intermediate';

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.includes('의미:')) {
        meaning = trimmed.replace(/.*의미:\s*/, '');
      } else if (trimmed.includes('발음:')) {
        pronunciation = trimmed.replace(/.*발음:\s*/, '');
      } else if (trimmed.includes('예문:') || trimmed.startsWith('-')) {
        const example = trimmed.replace(/.*예문:\s*/, '').replace(/^-\s*/, '');
        if (example && !example.includes('난이도')) {
          examples.push(example);
        }
      } else if (trimmed.includes('난이도:')) {
        difficulty = trimmed.replace(/.*난이도:\s*/, '');
      }
    });

    return {
      word,
      meaning: meaning || `${word}의 의미입니다.`,
      pronunciation: pronunciation || word,
      examples: examples.length > 0 ? examples : [`${word}를 사용한 예문입니다.`],
      difficulty
    };
  }

  private parseQuiz(articleId: string, response: string): Quiz {
    try {
      const parsed = JSON.parse(response);
      return {
        id: `quiz_${articleId}_${Date.now()}`,
        articleId,
        questions: parsed.questions || [],
        totalScore: parsed.questions?.length * 10 || 50
      };
    } catch (error) {
      return this.getMockQuiz(articleId);
    }
  }

  private getMockWordExplanation(word: string): WordExplanation {
    return {
      word,
      meaning: `${word}는 한국어 단어입니다.`,
      pronunciation: word,
      examples: [`${word}를 사용한 예문입니다.`],
      difficulty: 'intermediate'
    };
  }

  private getMockQuiz(articleId: string): Quiz {
    return {
      id: `quiz_${articleId}_mock`,
      articleId,
      questions: [
        {
          id: 'q1',
          question: '이 기사의 주요 내용은 무엇입니까?',
          options: ['경제 성장', '정치 이슈', '사회 문제', '문화 행사'],
          correctAnswer: 0,
          explanation: '기사의 내용을 바탕으로 한 설명입니다.',
          points: 10
        }
      ],
      totalScore: 10
    };
  }
}