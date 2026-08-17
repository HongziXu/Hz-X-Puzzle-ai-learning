"use client";

import Editor from "@monaco-editor/react";
import {
  ArrowRight,
  CheckCircle,
  Code,
  Lightbulb,
  Play,
  SpinnerGap,
  TerminalWindow,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api, withFallback } from "@/lib/api";
import { getProfile } from "@/lib/session";

const starter = `def add(a, b):
    # 返回 a 与 b 的和
    return None

print(add(2, 3))`;

type RunResult = {
  stdout: string;
  stderr: string;
  exit_code: number;
  timed_out: boolean;
  runner: string;
};

type LessonResult = {
  passed: boolean;
  feedback: string;
  mastery_delta: number;
  mastery?: number;
  execution: RunResult;
};

export default function LearnPage() {
  const [code, setCode] = useState(starter);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [output, setOutput] = useState<RunResult | null>(null);
  const [feedback, setFeedback] = useState<LessonResult | null>(null);

  async function run() {
    setRunning(true);
    setFeedback(null);
    const fallback: RunResult = code.includes("return a + b")
      ? { stdout: "5\n", stderr: "", exit_code: 0, timed_out: false, runner: "browser-demo" }
      : { stdout: "None\n", stderr: "", exit_code: 0, timed_out: false, runner: "browser-demo" };
    const result = await withFallback(
      () => api<RunResult>("/code/run", { method: "POST", body: JSON.stringify({ code, stdin: "" }) }),
      fallback,
    );
    setOutput(result);
    setRunning(false);
  }

  async function submit() {
    setSubmitting(true);
    const profile = getProfile();
    const passed = /return\s+a\s*\+\s*b/.test(code);
    const fallback: LessonResult = {
      passed,
      feedback: passed
        ? "做得很好！你已经正确使用参数并返回了计算结果。"
        : "再想一步：函数需要用 return 把 a 与 b 的和交给调用者。",
      mastery_delta: passed ? 20 : 0,
      mastery: passed ? 50 : 30,
      execution: passed
        ? { stdout: "5\n", stderr: "", exit_code: 0, timed_out: false, runner: "browser-demo" }
        : { stdout: "None\n", stderr: "", exit_code: 0, timed_out: false, runner: "browser-demo" },
    };
    const result = await withFallback(
      () => api<LessonResult>(`/users/${profile.id}/lessons/functions-return/submit`, {
        method: "POST",
        body: JSON.stringify({ code, expected_output: "5" }),
      }),
      fallback,
    );
    setOutput(result.execution);
    setFeedback(result);
    setSubmitting(false);
  }

  return (
    <AppShell>
      <div className="page-enter mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-7 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm font-black text-[var(--coral)]"><Code size={20} weight="bold" /> 互动学习</div>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.035em]">函数：参数与返回值</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">预计 25 分钟 · Python 基础</p>
          </div>
          <span className="w-fit rounded-full bg-[var(--violet-soft)] px-4 py-2 text-xs font-black text-[var(--violet)]">第 4 / 6 课</span>
        </div>

        <div className="mt-8 grid gap-7 xl:grid-cols-[390px_minmax(0,1fr)]">
          <article className="space-y-6">
            <section className="panel p-6">
              <h2 className="text-xl font-black">让函数交出结果</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                参数让函数接收外部数据；<code className="rounded bg-[var(--violet-soft)] px-1.5 py-1 font-bold text-[var(--violet)]">return</code> 会把处理后的结果返回给调用位置。
              </p>
              <div className="mt-5 rounded-2xl border border-[#e1dafa] bg-[#faf8ff] p-4 font-mono text-sm leading-7 text-[#3c286e]">
                def double(number):<br />&nbsp;&nbsp;&nbsp;&nbsp;return number * 2
              </div>
            </section>
            <section className="panel p-6">
              <div className="flex items-center gap-2"><Lightbulb size={21} weight="fill" className="text-[var(--coral)]" /><h2 className="font-black">你的任务</h2></div>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">修改 <strong>add</strong> 函数，让它返回参数 a 与 b 的和。运行后应输出：</p>
              <div className="mt-4 rounded-xl bg-[#201d27] px-4 py-3 font-mono text-sm text-white">5</div>
              <ul className="mt-5 space-y-3 text-sm text-[#514c5a]">
                <li className="flex gap-2"><CheckCircle size={19} className="shrink-0 text-[var(--success)]" />保留函数名和参数</li>
                <li className="flex gap-2"><CheckCircle size={19} className="shrink-0 text-[var(--success)]" />使用 return 返回结果</li>
              </ul>
            </section>
          </article>

          <section className="min-w-0 overflow-hidden rounded-3xl border border-[#35313b] bg-[#1e1b24] shadow-[var(--shadow)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white">
              <div className="flex items-center gap-2 text-sm font-bold"><TerminalWindow size={19} /> main.py</div>
              <div className="flex gap-2">
                <button className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-bold hover:bg-white/5" onClick={run} disabled={running || submitting}>
                  {running ? <SpinnerGap className="animate-spin" /> : <Play weight="fill" />} 运行
                </button>
                <button className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-white hover:bg-[#eb6253]" onClick={submit} disabled={running || submitting}>
                  {submitting ? <SpinnerGap className="animate-spin" /> : <CheckCircle weight="bold" />} 提交答案
                </button>
              </div>
            </div>
            <Editor
              height="430px"
              language="python"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value ?? "")}
              loading={<div className="grid h-[430px] place-items-center text-sm text-white/60">正在加载编辑器…</div>}
              options={{
                minimap: { enabled: false },
                fontSize: 15,
                lineHeight: 25,
                padding: { top: 18 },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
              }}
            />
            <div className="border-t border-white/10 bg-[#17151c]">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3 text-xs font-black uppercase tracking-[0.14em] text-white/55">控制台</div>
              <pre className={`min-h-24 whitespace-pre-wrap px-5 py-4 font-mono text-sm leading-6 ${output?.stderr ? "text-[#ff9c91]" : "text-[#b9f6d7]"}`}>
                {output ? output.stderr || output.stdout || "程序执行完成，无输出。" : "点击“运行”查看输出…"}
              </pre>
            </div>
          </section>
        </div>

        {feedback && (
          <section className={`mt-7 flex flex-col gap-5 rounded-3xl border p-6 sm:flex-row sm:items-center sm:justify-between ${feedback.passed ? "border-[#bce8d2] bg-[#f4fcf8]" : "border-[#ffd1c9] bg-[#fff8f6]"}`} role="status">
            <div>
              <div className={`flex items-center gap-2 font-black ${feedback.passed ? "text-[var(--success)]" : "text-[var(--coral)]"}`}>
                {feedback.passed ? <CheckCircle size={23} weight="fill" /> : <Lightbulb size={23} weight="fill" />}
                {feedback.passed ? "挑战完成" : "再试一次"}
              </div>
              <p className="mt-2 text-sm leading-6 text-[#514c5a]">{feedback.feedback}</p>
              {feedback.mastery !== undefined && <p className="mt-2 text-xs font-bold text-[var(--muted)]">函数掌握度：{feedback.mastery}%</p>}
            </div>
            {feedback.passed && <Link href="/dashboard" className="primary-button shrink-0 no-underline">返回学习主页 <ArrowRight weight="bold" /></Link>}
          </section>
        )}
      </div>
    </AppShell>
  );
}
