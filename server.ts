import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const ALLOWED_MIME_PREFIXES = ['image/', 'application/pdf', 'text/'];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isAllowedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix));
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('401')) {
    return {
      status: 400,
      message: 'The configured API key appears invalid. Please check Settings > Secrets.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'Permission denied by the extraction service. Please check your API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'Could not extract details right now. Please try again or enter the details manually.',
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post('/api/extract', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Details extraction service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets, or click "Enter manually" to log your activity.',
      });
      return;
    }

    const body = req.body ?? {};
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 12000) : '';
    const fileName = typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 200) : '';
    const fileMimeType = typeof body.fileMimeType === 'string' ? body.fileMimeType.trim() : '';
    const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
    const voice = typeof body.voice === 'string' ? body.voice.trim() : 'Warm & concise';
    const includeHashtags = body.includeHashtags !== false;
    const writingSample = typeof body.writingSample === 'string' ? body.writingSample.trim().slice(0, 2000) : '';

    if (!text && !fileBase64) {
      res.status(400).json({ error: 'Please add a short note or attach a file before extracting details.' });
      return;
    }

    if (fileBase64 && (!fileMimeType || !isAllowedMimeType(fileMimeType))) {
      res.status(400).json({ error: 'Unsupported file type. Upload a PDF, image, or plain text file.' });
      return;
    }

    try {
      const contentBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: string; data: string }
      > = [];

      if (fileBase64 && fileMimeType.startsWith('image/')) {
        contentBlocks.push({
          type: 'image',
          mime_type: fileMimeType,
          data: fileBase64,
        });
      } else if (fileBase64 && fileMimeType === 'application/pdf') {
        contentBlocks.push({
          type: 'document',
          mime_type: fileMimeType,
          data: fileBase64,
        });
      } else if (fileBase64 && fileMimeType.startsWith('text/')) {
        const decoded = Buffer.from(fileBase64, 'base64').toString('utf8').slice(0, 12000);
        contentBlocks.push({
          type: 'text',
          text: `Attached text file (${fileName || 'document.txt'}):\n${decoded}`,
        });
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const userPrompt = [
        `Extract a structured career activity record and 3 social post drafts from the user's update.`,
        text ? `User note:\n${text}` : '',
        fileName ? `Attachment filename: ${fileName}` : '',
        writingSample ? `User's natural writing style sample:\n${writingSample}` : '',
        `Preferred tone: ${voice}.`,
        includeHashtags
          ? 'Include 2-3 restrained, relevant hashtags in the short draft.'
          : 'Do not include hashtags in any draft.',
        `If no explicit date is mentioned, default to ${todayIso}.`,
        `Keep the "short" draft under 260 characters so it fits X (Twitter) cleanly.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      contentBlocks.push({ type: 'text', text: userPrompt });

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'You are CareerLog, a concise career record extractor. Return factual, grounded JSON matching the requested schema. Do not invent fake metrics, employers, or credentials not supported by the input. Use clear, natural human prose with no hype or buzzwords.',
        input: contentBlocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Short, clear activity title (e.g. AWS Certified Cloud Practitioner).' },
              type: {
                type: 'string',
                enum: ['certificate', 'course', 'event', 'project', 'job', 'award', 'volunteering'],
                description: 'Best matching activity category.',
              },
              date: { type: 'string', description: 'ISO date YYYY-MM-DD.' },
              organization: { type: 'string', description: 'Issuer, company, school, or host organization.' },
              summary: { type: 'string', description: 'One concise CV bullet sentence summarizing the achievement.' },
              skills: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 5 concise skill tags evidenced by this activity.',
              },
              drafts: {
                type: 'object',
                properties: {
                  short: { type: 'string', description: 'Short social post under 260 characters.' },
                  story: { type: 'string', description: 'Reflective 2-4 sentence story post.' },
                  achievement: { type: 'string', description: 'Structured milestone announcement post.' },
                },
                required: ['short', 'story', 'achievement'],
              },
            },
            required: ['title', 'type', 'date', 'organization', 'summary', 'skills', 'drafts'],
          },
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'The extraction service returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      res.json({
        title: typeof parsed.title === 'string' ? parsed.title.trim() : 'New Activity',
        type: ['certificate', 'course', 'event', 'project', 'job', 'award', 'volunteering'].includes(parsed.type)
          ? parsed.type
          : 'project',
        date: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : todayIso,
        organization: typeof parsed.organization === 'string' ? parsed.organization.trim() : '',
        summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
        skills: Array.isArray(parsed.skills)
          ? parsed.skills.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 6)
          : [],
        drafts: {
          short: typeof parsed.drafts?.short === 'string' ? parsed.drafts.short.trim() : '',
          story: typeof parsed.drafts?.story === 'string' ? parsed.drafts.story.trim() : '',
          achievement: typeof parsed.drafts?.achievement === 'string' ? parsed.drafts.achievement.trim() : '',
        },
      });
    } catch (error) {
      console.error('Error in /api/extract:', error);
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/parse-cv', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'CV parsing requires GEMINI_API_KEY in Settings > Secrets. Your file name has been saved.',
      });
      return;
    }

    const body = req.body ?? {};
    const fileName = typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 200) : 'CV';
    const fileMimeType = typeof body.fileMimeType === 'string' ? body.fileMimeType.trim() : '';
    const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';

    if (!fileBase64 || !fileMimeType || !isAllowedMimeType(fileMimeType)) {
      res.status(400).json({ error: 'Please upload a valid PDF, image, or text CV file.' });
      return;
    }

    try {
      const blocks: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: string; data: string }
      > = [];

      if (fileMimeType.startsWith('image/')) {
        blocks.push({ type: 'image', mime_type: fileMimeType, data: fileBase64 });
      } else if (fileMimeType === 'application/pdf') {
        blocks.push({ type: 'document', mime_type: fileMimeType, data: fileBase64 });
      } else {
        const decoded = Buffer.from(fileBase64, 'base64').toString('utf8').slice(0, 15000);
        blocks.push({ type: 'text', text: decoded });
      }

      blocks.push({
        type: 'text',
        text: `Extract basic profile details (name, headline, location/target roles) from this CV (${fileName}). Leave any field empty string if not present.`,
      });

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: 'Extract only factual profile fields present in the CV. Do not fabricate missing details.',
        input: blocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              fullName: { type: 'string' },
              headline: { type: 'string' },
              locationAndRoles: { type: 'string' },
            },
            required: ['fullName', 'headline', 'locationAndRoles'],
          },
        },
      });

      const rawOutput = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawOutput);
      res.json({
        fullName: typeof parsed.fullName === 'string' ? parsed.fullName.trim() : '',
        headline: typeof parsed.headline === 'string' ? parsed.headline.trim() : '',
        locationAndRoles: typeof parsed.locationAndRoles === 'string' ? parsed.locationAndRoles.trim() : '',
      });
    } catch (error) {
      console.error('Error in /api/parse-cv:', error);
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerLog server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
