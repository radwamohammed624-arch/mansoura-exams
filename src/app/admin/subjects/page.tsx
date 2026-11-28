"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

type Subject = {
  id: number;
  name: string;
  level: number;
  semester: number | null;
  department: string | null;
};

const levelNames: Record<number, string> = {
  1: "المستوى الأول",
  2: "المستوى الثاني",
  3: "المستوى الثالث",
  4: "المستوى الرابع",
};

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900";

export default function AdminSubjectsPage() {
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState("1");
  const [newSemester, setNewSemester] = useState("");
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editSemester, setEditSemester] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadSubjects = useCallback(async () => {
    const { data, error } = await supabase
      .from("subjects")
      .select("id, name, level, semester, department")
      .order("name");

    if (error) {
      setError("مشكلة في تحميل المواد: " + error.message);
      return;
    }
    setSubjects((data ?? []) as Subject[]);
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
          await loadSubjects();
        }
      }
      setLoading(false);
    }
    init();
  }, [supabase, loadSubjects]);

  async function addSubject(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const name = newName.trim();
    if (!name) {
      setError("اكتبي اسم المادة.");
      return;
    }

    setAdding(true);
    const { error } = await supabase.from("subjects").insert({
      name,
      level: Number(newLevel),
      semester: newSemester ? Number(newSemester) : null,
    });
    setAdding(false);

    if (error) {
      setError("فشلت الإضافة: " + error.message);
      return;
    }
    setNewName("");
    await loadSubjects();
  }

  function startEdit(subject: Subject) {
    setEditingId(subject.id);
    setEditName(subject.name);
    setEditSemester(subject.semester ? String(subject.semester) : "");
  }

  async function saveEdit(id: number) {
    setError(null);
    const name = editName.trim();
    if (!name) {
      setError("اسم المادة مينفعش يبقى فاضي.");
      return;
    }

    setBusyId(id);
    const { data, error } = await supabase
      .from("subjects")
      .update({
        name,
        semester: editSemester ? Number(editSemester) : null,
      })
      .eq("id", id)
      .select("id");
    setBusyId(null);

    if (error) {
      setError("فشل التعديل: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      setError("التعديل ما اتنفذش. اتأكدي من صلاحيات الأدمن في Supabase.");
      return;
    }
    setEditingId(null);
    await loadSubjects();
  }

  async function deleteSubject(subject: Subject) {
    const ok = window.confirm(
      `متأكدة إنك عاوزة تمسحي "${subject.name}"؟\nأي امتحانات مرفوعة على المادة دي هتتمسح معاها.`
    );
    if (!ok) return;

    setError(null);
    setBusyId(subject.id);
    const { data, error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", subject.id)
      .select("id");
    setBusyId(null);

    if (error) {
      setError("فشل الحذف: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      setError("الحذف ما اتنفذش. اتأكدي من صلاحيات الأدمن في Supabase.");
      return;
    }
    await loadSubjects();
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
        <h1 className="mb-6 text-2xl font-extrabold">إدارة المواد</h1>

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
            <form
              onSubmit={addSubject}
              className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="mb-4 font-bold">إضافة مادة جديدة</h2>
              <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
                <input
                  type="text"
                  placeholder="اسم المادة"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className={inputClass}
                />
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className={inputClass}
                >
                  {[1, 2, 3, 4].map((l) => (
                    <option key={l} value={l}>
                      {levelNames[l]}
                    </option>
                  ))}
                </select>
                <select
                  value={newSemester}
                  onChange={(e) => setNewSemester(e.target.value)}
                  className={inputClass}
                >
                  <option value="">الترم (اختياري)</option>
                  <option value="1">الترم 1</option>
                  <option value="2">الترم 2</option>
                </select>
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Plus size={18} />
                  {adding ? "جاري الإضافة..." : "إضافة"}
                </button>
              </div>
            </form>

            {error && (
              <p className="mb-6 rounded-xl bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                {error}
              </p>
            )}

            <div className="space-y-8">
              {[1, 2, 3, 4].map((level) => {
                const items = subjects.filter((s) => s.level === level);
                return (
                  <section key={level}>
                    <h2 className="mb-3 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                      {levelNames[level]}
                      <span className="mr-2 text-sm font-normal text-slate-500">
                        ({items.length})
                      </span>
                    </h2>

                    {items.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        مفيش مواد في المستوى ده لسه.
                      </p>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {items.map((subject) => {
                          const editing = editingId === subject.id;
                          const busy = busyId === subject.id;

                          return (
                            <div
                              key={subject.id}
                              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                            >
                              {editing ? (
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) =>
                                      setEditName(e.target.value)
                                    }
                                    className={inputClass}
                                  />
                                  <select
                                    value={editSemester}
                                    onChange={(e) =>
                                      setEditSemester(e.target.value)
                                    }
                                    className={inputClass}
                                  >
                                    <option value="">بدون ترم</option>
                                    <option value="1">الترم 1</option>
                                    <option value="2">الترم 2</option>
                                  </select>
                                  <div className="flex gap-2">
                                    <button
                                      disabled={busy}
                                      onClick={() => saveEdit(subject.id)}
                                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                      <Check size={16} />
                                      حفظ
                                    </button>
                                    <button
                                      onClick={() => setEditingId(null)}
                                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 py-2 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                    >
                                      <X size={16} />
                                      إلغاء
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <h3 className="font-bold">
                                      {subject.name}
                                    </h3>
                                    {subject.semester && (
                                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                        الترم {subject.semester}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex shrink-0 gap-1">
                                    <button
                                      onClick={() => startEdit(subject)}
                                      aria-label="تعديل"
                                      className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                    >
                                      <Pencil size={18} />
                                    </button>
                                    <button
                                      disabled={busy}
                                      onClick={() => deleteSubject(subject)}
                                      aria-label="حذف"
                                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-900/30"
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}