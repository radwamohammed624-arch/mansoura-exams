"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AdminHomePage() {
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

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
          const { count } = await supabase
            .from("exams")
            .select("id", { count: "exact", head: true })
            .eq("status", "pending");
          setPendingCount(count ?? 0);
        }
      }
      setLoading(false);
    }
    init();
  }, [supabase]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400"
          >
            <ArrowRight size={18} />
            الرئيسية
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">لوحة الإدارة</h1>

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
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/admin/exams"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/40 dark:text-emerald-400">
                <ClipboardCheck size={28} />
              </div>
              <div>
                <h2 className="text-lg font-bold">مراجعة الامتحانات</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {pendingCount > 0
                    ? `${pendingCount} امتحان منتظر المراجعة`
                    : "مفيش امتحانات منتظرة"}
                </p>
              </div>
            </Link>

            <Link
              href="/admin/subjects"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/40 dark:text-emerald-400">
                <BookOpen size={28} />
              </div>
              <div>
                <h2 className="text-lg font-bold">إدارة المواد</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  إضافة وتعديل وحذف المواد
                </p>
              </div>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}