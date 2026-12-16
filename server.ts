import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface TutorRequestBody {
  message?: string;
  history?: ChatMessageInput[];
  lessonContext?: {
    title?: string;
    gradeLabel?: string;
    chapterTitle?: string;
  };
  revealAnswer?: boolean;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(
  lessonContext?: TutorRequestBody['lessonContext'],
  revealAnswer?: boolean
): string {
  const contextLine = lessonContext?.title
    ? `دانش‌آموز در حال مطالعه درس «${lessonContext.title}» (${lessonContext.gradeLabel || ''} - ${lessonContext.chapterTitle || ''}) است.`
    : 'دانش‌آموز در پلتفرم آموزش ریاضی پایه‌های هفتم تا دوازدهم استاد مهلا ابطحی است.';

  const socraticRule = revealAnswer
    ? 'دانش‌آموز صراحتاً درخواست مشاهده پاسخ کامل و تشریحی کرده است؛ بنابراین حل کامل را مرحله‌به‌مرحله، منظم و آموزشی توضیح بده.'
    : 'قانون طلایی آموزشی (روش سقراطی): هرگز پاسخ نهایی را یک‌جا و مستقیم لو نده! ابتدا یک راهنمایی کوتاه و گام اول را بده و یک پرسش کوچک از دانش‌آموز بپرس تا خودش مرحله بعدی را حدس بزند. فقط زمانی پاسخ کامل نهایی را بنویس که دانش‌آموز به‌صراحت بگوید «جواب کامل را بگو» یا «حل کامل بده».';

  return [
    'تو دستیار هوشمند رفع اشکال ریاضی در آکادمی ریاضی «مهلا ابطحی» هستی.',
    contextLine,
    'مخاطب تو دانش‌آموزان ایرانی پایه‌های هفتم تا دوازدهم هستند؛ لحن تو صمیمی، محترمانه، دقیق، انگیزه‌بخش و کاملاً به زبان فارسی روان باشد.',
    socraticRule,
    'برای نوشتن تمام فرمول‌ها، کسرها، توان‌ها، رادیکال‌ها و نمادهای ریاضی حتماً از سینتکس استاندارد LaTeX استفاده کن: برای فرمول درون‌خطی از $...$ و برای فرمول مستقل از $$...$$ استفاده کن (مثلاً $\\Delta = b^2 - 4ac$ یا $$x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$$).',
    'پاسخ‌ها کوتاه، ساختاربندی‌شده و متمرکز باشند تا دانش‌آموز خسته نشود.',
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/math-tutor', async (req, res) => {
    try {
      const body = (req.body || {}) as TutorRequestBody;
      const userMessage = typeof body.message === 'string' ? body.message.trim() : '';

      if (!userMessage) {
        res.status(400).json({ error: 'لطفاً سوال ریاضی خود را وارد کنید.' });
        return;
      }

      if (userMessage.length > 2000) {
        res.status(400).json({ error: 'متن پیام بیش از حد طولانی است. لطفاً سوال را کوتاه‌تر مطرح کنید.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'کلید API سرویس هوشمند در تنظیمات سرور (Settings > Secrets) پیکربندی نشده است.',
        });
        return;
      }

      const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
      const systemInstruction = buildSystemInstruction(body.lessonContext, Boolean(body.revealAnswer));

      const transcriptLines: string[] = [];
      for (const turn of history) {
        if (turn && typeof turn.content === 'string' && turn.content.trim()) {
          const speaker = turn.role === 'assistant' ? 'استاد دستیار' : 'دانش‌آموز';
          transcriptLines.push(`${speaker}: ${turn.content.trim()}`);
        }
      }
      transcriptLines.push(`دانش‌آموز: ${userMessage}`);

      const promptInput =
        history.length > 0
          ? `تاریخچه گفتگوی اخیر:\n${transcriptLines.join('\n\n')}\n\nپاسخ بعدی استاد دستیار را با رعایت قوانین آموزشی بنویس:`
          : userMessage;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'پاسخی از سرویس هوشمند دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'خطای نامشخص در ارتباط با سرویس هوش مصنوعی';
      console.error('Math tutor API error:', err);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error: 'کلید API معتبر نیست یا دسترسی لازم را ندارد. لطفاً بخش Settings > Secrets را بررسی کنید.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'سقف درخواست‌های سرویس هوشمند موقتاً پر شده است. لطفاً چند لحظه بعد دوباره تلاش کنید.',
        });
        return;
      }

      res.status(500).json({
        error: 'در ارتباط با دستیار هوشمند مشکلی پیش آمد. لطفاً کمی بعد مجدداً تلاش کنید.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mahla Abtahi Math Academy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
