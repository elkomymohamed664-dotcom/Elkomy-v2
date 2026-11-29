"""
DrugBrain Intelligence OS — Fixed Version
==========================================
إصلاحات النسخة دي:
1. GROQ_API_KEY آمن (مش بيقع لو مش موجود)
2. تحميل كسول (Lazy Loading) — الـ OCR والـ Embeddings مش بيتحملوا غير لما تحتاجهم
3. معالجة أخطاء كاملة — أي خطأ بيطلع رسالة بدل ما يوقع التطبيق
4. وضع LLM-Only لو الـ FAISS مش موجود (مش بيقع)
5. فحص صحة النظام في الـ Sidebar
6. إدارة ذاكرة أفضل
"""
import os
import gc
import traceback

import streamlit as st

# ====== 1. إعدادات الصفحة ======
st.set_page_config(
    page_title="Drugbrain Intelligence OS",
    layout="wide",
    page_icon="🛸",
    initial_sidebar_state="expanded",
)

# ====== 2. أدوات مساعدة آمنة ======
def get_groq_api_key():
    """يجيب المفتاح من Secrets أو البيئة، من غير ما يوقع التطبيق."""
    # 1) Streamlit Secrets
    try:
        if "GROQ_API_KEY" in st.secrets:
            key = st.secrets["GROQ_API_KEY"]
            if key and str(key).strip():
                return str(key).strip()
    except Exception:
        pass
    # 2) متغير بيئة
    key = os.getenv("GROQ_API_KEY", "").strip()
    if key:
        return key
    return None


def get_age_category(age):
    if age < 2:
        return "رضيع (أقل من سنتين)"
    elif age < 12:
        return "طفل"
    elif age < 18:
        return "مراهق"
    elif age < 65:
        return "بالغ"
    else:
        return "كبير سن"


WARNING_KEYWORDS = [
    "خطر", "خطير", "ممنوع", "تحذير", "تفاعل خطير",
    "contraindicated", "dangerous", "warning", "severe",
    "نزيف", "مميت", "احذر", "لا يجوز", "يُمنع",
]


def is_warning(text):
    try:
        return any(kw in text.lower() for kw in WARNING_KEYWORDS)
    except Exception:
        return False


# ====== 3. الدوال الثقيلة — كلها Lazy + try/except ======
@st.cache_resource(show_spinner=False)
def get_llm():
    """يرجع الـ LLM أو None لو المفتاح مش موجود — من غير ما يقع."""
    api_key = get_groq_api_key()
    if not api_key:
        return None
    try:
        from langchain_groq import ChatGroq
        return ChatGroq(
            api_key=api_key,
            model_name="llama-3.3-70b-versatile",
            temperature=0.1,
            max_tokens=2048,
        )
    except Exception as e:
        st.error(f"❌ خطأ في تهيئة الـ LLM: {e}")
        return None


@st.cache_resource(show_spinner=False)
def get_embeddings():
    try:
        from langchain_huggingface import HuggingFaceEmbeddings
        return HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
    except Exception as e:
        st.warning(f"⚠️ تعذر تحميل Embeddings: {e}")
        return None


@st.cache_resource(show_spinner=False)
def get_vector_store():
    """
    يحاول يلاقي FAISS index جاهز في أي من المسارات دي:
    - faiss_index_v3 (الأصلي)
    - faiss_index (بتاع create_db.py)
    لو مش موجود، يحاول يبنيه من الـ PDF — ولو فشل، يرجع None
    والتطبيق يكمل في وضع LLM-Only.
    """
    try:
        from langchain_community.vectorstores import FAISS

        embed_model = get_embeddings()
        if embed_model is None:
            return None

        for index_path in ["faiss_index_v3", "faiss_index"]:
            if os.path.exists(index_path) and os.path.isdir(index_path):
                try:
                    return FAISS.load_local(
                        index_path, embed_model,
                        allow_dangerous_deserialization=True,
                    )
                except Exception as e:
                    st.warning(f"⚠️ تعذر تحميل {index_path}: {e}")

        # بناء من PDF (مرة واحدة بس)
        from langchain_community.document_loaders import PyPDFLoader
        from langchain_text_splitters import CharacterTextSplitter

        books = [
            "Clinical Pharmacology Made Incredibly Easy (3rd Ed.).pdf",
        ]
        all_docs = []
        for b in books:
            if os.path.exists(b):
                try:
                    loader = PyPDFLoader(b)
                    docs = loader.load()
                    # حد أقصى للصفحات عشان الذاكرة
                    all_docs.extend(docs[:300])
                except Exception as e:
                    st.warning(f"⚠️ تعذر قراءة {b}: {e}")

        if not all_docs:
            return None

        splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
        split_docs = splitter.split_documents(all_docs)
        # حد أقصى للمقاطع
        split_docs = split_docs[:2000]
        v_store = FAISS.from_documents(split_docs, embed_model)
        try:
            v_store.save_local("faiss_index_v3")
        except Exception:
            pass
        gc.collect()
        return v_store
    except Exception as e:
        st.warning(f"⚠️ وضع LLM-Only (بدون RAG): {e}")
        return None


