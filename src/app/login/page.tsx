"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setIsError(true);
        setMessage(error.message);
      } else if (data.session) {
        router.push("/");
        router.refresh();
      } else {
        setIsError(false);
        setMessage("تم إنشاء الحساب. افتحي الإيميل واضغطي على رابط التأكيد.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setIsError(true);
        setMessage("الإيميل أو كلمة المرور غير صحيحة.");
      } else {
        router.push("/");
        router.refresh();
      }
    }
    setLoading(false);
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

      <main className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="mb-6 text-center text-2xl font-extrabold">
            {mode === "login" ? "تسجيل الدخول" : "إنشاء حساب جديد"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold">
                الإيميل
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                كلمة المرور
              </label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700"
              />
              {mode === "signup" && (
                <p className="mt-1 text-xs text-slate-500">
                  6 حروف أو أرقام على الأقل
                </p>
              )}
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
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading
                ? "جاري التحميل..."
                : mode === "login"
                  ? "دخول"
                  : "إنشاء الحساب"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            {mode === "login" ? "معندكيش حساب؟" : "عندك حساب؟"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage(null);
              }}
              className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              {mode === "login" ? "أنشئي حساب" : "سجّلي دخول"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}