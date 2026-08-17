"use client";

import {
  BookOpenText,
  Bug,
  Code,
  House,
  List,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";

const navigation = [
  { href: "/dashboard", label: "首页", icon: House },
  { href: "/plan", label: "学习计划", icon: BookOpenText },
  { href: "/learn", label: "代码练习", icon: Code },
  { href: "/debug", label: "AI Debug", icon: Bug },
];

export function AppShell({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[222px_minmax(0,1fr)] xl:grid-cols-[222px_minmax(0,1fr)_286px]">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[rgba(255,254,250,.94)] px-5 backdrop-blur lg:hidden">
        <Logo compact />
        <button
          className="grid size-10 place-items-center rounded-xl border border-[var(--line)] bg-white"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "关闭导航" : "打开导航"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <List size={22} />}
        </button>
      </header>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[222px] flex-col border-r border-[var(--line)] bg-white px-4 py-7 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="px-3 pb-10"><Logo /></div>
        <nav className="space-y-3" aria-label="主导航">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex h-14 items-center gap-4 rounded-2xl px-4 text-[15px] font-semibold no-underline transition ${active ? "bg-[var(--violet-soft)] text-[var(--violet)]" : "text-[#514d59] hover:bg-[#faf8ff]"}`}
              >
                <Icon size={23} weight={active ? "fill" : "regular"} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {open && <button className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setOpen(false)} aria-label="关闭导航遮罩" />}
      <main className="min-w-0">{children}</main>
      {aside && (
        <aside className="hidden border-l border-[var(--line)] bg-white xl:block">
          <div className="sticky top-0 h-screen">{aside}</div>
        </aside>
      )}
    </div>
  );
}
