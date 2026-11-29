"""
بناء قاعدة FAISS مرة واحدة — شغّله محلياً قبل النشر.
بيعمل فولدر faiss_index_v3 جاهز للرفع على GitHub.
"""
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import CharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
import os

print("⏳ جاري قراءة الكتب الطبية...")
books_list = [
    "Clinical Pharmacology Made Incredibly Easy (3rd Ed.).pdf",
]

all_docs = []
for path in books_list:
    if os.path.exists(path):
        print(f"✅ جاري تحميل {path}...")
        loader = PyPDFLoader(path)
        docs = loader.load()
        # حد أقصى للصفحات عشان الذاكرة والوقت
        all_docs.extend(docs[:300])
        print(f"   تم تحميل {len(docs)} صفحة (هنستخدم أول 300)")
    else:
        print(f"❌ الملف {path} غير موجود!")

if all_docs:
    print("✂️ جاري تقطيع النصوص...")
    splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    split_docs = splitter.split_documents(all_docs)
    split_docs = split_docs[:2000]
    print(f"   تم تقسيم لـ {len(split_docs)} مقطع")

    print("🧠 جاري بناء قاعدة FAISS...")
    embed_model = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )
    vector_store = FAISS.from_documents(split_docs, embed_model)
    vector_store.save_local("faiss_index_v3")
    print("🎉 تم! ارفع فولدر 'faiss_index_v3' على GitHub.")
else:
    print("⚠️ لم يتم العثور على أي ملفات PDF.")
