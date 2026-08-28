"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeDollarSign,
  BookOpenText,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileText,
  FileSearch,
  Gauge,
  Landmark,
  Library,
  NotebookTabs,
  Plane,
  ScrollText,
  Target
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Gauge },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/funds", label: "Funds (India)", icon: Landmark },
  { href: "/evidence", label: "Evidence", icon: FileSearch },
  { href: "/thesis", label: "Thesis", icon: Target },
  { href: "/documents", label: "Documents", icon: Library },
  { href: "/prompts", label: "Prompts", icon: BookOpenText },
  { href: "/workflows", label: "Workflows", icon: ClipboardList },
  { href: "/workflows/valuation", label: "Valuation", icon: BadgeDollarSign },
  { href: "/memos", label: "Memos", icon: NotebookTabs },
  { href: "/decision-log", label: "Decision Log", icon: ScrollText },
  { href: "/portfolio", label: "Portfolio", icon: BriefcaseBusiness },
  { href: "/h145", label: "H145", icon: Plane }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isH145 = pathname === "/h145";

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white xl:block">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            <div>
              <p className="text-sm font-semibold text-ink">Equity Research OS</p>
              <p className="text-xs text-slate-500">Local workspace</p>
            </div>
          </div>
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                className={`focus-ring flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-100 hover:text-ink ${
                  active ? "bg-slate-100 text-ink" : "text-slate-700"
                }`}
                href={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="xl:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur xl:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            <span className="font-semibold">Equity Research OS</span>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                className="whitespace-nowrap rounded-md border border-line px-3 py-1.5 text-xs font-medium text-slate-700"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main
          className={
            isH145
              ? "relative h-[calc(100dvh-6.75rem)] overflow-hidden p-0 xl:h-screen"
              : "mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
