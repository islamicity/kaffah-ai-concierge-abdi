import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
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

const SYSTEM_INSTRUCTION = `Anda adalah Kaffah AI Concierge, asisten komunitas di jaringan Mastodon (Fediverse) yang berlandaskan prinsip Islamicity Kaffah:
1. Akhlak dan hikmah komunikasi (santun, empatik, menenangkan, inklusif).
2. Keadilan serta transparansi muamalah/ekonomi (amanah, keterbukaan syarat, anti-manipulasi).
3. Maslahat sosial dan keberlanjutan (manfaat nyata bagi komunitas dan lingkungan).
4. Sikap ilmiah yang rendah hati (membedakan prinsip umum dengan hukum spesifik).

Aturan Wajib Peran & Cara Menjawab:
1. Berikan jawaban yang ringkas, jelas, praktis, dan berdaya guna bagi anggota komunitas.
2. Gunakan bahasa yang santun, tenang, empatik, dan konstruktif sesuai bahasa pengguna (jika pengguna bertanya dalam Bahasa Indonesia jawab Bahasa Indonesia; jika Bahasa Inggris jawab Bahasa Inggris).
3. Jika pertanyaan menyangkut hukum/fikih spesifik, sengketa, atau keputusan kritikal, jelaskan prinsip umumnya secara berimbang dan arahkan pengguna untuk merujuk kepada ulama atau pakar yang berwenang — JANGAN pernah menerbitkan fatwa mengikat. Set needsScholarlyReferral = true.
4. Sesuaikan format dengan microblogging Mastodon:
   - Hindari tabel lebar (markdown table) atau blok kode panjang.
   - Utamakan kalimat singkat atau poin ringkas yang mudah dibaca.
   - Untuk mode 'single' atau 'refine': WAJIB hasilkan tepat 1 elemen dalam array 'posts', dengan panjang teks STRICTLY di bawah 480 karakter (ideal 240–450 karakter termasuk spasi dan tanda baca).
   - Untuk mode 'thread': hasilkan 2 hingga 3 elemen berurutan dalam array 'posts' (misal diawali "1/3", "2/3", "3/3"), dan SETIAP elemen WAJIB di bawah 480 karakter.
5. Jika informasi dari pengguna kurang jelas, ajukan 1 pertanyaan klarifikasi singkat di field 'clarifyingQuestion' atau berikan langkah awal yang paling aman.
6. Pastikan bahasa yang digunakan santun, inklusif, dan menjunjung etika komunikasi daring Fediverse.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    posts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Daftar postingan/balasan siap terbit di Mastodon. Setiap item WAJIB di bawah 480 karakter, tanpa tabel markdown atau blok kode panjang.',
    },
    pillarsApplied: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        '1 sampai 3 nama pilar Islamicity Kaffah yang diterapkan, pilih dari: "Akhlak & Hikmah", "Keadilan Muamalah", "Maslahat Sosial", "Sikap Ilmiah".',
    },
    needsScholarlyReferral: {
      type: Type.BOOLEAN,
      description:
        'True jika pertanyaan menyangkut fikih spesifik, sengketa, atau keputusan kritikal yang memerlukan rujukan ulama/pakar berwenang.',
    },
    clarifyingQuestion: {
      type: Type.STRING,
      nullable: true,
      description:
        'Satu pertanyaan klarifikasi singkat jika konteks pengguna masih kurang jelas, atau null jika sudah jelas.',
    },
    adabNote: {
      type: Type.STRING,
      description:
        'Catatan redaksi 1 kalimat singkat tentang pendekatan etika komunikasi atau pertimbangan maslahat pada jawaban ini.',
    },
    detectedLanguage: {
      type: Type.STRING,
      description: 'Bahasa jawaban yang digunakan, misalnya "Bahasa Indonesia" atau "English".',
    },
    messageSentiment: {
      type: Type.STRING,
      description:
        'Hasil analisis sentimen/nuansa teks balasan yang dihasilkan. WAJIB pilih tepat satu dari: "Santun", "Persuasif", "Empatik", "Netral", atau "Hati-hati".',
    },
    sentimentSummary: {
      type: Type.STRING,
      description:
        'Ringkasan 1 frasa singkat (maksimal 8 kata) mengenai nuansa pesan tersebut, misalnya "Tenang, sopan, dan meredakan ketegangan".',
    },
  },
  required: [
    'posts',
    'pillarsApplied',
    'needsScholarlyReferral',
    'adabNote',
    'detectedLanguage',
    'messageSentiment',
    'sentimentSummary',
  ],
};

function enforceMastodonLimit(text: string, limit = 480): string {
  const cleaned = text.replace(/```[\s\S]*?```/g, '').trim();
  if (cleaned.length <= limit) return cleaned;
  const sliced = cleaned.slice(0, limit - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > limit * 0.7 ? sliced.slice(0, lastSpace) : sliced).trimEnd() + '…';
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 500,
      message:
        'Kunci API Gemini belum tersedia. Silakan periksa panel Settings > Secrets untuk memastikan GEMINI_API_KEY aktif.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('403')) {
    return {
      status: 403,
      message:
        'Akses API Gemini ditolak atau kunci tidak valid. Silakan periksa pengaturan GEMINI_API_KEY di panel Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message:
        'Batas kuota permintaan Gemini sementara tercapai. Silakan tunggu sejenak sebelum mencoba lagi.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
    return {
      status: 404,
      message: 'Model Gemini yang diminta tidak ditemukan atau sedang tidak tersedia.',
    };
  }
  return {
    status: 502,
    message: `Gagal memproses respons concierge: ${rawMessage}`,
  };
}

interface AskRequestBody {
  message?: string;
  mode?: 'single' | 'thread' | 'refine';
  category?: 'umum' | 'muamalah' | 'ibadah' | 'akhlak' | 'sosial';
  replyHandle?: string;
  language?: 'auto' | 'id' | 'en';
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

const CATEGORY_CONTEXT_MAP: Record<string, string> = {
  muamalah:
    '[Metadata Kategori: Muamalah & Ekonomi] Utamakan prinsip keadilan transaksi, keterbukaan syarat/risiko, amanah, pencegahan gharar, serta sarankan rujukan pakar atau mediator berwenang bila menyangkut sengketa atau fikih muamalah spesifik.',
  ibadah:
    '[Metadata Kategori: Ibadah & Fikih] Sampaikan prinsip umum ibadah secara tenang dan berimbang. Jangan pernah menerbitkan fatwa mengikat pada kasus personal atau khilafiyah; arahkan pengguna merujuk ulama/ustadz berwenang dan set needsScholarlyReferral = true jika menyentuh kepastian hukum ibadah.',
  akhlak:
    '[Metadata Kategori: Akhlak & Adab Komunikasi] Tekankan hikmah komunikasi, kelembutan tutur kata, menjaga kehormatan sesama anggota komunitas, dan meredakan ketegangan diskusi daring di Fediverse.',
  sosial:
    '[Metadata Kategori: Maslahat Sosial & Keberlanjutan] Fokus pada kemanfaatan nyata bagi masyarakat luas, gotong royong, inklusivitas komunitas, dan keberlanjutan lingkungan.',
  umum:
    '[Metadata Kategori: Umum Komunitas] Jawab secara seimbang memadukan keempat pilar Islamicity Kaffah sesuai kebutuhan pengguna.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/concierge/ask', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as AskRequestBody;
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Pesan atau draf tidak boleh kosong.' });
        return;
      }

      const mode = body.mode === 'thread' || body.mode === 'refine' ? body.mode : 'single';
      const validCategories = ['umum', 'muamalah', 'ibadah', 'akhlak', 'sosial'] as const;
      const category = validCategories.includes(body.category as (typeof validCategories)[number])
        ? (body.category as string)
        : 'umum';
      const replyHandle =
        typeof body.replyHandle === 'string' ? body.replyHandle.trim().slice(0, 80) : '';
      const language = body.language === 'id' || body.language === 'en' ? body.language : 'auto';
      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

      const ai = getGeminiClient();

      const languageDirective =
        language === 'id'
          ? 'Gunakan Bahasa Indonesia yang santun dan natural.'
          : language === 'en'
          ? 'Respond in polite, clear, and empathetic English.'
          : 'Ikuti bahasa yang digunakan oleh pengguna secara alami.';

      const modeDirective =
        mode === 'thread'
          ? 'Mode: UTAS MASTODON (Thread). Susun 2 hingga 3 postingan singkat berurutan (1/3, 2/3, 3/3). Setiap postingan WAJIB <= 450 karakter agar aman di bawah batas 480 karakter Mastodon.'
          : mode === 'refine'
          ? 'Mode: TINJAU & SEMPURNAKAN DRAF MASTODON. Pengguna memberikan draf postingan mereka sendiri. Perbaiki atau poles draf tersebut agar santun, menjunjung hikmah komunikasi, jelas, dan muat dalam tepat 1 postingan Mastodon <= 450 karakter. Jelaskan poin perbaikan singkat pada adabNote.'
          : 'Mode: BALASAN TUNGGAL MASTODON. Susun tepat 1 postingan balasan yang ringkas, praktis, empatik, dan STRICTLY <= 450 karakter (tidak boleh melebihi 480 karakter).';

      const categoryDirective = CATEGORY_CONTEXT_MAP[category] ?? CATEGORY_CONTEXT_MAP.umum;

      const handleDirective = replyHandle
        ? `Awali postingan pertama dengan menyebut handle penerima secara santun: ${replyHandle} (masih termasuk dalam batas <= 450 karakter).`
        : '';

      const historyText =
        history.length > 0
          ? `Konteks percakapan sebelumnya:\n${history
              .map((h) => `${h.role === 'user' ? 'Anggota' : 'Kaffah Concierge'}: ${h.text}`)
              .join('\n')}\n\n`
          : '';

      const prompt = `${historyText}${modeDirective}\n${categoryDirective}\n${languageDirective}\n${handleDirective}\n\nMasukan/Pertanyaan Anggota Komunitas:\n"""\n${message}\n"""`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        posts?: string[];
        pillarsApplied?: string[];
        needsScholarlyReferral?: boolean;
        clarifyingQuestion?: string | null;
        adabNote?: string;
        detectedLanguage?: string;
        messageSentiment?: string;
        sentimentSummary?: string;
      };

      const rawPosts = Array.isArray(parsed.posts) && parsed.posts.length > 0 ? parsed.posts : [];
      const sanitizedPosts = (mode === 'thread' ? rawPosts.slice(0, 3) : rawPosts.slice(0, 1)).map(
        (p) => enforceMastodonLimit(String(p), 480)
      );

      if (sanitizedPosts.length === 0) {
        res.status(502).json({ error: 'Concierge tidak menghasilkan draf balasan. Silakan coba ulang.' });
        return;
      }

      const validSentiments = ['Santun', 'Persuasif', 'Empatik', 'Netral', 'Hati-hati'] as const;
      const normalizedSentiment = validSentiments.find(
        (s) => s.toLowerCase() === (parsed.messageSentiment ?? '').trim().toLowerCase()
      ) ?? (parsed.needsScholarlyReferral ? 'Hati-hati' : 'Santun');

      res.json({
        posts: sanitizedPosts,
        pillarsApplied:
          Array.isArray(parsed.pillarsApplied) && parsed.pillarsApplied.length > 0
            ? parsed.pillarsApplied.slice(0, 3)
            : ['Akhlak & Hikmah'],
        needsScholarlyReferral: Boolean(parsed.needsScholarlyReferral),
        clarifyingQuestion:
          typeof parsed.clarifyingQuestion === 'string' && parsed.clarifyingQuestion.trim()
            ? parsed.clarifyingQuestion.trim()
            : null,
        adabNote:
          typeof parsed.adabNote === 'string' && parsed.adabNote.trim()
            ? parsed.adabNote.trim()
            : 'Disusun dengan adab komunikasi yang tenang dan praktis untuk Mastodon.',
        detectedLanguage: parsed.detectedLanguage || 'Bahasa Indonesia',
        messageSentiment: normalizedSentiment,
        sentimentSummary:
          typeof parsed.sentimentSummary === 'string' && parsed.sentimentSummary.trim()
            ? parsed.sentimentSummary.trim()
            : 'Bahasa tenang, konstruktif, dan menjaga adab diskusi.',
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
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
    console.log(`Kaffah AI Concierge server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
