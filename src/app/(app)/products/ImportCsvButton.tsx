"use client";

import { FileUp, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { importProductsFromCSV } from "./actions";

export default function ImportCsvButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <form action={(formData) => {
      startTransition(async () => {
        try {
          await importProductsFromCSV(formData);
          alert("تم الاستيراد بنجاح!");
        } catch (e: any) {
          alert("خطأ أثناء الاستيراد: " + e.message);
        }
      });
    }}>
      <label className="btn-secondary cursor-pointer" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0 }}>
        {isPending ? <Loader2 size={20} className="animate-spin" /> : <FileUp size={20} />}
        <span>{isPending ? "جاري الاستيراد..." : "استيراد ملف CSV"}</span>
        <input 
          type="file" 
          name="file" 
          accept=".csv" 
          required 
          style={{ display: 'none' }} 
          onChange={(e) => {
            if (e.target.files?.length) {
              e.target.form?.requestSubmit();
            }
          }} 
        />
      </label>
    </form>
  );
}
