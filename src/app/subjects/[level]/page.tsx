import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

const levelNames: Record<number, string> = {
  1: "المستوى الأول",
  2: "المستوى الثاني",
  3: "المستوى الثالث",
  4: "المستوى الرابع",
};

export default async function LevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level: levelParam } = await params;
  const level = Number(levelParam);

  if (![1, 2, 3, 4].includes(level)) notFound();

  const supabase = await createClient();

  const { data: subjects, error } = await supabase
    .from("subjects")
    .select("id, name, semester, department")
    .eq("level", level)
    .order("name");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/subjects"
            className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400"
          >
            <ArrowRight size={18} />
            كل المستويات
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">{levelNames[level]}</h1>

        {error && (
          <p className="rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            حصلت مشكلة في تحميل المواد: {error.message}
          </p>
        )}

        {subjects && subjects.length === 0 && (
          <p className="text-slate-500">مفيش مواد مضافة للمستوى ده لسه.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects?.map((subject) => (
            <div
              key={subject.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="font-bold">{subject.name}</h2>
              {(subject.semester || subject.department) && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {subject.semester ? `الترم ${subject.semester}` : ""}
                  {subject.semester && subject.department ? " - " : ""}
                  {subject.department ?? ""}
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}