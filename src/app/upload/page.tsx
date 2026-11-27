"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

type Subject = {
  id: number;
  name: string;
  level: number;
  semester: number | null;
};

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const examTypes = [
  { value: "final", label: "نهائي" },
  { value: "midterm", label: "ميدتيرم" },
  { value: "section", label: "سكشن / أعمال سنة" },
  { value: "other", label: "أخرى" },
];

const currentYear = new Date().getFullYear();
const academicYears = Array.from({ length: 12 }, (_, i) => {
  const y = currentYear - i;
  return `${y}/${y + 1}`;
});

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900";

export default function UploadPage() {
  const [supabase] = useState(() => createClient());
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [year, setYear] = useState(academicYears[1]);
  const [examType, setExamType] = useState("final");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setChecking(false);
    });

    supabase
      .from("subjects")
      .select("id, name, level, semester")
      .order("level")
      .order("name")
      .then(({ data }) => setSubjects(data ?? []));
  }, [supabase]);

  function showError(text: string) {
    setIsError(true);
    setMessage(text);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!userId) return showError("لازم تسجّلي دخول الأول.");
    if (!subjectId) return showError("اختاري المادة.");
    if (!file) return showError("اختاري ملف الامتحان.");
    if (!ALLOWED_TYPES.includes(file.type))
      return showError("نوع الملف غير مدعوم. المسموح: PDF أو صورة (JPG, PNG, WebP).");
    if (file.size > MAX_SIZE)
      return showError("حجم الملف أكبر من 10 ميجا.");

    setSubmitting(true);

    const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
    const path = `${userId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("exams")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setSubmitting(false);
      return showError("فشل رفع الملف: " + uploadError.message);
    }

    const { error: insertError } = await supabase.from("exams").insert({
      subject_id: Number(subjectId),
      academic_year: year,
      exam_type: examType,
      file_path: path,
    });

    setSubmitting(false);

    if (insertError) {
      return showError("فشل حفظ بيانات الامتحان: " + insertError.message);
    }

    setIsError(false);
    setMessage("تم رفع الامتحان بنجاح. هيظهر للطلبة بعد المراجعة. شكراً لمساهمتك!");
    setFile(null);
    setFileKey((k) => k + 1);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="font-bold text-emerald-600 dark:text-emerald-400"
          >
            🌱 بنك الامتحانات
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">ارفع امتحان</h1>

        {checking ? (
          <p className="text-slate-500">جاري التحميل...</p>
        ) : !userId ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-4">لازم تسجّلي دخول عشان ترفعي امتحان.</p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700"
            >
              تسجيل الدخول
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <label className="mb-1 block text-sm font-semibold">المادة</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className={inputClass}
              >
                <option value="">اختاري المادة...</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (الفرقة {s.level})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  السنة الدراسية
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  dir="ltr"
                  className={inputClass}
                >
                  {academicYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  نوع الامتحان
                </label>
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                  className={inputClass}
                >
                  {examTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                ملف الامتحان
              </label>
              <input
                key={fileKey}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:ml-3 file:rounded-xl file:border-0 file:bg-emerald-100 file:px-4 file:py-2 file:font-semibold file:text-emerald-700 dark:file:bg-emerald-900/40 dark:file:text-emerald-300"
              />
              <p className="mt-1 text-xs text-slate-500">
                PDF أو صورة، بحد أقصى 10 ميجا.
              </p>
            </div>

            {message && (
              <p
                className={`rounded-xl p-3 text-sm ${
                  isError
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-600 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "جاري الرفع..." : "ارفع الامتحان"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}