import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

const examTypeLabels: Record<string, string> = {
  final: "نهائي",
  midterm: "ميدتيرم",
  section: "سكشن / أعمال سنة",
  other: "أخرى",
};

export default async function ExamsPage() {
  const supabase = await createClient();

  const { data: exams, error } = await supabase
    .from("exams")
    .select("id, academic_year, exam_type, file_path, subjects(name, level)")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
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

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-extrabold">الامتحانات</h1>

        {error && (
          <p className="rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            حصلت مشكلة في تحميل الامتحانات: {error.message}
          </p>
        )}

        {exams && exams.length === 0 && (
          <p className="text-slate-500">
            مفيش امتحانات منشورة لسه. كوني أول واحدة ترفع امتحان!
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams?.map((exam) => {
            const subject = Array.isArray(exam.subjects)
              ? exam.subjects[0]
              : exam.subjects;
            const { data: file } = supabase.storage
              .from("exams")
              .getPublicUrl(exam.file_path);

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
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <ExternalLink size={16} />
                  فتح الامتحان
                </a>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}