"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthNav() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    async function refresh() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!active) return;

      setEmail(user?.email ?? null);

      if (user) {
        const { data: row } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (active) setIsAdmin(!!row);
      } else {
        setIsAdmin(false);
      }
      if (active) setLoading(false);
    }

    refresh();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => refresh(), 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) return <div className="h-9 w-24" />;

  if (!email) {
    return (
      <Link
        href="/login"
        className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
      >
        تسجيل الدخول
      </Link>
    );
  }

  return (
    <>
      {isAdmin && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30"
        >
          <Settings size={16} />
          الإدارة
        </Link>
      )}
      <span
        dir="ltr"
        className="hidden max-w-[10rem] truncate text-xs text-slate-500 md:inline"
      >
        {email}
      </span>
      <button
        onClick={logout}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
      >
        <LogOut size={16} />
        خروج
      </button>
    </>
  );
}