def get_ocr_reader():
    """
    OCR Lazy — بيتحمل مرة واحدة بس ويتخزن في session_state.
    لو فشل، يرجع None والتطبيق يقولك اكتب النص يدوياً.
    """
    if "ocr_reader" in st.session_state and st.session_state["ocr_reader"] is not None:
        return st.session_state["ocr_reader"]
    try:
        import easyocr
        reader = easyocr.Reader(["en"], gpu=False, download_enabled=True)
        st.session_state["ocr_reader"] = reader
        return reader
    except Exception as e:
        st.error(f"❌ تعذر تحميل OCR: {e}\nاكتب نص الروشتة/التحليل يدوياً بدلاً من ذلك.")
        return None


def ask_drugbrain(llm, v_store, query, is_table=False, age=30, weight=70,
                  gender="ذكر", conditions=None):
    """يسأل الـ LLM مع سياق اختياري من FAISS — آمن ضد الأخطاء."""
    conditions = conditions or []
    context = ""
    if v_store is not None:
        try:
            docs = v_store.similarity_search(query, k=3)
            context = "\n".join([d.page_content[:1500] for d in docs])
        except Exception:
            context = ""

    age_cat = get_age_category(age)
    patient_info = (
        f"المريض {gender}، فئة عمرية: {age_cat}، "
        f"عمره {age} سنة، وزنه {weight} كجم."
    )
    if conditions:
        patient_info += f" عنده: {', '.join(conditions)}."

    pediatric_note = (
        "\nتنبيه: المريض طفل — احسب الجرعة على أساس الوزن (mg/kg) وكن دقيقاً جداً."
        if age < 12 else ""
    )
    table_instr = (
        "\nهام: اعرض الأدوية في جدول Markdown (الدواء | الجرعة | ملاحظات)."
        if is_table else ""
    )
    context_block = f"\nالسياق الطبي: {context}" if context else ""

    prompt = f"""بيانات المريض: {patient_info}{pediatric_note}{context_block}
السؤال: {query}{table_instr}
أجب باللهجة المصرية العامية كخبير صيدلي، مع مراعاة بيانات المريض في تحديد الجرعات والتحذيرات.
لو السؤال خارج الأدوية، وضّح إنك مساعد دوائي."""

    try:
        result = llm.invoke(prompt).content
    except Exception as e:
        raise RuntimeError(f"خطأ في استدعاء الـ LLM: {e}") from e

    import markdown
    html = markdown.markdown(result, extensions=["tables"])
    return html, is_warning(result)


def show_result(html, warning, title=None):
    card_class = "report-card-warning" if warning else "report-card"
    title_html = f"<h3>{'⚠️ ' if warning else ''}{title}</h3>" if title else ""
    st.markdown(
        f"<div class='{card_class}'>{title_html}{html}</div>",
        unsafe_allow_html=True,
    )


