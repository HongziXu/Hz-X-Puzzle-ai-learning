"use client";

import { ArrowRight, Check, Clock, LockKey, Path, Play } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api, withFallback } from "@/lib/api";
import { demoPlan } from "@/lib/demo";
import { getProfile } from "@/lib/session";

type Plan = typeof demoPlan;

function readCachedPlan(): Plan {
  if (typeof window === "undefined") return demoPlan;
  const cached = window.localStorage.getItem("puzzle-plan");
  if (!cached) return demoPlan;
  try {
    return JSON.parse(cached) as Plan;
  } catch {
    window.localStorage.removeItem("puzzle-plan");
    return demoPlan;
  }
}

export default function PlanPage() {
  const [plan, setPlan] = useState<Plan>(readCachedPlan);
  useEffect(() => {
    const profile = getProfile();
    const fallback = readCachedPlan();
    void withFallback(() => api<Plan>(`/users/${profile.id}/plan`), fallback).then(setPlan);
  }, []);
  const current = plan.modules.find((module) => module.id === plan.current_module) ?? plan.modules[3];

  return (
    <AppShell>
      <div className="page-enter mx-auto max-w-5xl px-6 py-10 sm:px-10 lg:px-14">
        <div className="flex items-center gap-2 text-[var(--coral)]"><Path size={22} weight="bold" /><span className="text-sm font-black">个性化学习计划</span></div>
        <h1 className="mt-4 text-4xl font-black tracking-[-0.04em]">{plan.title}</h1>
        <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">{plan.summary}</p>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <ol className="relative space-y-1">
            {plan.modules.map((module, index) => {
              const complete = module.status === "completed";
              const active = module.status === "current";
              return (
                <li key={module.id} className="relative grid grid-cols-[52px_1fr] gap-4 pb-7">
                  {index < plan.modules.length - 1 && <div className={`absolute left-[25px] top-12 h-[calc(100%-28px)] w-px ${complete ? "bg-[var(--success)]" : "bg-[#ddd8e8]"}`} />}
                  <div className={`z-10 grid size-[52px] place-items-center rounded-full border-2 ${complete ? "border-[var(--success)] bg-white text-[var(--success)]" : active ? "border-[var(--coral)] bg-[#fff4f1] text-[var(--coral)]" : "border-[#ddd8e8] bg-white text-[#938c9e]"}`}>
                    {complete ? <Check size={21} weight="bold" /> : active ? <Play size={19} weight="fill" /> : <LockKey size={18} />}
                  </div>
                  <div className={`rounded-2xl border p-5 ${active ? "border-[#ffc8bf] bg-[#fff9f7]" : "border-[var(--line)] bg-white"}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div><h2 className="font-black">{module.name}</h2><p className="mt-2 text-sm text-[var(--muted)]">掌握度 {module.mastery}%</p></div>
                      <span className="flex items-center gap-1 text-xs font-bold text-[var(--muted)]"><Clock size={15} /> {module.estimated_minutes} 分钟</span>
                    </div>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eeeaf3]"><div className={`h-full rounded-full ${active ? "bg-[var(--coral)]" : "bg-[var(--success)]"}`} style={{ width: `${module.mastery}%` }} /></div>
                  </div>
                </li>
              );
            })}
          </ol>
          <aside className="panel h-fit p-6 lg:sticky lg:top-8">
            <span className="text-xs font-black uppercase tracking-[0.16em] text-[var(--coral)]">当前推荐</span>
            <h2 className="mt-3 text-2xl font-black">{current.name}</h2>
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">从参数、返回值和作用域开始，建立可复用的代码组织能力。</p>
            <div className="mt-6 rounded-2xl bg-[var(--violet-soft)] p-4">
              <div className="text-xs font-bold text-[var(--muted)]">完成后预计掌握度</div>
              <div className="mt-1 text-2xl font-black text-[var(--violet)]">{Math.min(current.mastery + 20, 100)}%</div>
            </div>
            <Link href="/learn" className="primary-button mt-6 w-full no-underline">开始这一课 <ArrowRight size={19} weight="bold" /></Link>
          </aside>
        </section>
      </div>
    </AppShell>
  );
}
