import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function SubjectsPage() {
  const supabase = await createClient();

  const { data: subjects, error } = await supabase
    .from("subjects")
    .select("*")
    .order("level")
    .order("name");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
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

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">المواد الدراسية</h1>

        {error && (
          <p className="rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            حصلت مشكلة في تحميل المواد: {error.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects?.map((subject) => (
            <div
              key={subject.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="font-bold">{subject.name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                الفرقة {subject.level}
                {subject.semester ? ` - الترم ${subject.semester}` : ""}
              </p>
              {subject.department && (
                <p className="text-sm text-slate-500 dark:text-slate-500">
                  {subject.department}
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}