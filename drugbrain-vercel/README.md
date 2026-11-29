# 🛸 DrugBrain — Vercel Version

نسخة **Next.js + Vercel** من برنامج hazem ewida — من غير ما تقع.

## ليه نسخة Vercel؟

Streamlit تقيل (EasyOCR + FAISS + Embeddings) وبيقع على الخطة المجانية.
نسخة Vercel خفيفة: **Next.js للواجهة + Groq API للذكاء** — من غير FAISS ولا OCR ثقيل.

| | Streamlit (المصلّح) | Vercel (دي) |
|---|---|---|
| الواجهة | Streamlit | Next.js + Tailwind |
| الذكاء | Groq + FAISS RAG | Groq مباشرة |
| OCR | EasyOCR (تقيل) | كتابة يدوية |
| النشر | Streamlit Cloud | Vercel |
| الوقوع | قليل (بعد الإصلاح) | شبه مستحيل |

## التشغيل محلياً

```bash
cd drugbrain-vercel
npm install

# حط المفتاح في .env.local
cp .env.example .env.local
# عدّل .env.local وحط GROQ_API_KEY

npm run dev
# افتح http://localhost:3000
```

## النشر على Vercel

1. ارفع المجلد ده على GitHub
2. ادخل [vercel.com](https://vercel.com) → Add New Project
3. اختار الريبو وحدّد **Root Directory = `drugbrain-vercel`**
4. **Environment Variables** → ضيف:
   ```
   GROQ_API_KEY = gsk_...
   ```
5. Deploy

## الـ API Routes

- `POST /api/chat` — استفسار طبي
- `POST /api/interactions` — فحص تعارضات
- `POST /api/prescription` — تحليل روشتة (نص)
- `POST /api/lab` — تحليل تحاليل (نص)

كلها بتاخد `{ patient, query/text/drugs }` وترجع `{ text, warning }`.

## ملاحظة

للاستخدام التعليمي — مش بديل عن استشارة صيدلي/طبيب.
