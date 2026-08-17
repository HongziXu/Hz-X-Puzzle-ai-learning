"use client";

import { ArrowRight, Check, Code, LockKey, Sparkle } from "@phosphor-icons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { puzzleHeroDataUri } from "@/lib/hero-data";
import { saveProfile } from "@/lib/session";

const languages = [
  { id: "python", name: "Python", available: true },
  { id: "c", name: "C", available: false },
  { id: "cpp", name: "C++", available: false },
  { id: "java", name: "Java", available: false },
];

export default function LandingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("python");
  const [loading, setLoading] = useState(false);

  async function start() {
    setLoading(true);
    let id = 1;
    try {
      const user = await api<{ id: number }>("/users/register", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() || "Puzzle 学习者" }),
      });
      id = user.id;
    } catch {
      id = Date.now();
    }
    saveProfile({
      id,
      name: name.trim() || "Puzzle 学习者",
      language: "python",
      level: "beginner",
      goal: "掌握 Python 基础",
    });
    router.push("/onboarding");
  }

  return (
    <main className="page-enter min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 sm:px-10">
        <Logo />
        <span className="rounded-full bg-[var(--violet-soft)] px-4 py-2 text-xs font-bold text-[var(--violet)]">
          Python MVP
        </span>
      </header>
      <section className="mx-auto grid min-h-[calc(100vh-96px)] max-w-7xl items-center gap-12 px-6 pb-16 sm:px-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--coral)]">
            <Sparkle size={20} weight="fill" aria-hidden="true" />
            AI 为你规划每一步
          </div>
          <h1 className="mt-5 max-w-2xl text-5xl font-black leading-[1.08] tracking-[-0.055em] sm:text-6xl">
            像拼图一样，
            <br />
            <span className="text-[var(--violet)]">学会编程。</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[var(--muted)]">
            从能力评估开始，获得属于你的 Python 学习路线。边学、边写、边得到反馈，每一步都算数。
          </p>
          <div className="mt-8 max-w-lg">
            <label htmlFor="name" className="mb-2 block text-sm font-bold">怎么称呼你？</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="name"
                className="field flex-1"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="输入昵称"
                maxLength={80}
              />
              <button className="primary-button shrink-0" onClick={start} disabled={loading || selected !== "python"}>
                {loading ? "正在准备…" : "开始学习"} <ArrowRight size={20} weight="bold" />
              </button>
            </div>
          </div>
          <div className="mt-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8b8496]">选择学习语言</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {languages.map((language) => (
                <button
                  key={language.id}
                  onClick={() => language.available && setSelected(language.id)}
                  disabled={!language.available}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold transition ${selected === language.id ? "border-[var(--violet)] bg-[var(--violet-soft)] text-[var(--violet)]" : "border-[var(--line)] bg-white text-[#686270]"} ${!language.available ? "cursor-not-allowed opacity-45" : "hover:border-[#bdb3dc]"}`}
                >
                  {language.available ? <Check size={17} weight="bold" /> : <LockKey size={16} />}
                  {language.name}
                  {!language.available && <span className="text-[10px] font-medium">即将上线</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[560px]" aria-hidden="true">
          <Image src={puzzleHeroDataUri} alt="" fill priority unoptimized sizes="(max-width: 1024px) 90vw, 560px" className="object-contain drop-shadow-[0_34px_36px_rgba(64,40,140,.2)]" />
          <div className="absolute bottom-[8%] left-[8%] inline-flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 shadow-[var(--shadow)]">
            <div className="grid size-10 place-items-center rounded-xl bg-[var(--violet-soft)] text-[var(--violet)]"><Code size={21} weight="bold" /></div>
            <div>
              <div className="text-xs text-[var(--muted)]">今日目标</div>
              <div className="text-sm font-black">完成第一段 Python</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
