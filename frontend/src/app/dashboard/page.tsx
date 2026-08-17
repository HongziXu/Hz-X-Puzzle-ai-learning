"use client";

import { ArrowRight, CheckCircle, Clock, Code, Lightbulb, PuzzlePiece } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MasteryAside } from "@/components/MasteryAside";
import { api, withFallback } from "@/lib/api";
import { demoDashboard } from "@/lib/demo";
import { puzzleHeroDataUri } from "@/lib/hero-data";
import { getProfile } from "@/lib/session";

type Dashboard = typeof demoDashboard;

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard>(demoDashboard);
  useEffect(() => {
    const profile = getProfile();
    void withFallback(() => api<Dashboard>(`/users/${profile.id}/dashboard`), {
      ...demoDashboard,
      user: { ...demoDashboard.user, name: profile.name, goal: profile.goal },
    }).then(setData);
  }, []);
  const firstName = data.user.name === "Puzzle 学习者" ? "" : `，${data.user.name}`;
  return (
    <AppShell aside={<MasteryAside overall={data.overall} mastery={data.mastery} />}>
      <div className="page-enter mx-auto max-w-[1040px] px-6 py-10 sm:px-10 lg:px-14 lg:py-[136px]">
        <p className="text-sm font-medium text-[var(--muted)]">欢迎回来{firstName}！</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.035em] sm:text-4xl lg:text-[44px] lg:leading-[1.13]">
          继续你的 <span className="text-[var(--violet)]">Python</span> 学习之旅
        </h1>

        <section className="mt-24 grid items-center gap-8 lg:grid-cols-[490px_minmax(0,1fr)] lg:gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--coral)]">
              <PuzzlePiece size={24} weight="fill" aria-hidden="true" />
              <h2 className="text-base font-black">今日学习任务</h2>
            </div>
            <h3 className="mt-7 text-3xl font-black tracking-[-0.03em] lg:text-[38px] lg:leading-[1.2]">
              {data.today.title}
            </h3>
            <p className="mt-6 max-w-[360px] text-[15px] leading-7 text-[var(--muted)]">{data.today.description}</p>
            <div className="mt-8 flex items-center gap-2 text-sm text-[#5f596a]">
              <Clock size={21} className="text-[var(--violet)]" aria-hidden="true" />
              预计 <strong className="text-[var(--violet)]">{data.today.minutes}</strong> 分钟
            </div>
            <Link href="/learn" className="primary-button mt-12 min-w-56 no-underline">
              继续学习 <ArrowRight size={20} weight="bold" aria-hidden="true" />
            </Link>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[380px]" aria-hidden="true">
            <Image
              src={puzzleHeroDataUri}
              unoptimized
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 360px, 380px"
              className="relative object-contain drop-shadow-[0_24px_26px_rgba(67,43,148,.16)]"
            />
          </div>
        </section>

        <section className="mt-16 border-t border-[var(--line)] pt-9">
          <div className="flex items-center gap-3">
            <Lightbulb size={22} weight="fill" className="text-[var(--violet)]" aria-hidden="true" />
            <h2 className="text-lg font-black">学习任务流程</h2>
          </div>
          <ol className="mt-7 grid gap-6 md:grid-cols-3">
            {[
              { icon: Lightbulb, title: "理解概念", text: "通过简明讲解和示例，掌握函数的核心概念。" },
              { icon: Code, title: "完成练习", text: "动手编写代码，解决实际问题并巩固所学。" },
              { icon: CheckCircle, title: "AI 反馈", text: "获得针对性建议，持续更新你的掌握度。" },
            ].map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="relative flex gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--violet-soft)] font-black text-[var(--violet)]">
                  {index + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Icon size={18} className="text-[var(--violet)]" aria-hidden="true" />
                    <h3 className="font-black">{title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}
