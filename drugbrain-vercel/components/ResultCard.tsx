"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ResultCard({
  text,
  warning,
  title,
}: {
  text: string;
  warning: boolean;
  title?: string;
}) {
  return (
    <div className={warning ? "glass-card-warning p-6 mt-4" : "glass-card p-6 mt-4"}>
      {title && (
        <h3 className={warning ? "text-red-400 font-bold mb-3 text-lg" : "font-bold mb-3 text-lg"}>
          {warning ? "⚠️ " : ""}{title}
        </h3>
      )}
      <div className="prose-dark">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
    </div>
  );
}
