"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AdminLink() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function check() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      const { data: row } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      setIsAdmin(!!row);
    }

    check();
  }, []);

  if (!isAdmin) return null;

  return (
    <Link
      href="/admin"
      className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30"
    >
      <Settings size={16} />
      الإدارة
    </Link>
  );
}