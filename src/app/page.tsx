import Link from "next/link";
import { BookOpenCheck, Search, ShieldCheck, Upload } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    icon: BookOpenCheck,
    title: "امتحانات منظمة",
    text: "كل امتحان مصنف حسب الفرقة والقسم والمادة والسنة.",
  },
  {
    icon: Upload,
    title: "شارك امتحانك",
    text: "معاك امتحان قديم؟ ارفعه وساعد زمايلك.",
  },
  {
    icon: ShieldCheck,
    title: "محتوى متراجع",
    text: "كل امتحان بيتراجع قبل ما يتنشر عشان الجودة.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
            🌱 بنك الامتحانات
          
          </span>
            <Link
              href="/exams"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              الامتحانات
            </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/subjects"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              المواد
            </Link>
            <Link
              href="/upload"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ارفع امتحان
            </Link>
            <Link
              href="/login"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              تسجيل الدخول
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="py-16 text-center">
          <p className="mb-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            كلية الزراعة - جامعة المنصورة
          </p>
          <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
            امتحانات السنين اللي فاتت
            <br />
            في مكان واحد
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-600 dark:text-slate-400">
            دوّر على امتحان المادة اللي عاوزها، وشارك امتحانات عندك مع زمايلك.
          </p>

          <div className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Search className="mr-2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="ابحث عن مادة... مثال: ميكانيكا الجرارات"
              className="w-full bg-transparent px-2 py-2 outline-none placeholder:text-slate-400"
            />
            <button className="rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700">
              بحث
            </button>
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                <Icon size={22} />
              </div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {text}
              </p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}