# ====== 4. التنسيق (نفس الأصلي) ======
st.markdown("""
    <style>
    @keyframes gradient-shift {
        0%   { background-position: 0% 50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }
    .particles-container {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        pointer-events: none; z-index: 0; overflow: hidden;
    }
    .particle {
        position: absolute; border-radius: 50%; opacity: 0;
        animation: float-up linear infinite;
    }
    @keyframes float-up {
        0%   { transform: translateY(100vh) scale(0); opacity: 0; }
        10%  { opacity: 1; }
        90%  { opacity: 0.6; }
        100% { transform: translateY(-10vh) scale(1.2); opacity: 0; }
    }
    .p1  { width:4px;  height:4px;  left:5%;   background:#7f00ff; animation-duration:12s; animation-delay:0s;    }
    .p2  { width:3px;  height:3px;  left:12%;  background:#00d2ff; animation-duration:15s; animation-delay:1.5s;  }
    .p3  { width:5px;  height:5px;  left:20%;  background:#ff007f; animation-duration:10s; animation-delay:3s;    }
    .p4  { width:2px;  height:2px;  left:28%;  background:#7f00ff; animation-duration:18s; animation-delay:0.5s;  }
    .p5  { width:4px;  height:4px;  left:35%;  background:#00d2ff; animation-duration:13s; animation-delay:2s;    }
    .p6  { width:3px;  height:3px;  left:42%;  background:#7f00ff; animation-duration:16s; animation-delay:4s;    }
    .p7  { width:6px;  height:6px;  left:50%;  background:#00d2ff; animation-duration:11s; animation-delay:1s;    }
    .p8  { width:2px;  height:2px;  left:57%;  background:#ff007f; animation-duration:14s; animation-delay:2.5s;  }
    .p9  { width:4px;  height:4px;  left:63%;  background:#7f00ff; animation-duration:17s; animation-delay:0s;    }
    .p10 { width:3px;  height:3px;  left:70%;  background:#00d2ff; animation-duration:12s; animation-delay:3.5s;  }
    .p11 { width:5px;  height:5px;  left:76%;  background:#7f00ff; animation-duration:15s; animation-delay:1s;    }
    .p12 { width:2px;  height:2px;  left:82%;  background:#ff007f; animation-duration:10s; animation-delay:4.5s;  }
    .p13 { width:4px;  height:4px;  left:88%;  background:#00d2ff; animation-duration:13s; animation-delay:2s;    }
    .p14 { width:3px;  height:3px;  left:93%;  background:#7f00ff; animation-duration:16s; animation-delay:0.5s;  }
    .p15 { width:5px;  height:5px;  left:8%;   background:#00d2ff; animation-duration:19s; animation-delay:5s;    }
    .p16 { width:2px;  height:2px;  left:17%;  background:#ff007f; animation-duration:11s; animation-delay:1.5s;  }
    .p17 { width:4px;  height:4px;  left:32%;  background:#7f00ff; animation-duration:14s; animation-delay:3s;    }
    .p18 { width:3px;  height:3px;  left:47%;  background:#00d2ff; animation-duration:17s; animation-delay:2.5s;  }
    .p19 { width:5px;  height:5px;  left:68%;  background:#7f00ff; animation-duration:12s; animation-delay:4s;    }
    .p20 { width:2px;  height:2px;  left:85%;  background:#ff007f; animation-duration:15s; animation-delay:1s;    }
    .particle { box-shadow: 0 0 6px 2px currentColor; }
    @keyframes card-glow {
        0%   { border-color: rgba(127,0,255,0.4); box-shadow: 0 8px 32px rgba(127,0,255,0.15); }
        50%  { border-color: rgba(0,210,255,0.6); box-shadow: 0 8px 32px rgba(0,210,255,0.2);  }
        100% { border-color: rgba(127,0,255,0.4); box-shadow: 0 8px 32px rgba(127,0,255,0.15); }
    }
    @keyframes card-glow-warning {
        0%   { border-color: rgba(255,50,50,0.6); box-shadow: 0 8px 32px rgba(255,50,50,0.3); }
        50%  { border-color: rgba(255,150,0,0.8); box-shadow: 0 8px 32px rgba(255,150,0,0.4); }
        100% { border-color: rgba(255,50,50,0.6); box-shadow: 0 8px 32px rgba(255,50,50,0.3); }
    }
    .report-card {
        background: rgba(255,255,255,0.08); backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px); padding: 28px; border-radius: 20px;
        border: 1px solid rgba(127,0,255,0.4); animation: card-glow 4s ease-in-out infinite;
        color: inherit; direction: rtl; text-align: right; line-height: 1.8;
        position: relative; z-index: 1; margin-top: 12px;
    }
    .report-card::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
        border-radius: 20px 20px 0 0;
        background: linear-gradient(90deg, #7f00ff, #00d2ff, #ff007f);
    }
    .report-card h3 {
        background: linear-gradient(90deg, #7f00ff, #00d2ff);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        margin-bottom: 12px; font-size: 1.2rem;
    }
    .report-card-warning {
        background: rgba(255,50,50,0.08); backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px); padding: 28px; border-radius: 20px;
        border: 1px solid rgba(255,50,50,0.6);
        animation: card-glow-warning 2s ease-in-out infinite;
        color: inherit; direction: rtl; text-align: right; line-height: 1.8;
        position: relative; z-index: 1; margin-top: 12px;
    }
    .report-card-warning::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
        border-radius: 20px 20px 0 0;
        background: linear-gradient(90deg, #ff3232, #ff9600, #ff3232);
    }
    .report-card-warning h3 { color: #ff4444; margin-bottom: 12px; font-size: 1.2rem; }
    .report-card table, .report-card-warning table {
        width: 100%; border-collapse: collapse; margin-top: 12px; direction: rtl;
    }
    .report-card th {
        background: linear-gradient(90deg, rgba(127,0,255,0.3), rgba(0,210,255,0.3));
        color: inherit; padding: 10px 14px; text-align: right; font-weight: 700;
        border-bottom: 2px solid rgba(127,0,255,0.5);
    }
    .report-card-warning th {
        background: linear-gradient(90deg, rgba(255,50,50,0.3), rgba(255,150,0,0.3));
        color: inherit; padding: 10px 14px; text-align: right; font-weight: 700;
        border-bottom: 2px solid rgba(255,50,50,0.5);
    }
    .report-card td, .report-card-warning td {
        padding: 9px 14px; text-align: right;
        border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .report-card tr:hover td { background: rgba(127,0,255,0.08); }
    .report-card-warning tr:hover td { background: rgba(255,50,50,0.08); }
    .animated-title {
        background: linear-gradient(270deg, #ff007f, #7f00ff, #00d2ff, #3a7bd5);
        background-size: 400% 400%; -webkit-background-clip: text;
        -webkit-text-fill-color: transparent; animation: gradient-shift 5s ease infinite;
        text-align: center; font-size: 3.2rem; font-weight: 900;
        position: relative; z-index: 1;
    }
    .stButton>button {
        background: linear-gradient(90deg, #7f00ff, #ff007f);
        color: white; border-radius: 10px; border: none;
    }
    .patient-badge {
        background: rgba(127,0,255,0.15); border: 1px solid rgba(127,0,255,0.4);
        border-radius: 12px; padding: 10px 14px; font-size: 0.85rem;
        direction: rtl; text-align: right; margin-bottom: 8px; color: inherit;
    }
    </style>
    <div class="particles-container">
      <div class="particle p1"></div><div class="particle p2"></div>
      <div class="particle p3"></div><div class="particle p4"></div>
      <div class="particle p5"></div><div class="particle p6"></div>
      <div class="particle p7"></div><div class="particle p8"></div>
      <div class="particle p9"></div><div class="particle p10"></div>
      <div class="particle p11"></div><div class="particle p12"></div>
      <div class="particle p13"></div><div class="particle p14"></div>
      <div class="particle p15"></div><div class="particle p16"></div>
      <div class="particle p17"></div><div class="particle p18"></div>
      <div class="particle p19"></div><div class="particle p20"></div>
    </div>
    <h1 class="animated-title">🛸 Drugbrain Intelligence OS 🧬</h1>
""", unsafe_allow_html=True)


