"use client";

import { ArrowRight, Brain, CheckCircle, Code, SpinnerGap } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { api, withFallback } from "@/lib/api";
import { demoPlan, demoQuestions } from "@/lib/demo";
import { getProfile } from "@/lib/session";

type Question = (typeof demoQuestions)[number];
type Result = {
  score: number;
  mastered: string[];
  gaps: string[];
  recommended: string;
  plan: typeof demoPlan;
};

export default function AssessmentPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>(demoQuestions);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    void withFallback(
      () => api<{ questions: Question[] }>("/assessment/questions"),
      { questions: demoQuestions },
    ).then((response) => setQuestions(response.questions));
  }, []);

  const question = questions[index];
  const progress = useMemo(() => Math.round(((index + (result ? 1 : 0)) / questions.length) * 100), [index, questions.length, result]);

  async function next() {
    if (index < questions.length - 1) {
      setIndex((value) => value + 1);
      return;
    }
    setLoading(true);
    const profile = getProfile();
    const fallback: Result = {
      score: 67,
      mastered: ["变量", "列表"],
      gaps: ["函数", "模块", "文件处理"],
      recommended: "函数：参数与返回值",
      plan: demoPlan,
    };
    const response = await withFallback(
      () => api<Result>(`/users/${profile.id}/assessment`, {
        method: "POST",
        body: JSON.stringify({ answers: Object.entries(answers).map(([question_id, answer]) => ({ question_id, answer })) }),
      }),
      fallback,
    );
    window.localStorage.setItem("puzzle-plan", JSON.stringify(response.plan));
    setResult(response);
    setLoading(false);
  }

  if (result) {
    return (
      <main className="page-enter min-h-screen px-6 py-8 sm:px-10">
        <div className="mx-auto max-w-4xl">
          <Logo compact />
          <section className="panel mt-14 overflow-hidden p-7 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
              <div className="flex flex-col items-center justify-center rounded-3xl bg-[var(--violet-soft)] p-8 text-center">
                <Brain size={46} weight="fill" className="text-[var(--violet)]" />
                <span className="mt-5 text-sm font-bold text-[var(--muted)]">能力测试得分</span>
                <strong className="mt-2 text-6xl font-black text-[var(--violet)]">{result.score}</strong>
                <span className="mt-2 text-sm text-[var(--muted)]">已生成个性化路线</span>
              </div>
              <div>
                <span className="text-sm font-black text-[var(--coral)]">评估完成</span>
                <h1 className="mt-3 text-3xl font-black tracking-[-0.035em]">你的 Python 起点已经找到了</h1>
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-black"><CheckCircle size={19} weight="fill" className="text-[var(--success)]" /> 已掌握</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{result.mastered.join("、") || "正在建立基础"}</p>
                  </div>
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-black"><Code size={19} weight="bold" className="text-[var(--coral)]" /> 待加强</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{result.gaps.join("、")}</p>
                  </div>
                </div>
                <div className="mt-7 border-t border-[var(--line)] pt-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">推荐从这里开始</p>
                  <p className="mt-2 text-lg font-black">{result.recommended}</p>
                </div>
                <button className="primary-button mt-7 w-full sm:w-auto" onClick={() => router.push("/plan")}>
                  查看学习路线 <ArrowRight size={20} weight="bold" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="page-enter min-h-screen px-6 py-8 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between"><Logo compact /><span className="text-sm font-bold text-[var(--muted)]">{index + 1} / {questions.length}</span></div>
        <div className="mt-8 h-2 overflow-hidden rounded-full bg-[#ece8f6]"><div className="h-full rounded-full bg-[var(--violet)] transition-all" style={{ width: `${progress}%` }} /></div>
        <section className="panel mt-8 p-6 sm:p-10">
          <span className="text-sm font-black text-[var(--coral)]">AI 能力评估</span>
          <h1 className="mt-4 text-2xl font-black leading-10">{question.prompt}</h1>
          {question.type === "choice" ? (
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {question.options?.map((option) => (
                <button
                  key={option}
                  onClick={() => setAnswers((value) => ({ ...value, [question.id]: option }))}
                  className={`min-h-16 rounded-2xl border px-5 text-left font-bold transition ${answers[question.id] === option ? "border-[var(--violet)] bg-[var(--violet-soft)] text-[var(--violet)]" : "border-[var(--line)] bg-white hover:border-[#c8bfe3]"}`}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <textarea
              className="field mt-7 min-h-48 resize-y font-mono text-sm leading-7"
              value={answers[question.id] ?? question.starter_code ?? ""}
              onChange={(event) => setAnswers((value) => ({ ...value, [question.id]: event.target.value }))}
              spellCheck={false}
              aria-label="代码答案"
            />
          )}
          <button className="primary-button mt-8 ml-auto flex" onClick={next} disabled={!answers[question.id] || loading}>
            {loading ? <><SpinnerGap size={20} className="animate-spin" /> 正在分析</> : <>{index === questions.length - 1 ? "提交评估" : "下一题"} <ArrowRight size={20} weight="bold" /></>}
          </button>
        </section>
      </div>
    </main>
  );
}

