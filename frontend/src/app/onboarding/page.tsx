"use client";

import { ArrowRight, Briefcase, GraduationCap, Rocket, Target } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { getProfile, saveProfile } from "@/lib/session";

const goals = [
  { id: "基础入门", label: "掌握编程基础", icon: GraduationCap },
  { id: "工作提效", label: "用 Python 提升工作效率", icon: Briefcase },
  { id: "项目实战", label: "独立完成一个项目", icon: Rocket },
];
const levels = [
  { id: "beginner", label: "零基础", detail: "还没有系统写过代码" },
  { id: "basic", label: "了解一点", detail: "能看懂变量、判断与循环" },
  { id: "intermediate", label: "有实践经验", detail: "写过脚本，希望系统提升" },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const [goal, setGoal] = useState(goals[0].id);
  const [level, setLevel] = useState<(typeof levels)[number]["id"]>("beginner");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    const profile = getProfile();
    const next = { ...profile, goal, level };
    saveProfile(next);
    try {
      await api(`/users/${profile.id}/profile`, {
        method: "PUT",
        body: JSON.stringify({ language: "python", goal, level }),
      });
    } catch {
      // Offline demo mode keeps the full front-end flow available.
    }
    router.push("/assessment");
  }

  return (
    <main className="page-enter min-h-screen px-6 py-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <Logo compact />
        <div className="mt-14 grid gap-10 lg:grid-cols-[.85fr_1.15fr]">
          <section>
            <span className="text-sm font-black text-[var(--coral)]">第 1 步，共 2 步</span>
            <h1 className="mt-4 text-4xl font-black tracking-[-0.04em]">告诉我们你想去哪里</h1>
            <p className="mt-4 max-w-md leading-7 text-[var(--muted)]">
              Puzzle 会根据你的目标与起点调整题目难度。正式路线会在能力测试后生成。
            </p>
            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-[var(--violet-soft)] p-4 text-sm leading-6 text-[var(--violet)]">
              <Target size={23} weight="fill" className="shrink-0" />
              首期仅开放 Python，C/C++/Java 的知识体系已预留扩展位置。
            </div>
          </section>
          <section className="panel p-6 sm:p-8">
            <h2 className="font-black">你的学习目标</h2>
            <div className="mt-4 grid gap-3">
              {goals.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setGoal(id)}
                  className={`flex min-h-16 items-center gap-4 rounded-2xl border p-4 text-left font-bold transition ${goal === id ? "border-[var(--violet)] bg-[var(--violet-soft)] text-[var(--violet)]" : "border-[var(--line)] bg-white hover:border-[#c8bfe3]"}`}
                >
                  <Icon size={23} weight={goal === id ? "fill" : "regular"} />
                  {label}
                </button>
              ))}
            </div>
            <h2 className="mt-8 font-black">当前水平</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {levels.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLevel(item.id)}
                  className={`rounded-2xl border p-4 text-left transition ${level === item.id ? "border-[var(--violet)] bg-[var(--violet-soft)]" : "border-[var(--line)] bg-white hover:border-[#c8bfe3]"}`}
                >
                  <div className={`text-sm font-black ${level === item.id ? "text-[var(--violet)]" : ""}`}>{item.label}</div>
                  <div className="mt-2 text-xs leading-5 text-[var(--muted)]">{item.detail}</div>
                </button>
              ))}
            </div>
            <button className="primary-button mt-8 w-full" onClick={submit} disabled={loading}>
              {loading ? "正在保存…" : "开始能力测试"} <ArrowRight size={20} weight="bold" />
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
