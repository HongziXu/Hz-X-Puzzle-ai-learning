"use client";

import { BracketsCurly, Function, ListBullets, PuzzlePiece, X } from "@phosphor-icons/react";

const icons = { variables: X, lists: ListBullets, functions: Function };

export type Mastery = { id: string; name: string; score: number };

export function MasteryAside({ overall, mastery }: { overall: number; mastery: Mastery[] }) {
  return (
    <div className="flex h-full flex-col px-7 py-10">
      <h2 className="text-lg font-black">学习进度</h2>
      <div className="mt-12">
        <p className="text-sm font-bold text-[#312d39]">Python 基础</p>
        <div className="mt-2 text-5xl font-black tracking-tight text-[var(--violet)]">{overall}%</div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#ece8f6]">
          <div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${overall}%` }} />
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">总体掌握进度</p>
      </div>
      <div className="mt-10 border-t border-[var(--line)] pt-8">
        <div className="space-y-7">
          {mastery.slice(0, 3).map((item) => {
            const Icon = icons[item.id as keyof typeof icons] ?? BracketsCurly;
            return (
              <div key={item.id} className="grid grid-cols-[44px_1fr_auto] items-center gap-x-3 gap-y-2">
                <div className="row-span-2 grid size-11 place-items-center rounded-xl bg-[var(--violet-soft)] text-[var(--violet)]">
                  <Icon size={21} weight="bold" aria-hidden="true" />
                </div>
                <span className="text-sm font-bold">{item.name}</span>
                <span className="text-sm font-black text-[var(--violet)]">{item.score}%</span>
                <div className="col-span-2 col-start-2 h-1.5 overflow-hidden rounded-full bg-[#ece8f6]">
                  <div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${item.score}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-auto flex items-start gap-3 text-sm leading-6 text-[var(--muted)]">
        <PuzzlePiece className="mt-0.5 shrink-0 text-[var(--coral)]" size={22} weight="fill" aria-hidden="true" />
        <span>坚持学习，你会越来越强！</span>
      </div>
    </div>
  );
}

