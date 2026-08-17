"use client";

import {
  ArrowRight,
  Bug,
  Code,
  FileImage,
  Lightbulb,
  MapPin,
  SpinnerGap,
  UploadSimple,
  Wrench,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import { ChangeEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api, apiForm, withFallback } from "@/lib/api";

type DebugResult = {
  provider: string;
  cause: string;
  location: string;
  fix: string;
  optimization: string;
};

const demoResult: DebugResult = {
  provider: "rule",
  cause: "程序正在访问列表中不存在的位置，因而触发 IndexError。",
  location: "检查 traceback 指向的列表下标，以及循环的结束条件。",
  fix: "确保下标小于 len(items)，或直接遍历列表元素：for item in items。",
  optimization: "在访问前验证列表长度，并用有意义的变量名表达下标用途。",
};

export default function DebugPage() {
  const [errorText, setErrorText] = useState("IndexError: list index out of range");
  const [code, setCode] = useState("items = [1, 2, 3]\nprint(items[3])");
  const [provider, setProvider] = useState("mock");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DebugResult | null>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : "");
  }

  async function analyze() {
    setLoading(true);
    let response: DebugResult;
    if (image) {
      const form = new FormData();
      form.append("image", image);
      form.append("error_text", errorText);
      form.append("code", code);
      form.append("provider", provider);
      response = await withFallback(() => apiForm<DebugResult>("/debug/screenshot", form), demoResult);
    } else {
      response = await withFallback(
        () => api<DebugResult>("/debug", { method: "POST", body: JSON.stringify({ error_text: errorText, code, provider }) }),
        demoResult,
      );
    }
    setResult(response);
    setLoading(false);
  }

  const cards = result ? [
    { icon: Bug, label: "错误原因", text: result.cause, color: "text-[var(--coral)]" },
    { icon: MapPin, label: "错误位置", text: result.location, color: "text-[var(--violet)]" },
    { icon: Wrench, label: "修改方案", text: result.fix, color: "text-[var(--success)]" },
    { icon: Lightbulb, label: "优化建议", text: result.optimization, color: "text-[#c08300]" },
  ] : [];

  return (
    <AppShell>
      <div className="page-enter mx-auto max-w-6xl px-6 py-10 sm:px-10 lg:px-14">
        <div className="flex items-center gap-2 text-sm font-black text-[var(--coral)]"><Bug size={21} weight="fill" /> AI Debug</div>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.04em]">把报错变成下一次进步</h1>
        <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">粘贴报错与代码，或上传截图。系统会解释原因、定位问题，并给出可执行的修改建议。</p>

        <div className="mt-9 grid gap-7 lg:grid-cols-[1fr_.9fr]">
          <section className="panel p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-black">问题信息</h2>
              <select className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm font-bold" value={provider} onChange={(event) => setProvider(event.target.value)} aria-label="AI 提供商">
                <option value="mock">规则引擎</option>
                <option value="openai">OpenAI</option>
                <option value="deepseek">DeepSeek</option>
                <option value="qwen">Qwen</option>
              </select>
            </div>
            <label className="mt-6 block text-sm font-black" htmlFor="error">报错文本</label>
            <textarea id="error" className="field mt-2 min-h-32 resize-y font-mono text-sm leading-6" value={errorText} onChange={(event) => setErrorText(event.target.value)} placeholder="粘贴 traceback 或报错信息" />
            <label className="mt-5 block text-sm font-black" htmlFor="code">相关代码</label>
            <textarea id="code" className="field mt-2 min-h-56 resize-y font-mono text-sm leading-6" value={code} onChange={(event) => setCode(event.target.value)} spellCheck={false} placeholder="粘贴触发问题的代码" />
            <div className="mt-5">
              <span className="block text-sm font-black">代码截图（可选）</span>
              {preview ? (
                <div className="relative mt-2 overflow-hidden rounded-2xl border border-[var(--line)] bg-[#faf9fc] p-3">
                  <div className="relative h-44 w-full"><Image src={preview} alt="已选择的代码截图" fill unoptimized className="object-contain" /></div>
                  <button className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white shadow" onClick={() => { URL.revokeObjectURL(preview); setPreview(""); setImage(null); }} aria-label="移除截图"><X size={18} /></button>
                </div>
              ) : (
                <label className="mt-2 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#cfc7df] bg-[#fcfbff] text-center hover:border-[var(--violet)]">
                  <UploadSimple size={25} className="text-[var(--violet)]" />
                  <span className="mt-2 text-sm font-bold">上传 PNG 或 JPG</span>
                  <span className="mt-1 text-xs text-[var(--muted)]">最大 5 MB</span>
                  <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={chooseImage} />
                </label>
              )}
            </div>
            <button className="primary-button mt-6 w-full" onClick={analyze} disabled={loading || (!errorText.trim() && !image)}>
              {loading ? <><SpinnerGap className="animate-spin" /> 正在分析…</> : <><Bug weight="fill" /> 分析问题 <ArrowRight weight="bold" /></>}
            </button>
          </section>

          <section className="min-h-[560px] rounded-3xl bg-[var(--violet)] p-6 text-white sm:p-8" aria-live="polite">
            {!result ? (
              <div className="flex h-full min-h-[500px] flex-col items-center justify-center text-center">
                <FileImage size={54} weight="thin" className="text-white/65" />
                <h2 className="mt-6 text-2xl font-black">等待你的问题</h2>
                <p className="mt-3 max-w-xs text-sm leading-6 text-white/70">提交后，这里会按“原因—位置—方案—优化”给出清晰反馈。</p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-black">分析完成</h2><span className="rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold">{result.provider}</span></div>
                <div className="mt-7 space-y-4">
                  {cards.map(({ icon: Icon, label, text, color }, index) => (
                    <article key={label} className="rounded-2xl bg-white p-5 text-[var(--ink)]">
                      <div className={`flex items-center gap-3 ${color}`}><span className="grid size-8 place-items-center rounded-lg bg-current/10"><Icon size={19} weight="bold" /></span><span className="text-xs font-black uppercase tracking-[0.12em]">{index + 1}. {label}</span></div>
                      <p className="mt-3 text-sm leading-7 text-[#5d5767]">{text}</p>
                    </article>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-2 text-xs text-white/65"><Code size={17} /> AI 建议仅供参考，请运行代码验证修改。</div>
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
