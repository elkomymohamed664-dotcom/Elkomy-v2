# 🛸 DrugBrain Intelligence OS — Fixed Version

نسخة مصلّحة من برنامج **hazem ewida** (`hzaemewida/DrugBrain`) — مساعد صيدلي ذكي بالعربي.

## إيه اللي اتصلّح؟

| المشكلة الأصلية | الإصلاح |
|---|---|
| بيقع لو `GROQ_API_KEY` مش موجود | رسالة ودية + وضع معاينة من غير ما يقع |
| بيحمّل OCR و Embeddings عند الفتح | تحميل كسول (Lazy) — بس لما تحتاجهم |
| لو FAISS مش موجود بيقع | وضع LLM-Only — بيكمل من غير كتب |
| اختلاف اسم الفولدر `faiss_index` vs `faiss_index_v3` | بيدوّر في الاتنين |
| مفيش معالجة أخطاء | كل عملية ثقيلة محاطة بـ try/except |
| بياكل ذاكرة | حد أقصى للصفحات والمقاطع + `gc.collect()` |
| مفيش فحص حالة | Sidebar فيه حالة النظام (API / PDF / FAISS) |
| OCR فشل = وقع | يقولك اكتب النص يدوياً |

## التشغيل محلياً

```bash
cd drugbrain-streamlit-fixed
pip install -r requirements.txt

# حط المفتاح في .env
cp .env.example .env
# عدّل .env وحط GROQ_API_KEY بتاعك

# (اختياري) ابنِ قاعدة FAISS مرة واحدة
python create_db.py

streamlit run app.py
```

## النشر على Streamlit Cloud

1. ارفع المجلد ده على GitHub
2. ادخل [share.streamlit.io](https://share.streamlit.io) → New app
3. اختار الريبو والملف `app.py`
4. **Settings → Secrets** → ضيف:
   ```
   GROQ_API_KEY = "gsk_..."
   ```
5. Deploy

> لو رفعت فولدر `faiss_index_v3` مع الكود، التطبيق هيستخدمه على طول من غير ما يبنيه.

## الملفات

- `app.py` — التطبيق المصلّح
- `create_db.py` — بناء قاعدة FAISS
- `requirements.txt` — الاعتماديات
- `.streamlit/config.toml` — إعدادات السيرفر
- `Clinical Pharmacology Made Incredibly Easy (3rd Ed.).pdf` — كتاب المرجع (اختياري)

## ملاحظة

النسخة دي للاستخدام التعليمي — مش بديل عن استشارة صيدلي/طبيب.