# ====== 5. الواجهة ======
def main():
    if "session_uses" not in st.session_state:
        st.session_state.session_uses = 0
    st.session_state.session_uses += 1
    if st.session_state.session_uses % 10 == 0:
        gc.collect()

    # ===== Sidebar =====
    with st.sidebar:
        st.header("👤 بيانات المريض")
        gender = st.radio("الجنس", ["ذكر", "أنثى"], horizontal=True)
        age = st.number_input("العمر (سنة)", min_value=0, max_value=120, value=30)
        weight = st.number_input("الوزن (كجم)", min_value=1, max_value=200, value=70)
        age_cat = get_age_category(age)
        st.info(f"الفئة العمرية: **{age_cat}**")
        conditions = st.multiselect(
            "حالات خاصة",
            ["فشل كلوي", "فشل كبدي", "حمل", "رضاعة", "سكر", "ضغط", "حساسية من البنسلين"],
        )

        st.divider()
        st.header("🩺 حالة النظام")
        api_key = get_groq_api_key()
        st.write(f"🔑 GROQ API: {'✅ موجود' if api_key else '❌ مش موجود'}")
        pdf_exists = os.path.exists(
            "Clinical Pharmacology Made Incredibly Easy (3rd Ed.).pdf"
        )
        st.write(f"📚 كتاب المرجع: {'✅ موجود' if pdf_exists else '⚠️ مش موجود (وضع LLM-Only)'}")
        faiss_exists = os.path.exists("faiss_index_v3") or os.path.exists("faiss_index")
        st.write(f"🗄️ قاعدة FAISS: {'✅ موجودة' if faiss_exists else '⚠️ هتتبني أول مرة'}")

        if not api_key:
            st.error(
                "⚠️ **GROQ_API_KEY مش موجود!**\n\n"
                "ضيفه في Streamlit Cloud:\n"
                "`Settings → Secrets → GROQ_API_KEY = ...`\n\n"
                "أو محلياً في `.env` أو متغير بيئة."
            )

        st.divider()
        st.header("⚙️ إدارة النظام")
        if st.button("♻️ تنشيط الذاكرة (Reboot)"):
            try:
                st.cache_resource.clear()
            except Exception:
                pass
            gc.collect()
            st.rerun()
        st.caption("لو التطبيق تقل، دوس هنا.")

    # Patient Badge
    gender_icon = "👨" if gender == "ذكر" else "👩"
    conditions_text = f" | {', '.join(conditions)}" if conditions else ""
    st.markdown(f"""
        <div class='patient-badge'>
        {gender_icon} <b>{gender}</b> | {age_cat} | {age} سنة | {weight} كجم{conditions_text}
        </div>
    """, unsafe_allow_html=True)

    # تحميل الـ LLM (آمن)
    llm = get_llm()
    if llm is None:
        st.warning(
            "⚠️ **التطبيق شغال في وضع المعاينة** — "
            "ضيف `GROQ_API_KEY` في Secrets عشان تفعّل الذكاء الاصطناعي."
        )
        st.info("تقدر تشوف الواجهة والتبويبات، لكن البحث مش هيشتغل من غير المفتاح.")
        # نكمل عرض الواجهة من غير ما نقع
        v_store = None
    else:
        # الـ FAISS بيتحمل Lazy — من غير ما يوقع التطبيق
        with st.spinner("⏳ جاري تجهيز قاعدة المعرفة..."):
            v_store = get_vector_store()
        if v_store is None:
            st.caption("ℹ️ شغال في وضع LLM-Only (من غير كتب PDF) — الإجابات من معرفة النموذج.")

    tab1, tab2, tab3, tab4 = st.tabs(
        ["👁️ الروشتات", "💬 استفسار طبي", "⚠️ التعارضات", "🩸 التحاليل"]
    )

    # ---- Tab 1: الروشتات ----
    with tab1:
        st.subheader("👁️ تحليل الروشتات بالصور")
        f1 = st.file_uploader(
            "ارفع صورة الروشتة:", type=["jpg", "png", "jpeg"], key="rx"
        )
        manual_rx = st.text_area(
            "أو اكتب نص الروشتة يدوياً (لو الـ OCR مش شغال):",
            placeholder="مثال: Panadol 500mg 3 مرات يومياً...",
            key="manual_rx",
        )
        if st.button("🚀 ابدأ التحليل", key="b1"):
            if llm is None:
                st.error("❌ ضيف GROQ_API_KEY الأول.")
            else:
                raw_text = manual_rx.strip()
                if f1 is not None and not raw_text:
                    with st.spinner("👀 جاري قراءة الروشتة (OCR)..."):
                        try:
                            from PIL import Image
                            import numpy as np
                            reader = get_ocr_reader()
                            if reader is None:
                                st.error("❌ OCR مش متاح — اكتب النص يدوياً.")
                            else:
                                img = np.array(Image.open(f1))
                                raw_text = " ".join(reader.readtext(img, detail=0))
                                del img
                                gc.collect()
                                st.success(f"✅ تم قراءة: {raw_text[:200]}")
                        except Exception as e:
                            st.error(f"❌ خطأ في OCR: {e}")
                            raw_text = ""
                if raw_text:
                    with st.spinner("🩺 جاري استخراج الأدوية..."):
                        try:
                            html, warning = ask_drugbrain(
                                llm, v_store,
                                f"حلل الروشتة دي وطلع الأدوية: {raw_text}",
                                is_table=True, age=age, weight=weight,
                                gender=gender, conditions=conditions,
                            )
                            show_result(html, warning, "🩺 التقرير")
                        except Exception as e:
                            st.error(f"❌ {e}")
                elif not f1:
                    st.warning("ارفع صورة أو اكتب النص الأول.")

    # ---- Tab 2: استفسار ----
    with tab2:
        st.subheader("💬 اسأل عن أي دواء أو حالة")
        q = st.text_input("اسأل عن أي دواء أو حالة:", key="q2")
        if st.button("🔍 بحث", key="b2"):
            if llm is None:
                st.error("❌ ضيف GROQ_API_KEY الأول.")
            elif not q.strip():
                st.warning("اكتب سؤالك الأول.")
            else:
                with st.spinner("🧠 جاري التفكير..."):
                    try:
                        html, warning = ask_drugbrain(
                            llm, v_store, q,
                            age=age, weight=weight,
                            gender=gender, conditions=conditions,
                        )
                        show_result(html, warning)
                    except Exception as e:
                        st.error(f"❌ {e}")

    # ---- Tab 3: التعارضات ----
    with tab3:
        st.subheader("⚠️ فحص التعارضات الدوائية")
        drugs = st.text_area(
            "أدخل الأدوية لفحص التفاعلات (كل دواء في سطر):",
            placeholder="Warfarin\nAspirin\nIbuprofen",
            key="drugs",
        )
        if st.button("🚨 فحص", key="b3"):
            if llm is None:
                st.error("❌ ضيف GROQ_API_KEY الأول.")
            elif not drugs.strip():
                st.warning("اكتب الأدوية الأول.")
            else:
                with st.spinner("🔬 جاري فحص التفاعلات..."):
                    try:
                        html, warning = ask_drugbrain(
                            llm, v_store,
                            f"هل فيه تعارض أو تفاعل خطير بين الأدوية دي؟ {drugs}",
                            is_table=True, age=age, weight=weight,
                            gender=gender, conditions=conditions,
                        )
                        show_result(html, warning, "⚠️ نتيجة الفحص")
                    except Exception as e:
                        st.error(f"❌ {e}")

    # ---- Tab 4: التحاليل ----
    with tab4:
        st.subheader("🩸 تحليل نتائج التحاليل")
        f2 = st.file_uploader(
            "ارفع صورة التحليل:", type=["jpg", "png", "jpeg"], key="lab"
        )
        manual_lab = st.text_area(
            "أو اكتب نتائج التحليل يدوياً:",
            placeholder="Hb 8.5, WBC 12, Platelets 150...",
            key="manual_lab",
        )
        if st.button("🧬 تحليل النتائج", key="b4"):
            if llm is None:
                st.error("❌ ضيف GROQ_API_KEY الأول.")
            else:
                raw_lab = manual_lab.strip()
                if f2 is not None and not raw_lab:
                    with st.spinner("🔍 جاري قراءة التحليل (OCR)..."):
                        try:
                            from PIL import Image
                            import numpy as np
                            reader = get_ocr_reader()
                            if reader is None:
                                st.error("❌ OCR مش متاح — اكتب النتائج يدوياً.")
                            else:
                                raw_lab = " ".join(
                                    reader.readtext(
                                        np.array(Image.open(f2)), detail=0
                                    )
                                )
                                gc.collect()
                                st.success(f"✅ تم قراءة: {raw_lab[:200]}")
                        except Exception as e:
                            st.error(f"❌ خطأ في OCR: {e}")
                            raw_lab = ""
                if raw_lab:
                    with st.spinner("🩸 جاري كتابة التقرير..."):
                        try:
                            html, warning = ask_drugbrain(
                                llm, v_store,
                                f"حلل التحليل ده واشرح النتائج: {raw_lab}",
                                age=age, weight=weight,
                                gender=gender, conditions=conditions,
                            )
                            show_result(html, warning, "🩸 نتائج التحليل")
                        except Exception as e:
                            st.error(f"❌ {e}")
                elif not f2:
                    st.warning("ارفع صورة أو اكتب النتائج الأول.")


if __name__ == "__main__":
    main()
