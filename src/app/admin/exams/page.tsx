"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

type SubjectInfo = { name: string; level: number };

type PendingExam = {
  id: number;
  academic_year: string;
  exam_type: string;
  file_path: string;
  subjects: SubjectInfo | SubjectInfo[] | null;
};

const examTypeLabels: Record<string, string> = {
  final: "نهائي",
  midterm: "ميدتيرم",
  section: "سكشن / أعمال سنة",
  other: "أخرى",
};

export default function AdminExamsPage() {
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [exams, setExams] = useState<PendingExam[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    const { data, error } = await supabase
      .from("exams")
      .select("id, academic_year, exam_type, file_path, subjects(name, level)")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (error) {
      setError("مشكلة في تحميل الامتحانات: " + error.message);
      return;
    }
    setExams((data as PendingExam[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    async function init() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      setUserId(user?.id ?? null);

      if (user) {
        const { data: adminRow } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (adminRow) {
          setIsAdmin(true);
          await loadPending();
        }
      }
      setLoading(false);
    }
    init();
  }, [supabase, loadPending]);

  async function review(id: number, status: "approved" | "rejected") {
    setBusyId(id);
    setError(null);

    const { data, error } = await supabase
      .from("exams")
      .update({ status })
      .eq("id", id)
      .select("id");

    setBusyId(null);

    if (error) {
      setError("فشل التحديث: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      setError("التحديث ما اتنفذش. اتأكدي من صلاحيات الأدمن في Supabase.");
      return;
    }
    setExams((list) => list.filter((e) => e.id !== id));
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/admin"
            className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400"
          >
            <ArrowRight size={18} />
            الإدارة
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">مراجعة الامتحانات</h1>

        {loading ? (
          <p className="text-slate-500">جاري التحميل...</p>
        ) : !userId ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-4">لازم تسجّلي دخول الأول.</p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700"
            >
              تسجيل الدخول
            </Link>
          </div>
        ) : !isAdmin ? (
          <p className="rounded-xl bg-amber-100 p-4 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
            الصفحة دي للأدمن بس.
          </p>
        ) : (
          <>
            {error && (
              <p className="mb-4 rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                {error}
              </p>
            )}

            {exams.length === 0 ? (
              <p className="text-slate-500">
                مفيش امتحانات منتظرة مراجعة دلوقتي. 🎉
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {exams.map((exam) => {
                  const subject = Array.isArray(exam.subjects)
                    ? exam.subjects[0]
                    : exam.subjects;
                  const { data: file } = supabase.storage
                    .from("exams")
                    .getPublicUrl(exam.file_path);
                  const busy = busyId === exam.id;

                  return (
                    <div
                      key={exam.id}
                      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <h2 className="font-bold">{subject?.name ?? "مادة"}</h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {examTypeLabels[exam.exam_type] ?? exam.exam_type}
                        {" - "}
                        <span dir="ltr">{exam.academic_year}</span>
                      </p>
                      {subject?.level && (
                        <p className="text-sm text-slate-500">
                          الفرقة {subject.level}
                        </p>
                      )}

                      <a
                        href={file.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <ExternalLink size={16} />
                        افتحي الملف
                      </a>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          disabled={busy}
                          onClick={() => review(exam.id, "approved")}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Check size={16} />
                          موافقة
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => review(exam.id, "rejected")}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                          <X size={16} />
                          رفض
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}