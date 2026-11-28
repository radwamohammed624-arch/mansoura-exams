import Link from "next/link";
import { ArrowRight, Cog, GraduationCap, Sprout, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

const levels = [
  { level: 1, name: "المستوى الأول", icon: Sprout },
  { level: 2, name: "المستوى الثاني", icon: Cog },
  { level: 3, name: "المستوى الثالث", icon: Wrench },
  { level: 4, name: "المستوى الرابع", icon: GraduationCap },
];

export default async function SubjectsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.from("subjects").select("level");

  const counts: Record<number, number> = {};
  (data ?? []).forEach((row: { level: number }) => {
    counts[row.level] = (counts[row.level] ?? 0) + 1;
  });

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
        <h1 className="mb-2 text-2xl font-extrabold">المواد الدراسية</h1>
        <p className="mb-8 text-slate-600 dark:text-slate-400">
          اختاري المستوى عشان تشوفي مواده.
        </p>

        {error && (
          <p className="mb-6 rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            حصلت مشكلة في تحميل المواد: {error.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {levels.map(({ level, name, icon: Icon }) => {
            const count = counts[level] ?? 0;
            return (
              <Link
                key={level}
                href={`/subjects/${level}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/40 dark:text-emerald-400">
                  <Icon size={28} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">{name}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {count > 0 ? `${count} مواد` : "لا توجد مواد بعد"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}