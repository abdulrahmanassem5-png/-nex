"use client";

import { useState, useTransition } from "react";
import { KeyRound, Eye, EyeOff, RefreshCw, Check } from "lucide-react";
import { generateApiKey } from "./actions";

export default function ApiKeyManager({ initialKey }: { initialKey: string | null }) {
  const [apiKey, setApiKey] = useState<string | null>(initialKey);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    if (apiKey && !confirm("إنشاء مفتاح جديد سيقوم بإبطال المفتاح القديم. هل أنت متأكد؟")) return;
    
    startTransition(async () => {
      try {
        const key = await generateApiKey();
        setApiKey(key);
        setShowKey(true);
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleCopy = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel p-6 stagger-3">
      <div className="flex items-center gap-3 mb-4 border-b border-b pb-4">
        <KeyRound className="text-warning" />
        <h3 className="font-bold text-lg">الربط البرمجي (API)</h3>
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          استخدم مفتاح الـ API لربط النظام بالتطبيقات الخارجية أو منصات التجارة الإلكترونية لإضافة المنتجات آلياً.
        </p>

        {apiKey ? (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold">API Key الحالي</label>
            <div className="flex items-center gap-2">
              <input 
                type={showKey ? "text" : "password"} 
                readOnly 
                value={apiKey} 
                className="input-field" 
                style={{ flex: 1, fontFamily: "monospace" }} 
              />
              <button onClick={() => setShowKey(!showKey)} className="btn-secondary" style={{ padding: "0.75rem" }} title="عرض/إخفاء">
                {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              <button onClick={handleCopy} className="btn-secondary" style={{ padding: "0.75rem" }} title="نسخ">
                {copied ? <Check size={20} className="text-success" /> : <span style={{ fontWeight: 'bold' }}>نسخ</span>}
              </button>
            </div>
            <button onClick={handleGenerate} disabled={isPending} className="text-sm text-danger mt-2 text-right hover:underline w-fit">
              إبطال وتوليد مفتاح جديد
            </button>
          </div>
        ) : (
          <button onClick={handleGenerate} disabled={isPending} className="btn-primary flex items-center gap-2 w-fit" style={{ marginTop: 0 }}>
            <RefreshCw size={18} className={isPending ? "animate-spin" : ""} />
            <span>توليد مفتاح API</span>
          </button>
        )}
      </div>
    </div>
  );
}
