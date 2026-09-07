'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Play,
  ReceiptText,
  Eye,
  Activity,
  Puzzle,
  Quote,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const TRUSTED = ['Meridian', 'Fieldstone', 'Northline', 'Trellox', 'Cascade'];

export const LandingPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');

  const goDocuments = () => {
    router.push('/documents');
  };

  const onAccess = (e: React.FormEvent) => {
    e.preventDefault();
    goDocuments();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-[#0D7A53] selection:text-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D7A53] text-white shadow-xs">
              <ReceiptText className="h-4 w-4 stroke-[2.2]" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-slate-900">Extractly</span>
          </Link>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-slate-600 md:flex">
            <a href="#product" className="hover:text-slate-900 transition-colors">
              Product
            </a>
            <a href="#capabilities" className="hover:text-slate-900 transition-colors">
              Solutions
            </a>
            <a href="#stats" className="hover:text-slate-900 transition-colors">
              Pricing
            </a>
            <Link href="/api" className="hover:text-slate-900 transition-colors">
              Docs
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={goDocuments}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Start free
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#0D7A53]/12 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center rounded-full border border-[#0D7A53]/20 bg-[#E8F5EF] px-3 py-1 text-[12px] font-semibold text-[#0A6544]">
            Now in general availability · v2.0
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl md:text-[3.4rem] md:leading-[1.08]">
            The AI brain for every invoice.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-500 sm:text-base">
            Extractly reads PDFs and receipts, validates totals, and routes exceptions —
            so your team reviews only what matters.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={goDocuments}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer shadow-sm"
            >
              Get started free
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#product"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100">
                <Play className="h-2.5 w-2.5 fill-slate-700 text-slate-700" />
              </span>
              Watch demo
            </a>
          </div>
        </div>

        {/* Product mock */}
        <div id="product" className="relative mx-auto mt-14 max-w-4xl scroll-mt-24">
          <div className="absolute -left-2 top-10 z-10 hidden rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-lg sm:block animate-float">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Docs processed
            </p>
            <p className="text-sm font-bold text-[#0D7A53]">3.4M</p>
          </div>
          <div className="absolute -right-2 top-24 z-10 hidden rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-lg md:block animate-float-delayed">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Time to insight
            </p>
            <p className="text-sm font-bold text-slate-900">4.2s</p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_80px_-24px_rgba(13,122,83,0.35)] ring-1 ring-slate-900/5">
            <div className="flex items-center gap-2 border-b border-slate-100 bg-[#F8FAF8] px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              <span className="ml-2 text-[11px] font-medium text-slate-400">
                Extractly · Workspace
              </span>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-[1.2fr_0.9fr] sm:p-5">
              <div className="rounded-xl border border-slate-100 bg-[#F8FAF8] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Invoices processed
                    </p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">18,204</p>
                    <p className="mt-1 text-xs font-semibold text-[#0D7A53]">+18% this month</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#0D7A53]">
                    <FileText className="h-4 w-4" />
                  </div>
                </div>
                <svg viewBox="0 0 240 72" className="mt-4 h-16 w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="exFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0D7A53" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#0D7A53" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 50 C30 48, 45 28, 70 32 C95 36, 110 18, 140 22 C170 26, 190 12, 220 16 L240 18 L240 72 L0 72 Z"
                    fill="url(#exFill)"
                  />
                  <path
                    d="M0 50 C30 48, 45 28, 70 32 C95 36, 110 18, 140 22 C170 26, 190 12, 220 16 L240 18"
                    fill="none"
                    stroke="#0D7A53"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Extraction accuracy
                  </p>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="text-3xl font-bold text-slate-900">94%</span>
                    <span className="mb-1 text-xs font-semibold text-[#0D7A53]">auto-ready</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[94%] rounded-full bg-[#0D7A53]" />
                  </div>
                </div>
                <div className="flex-1 rounded-xl border border-slate-100 bg-[#F8FAF8] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Active flows
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {[
                      { name: 'Invoice processing', icon: Zap },
                      { name: 'Receipt capture', icon: CheckCircle2 },
                      { name: 'Vendor validation', icon: ShieldCheck },
                    ].map((item) => (
                      <li key={item.name} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#0D7A53]">
                          <item.icon className="h-3.5 w-3.5" />
                        </span>
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trusted by */}
        <div className="mx-auto mt-16 max-w-4xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Trusted by finance teams at
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {TRUSTED.map((name) => (
              <span key={name} className="text-sm font-semibold tracking-tight text-slate-300 sm:text-base">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Core capabilities
            </h2>
            <p className="mt-3 text-[15px] text-slate-500">
              Everything you need to turn messy invoices into trusted structured data.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {/* Large card */}
            <div className="rounded-3xl border border-slate-200/80 bg-[#F8FAF8] p-6 sm:p-8 lg:row-span-2">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-white border border-slate-200 text-[#0D7A53]">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Automates entire workflows</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Ingest PDFs and images, extract line items with citations, validate arithmetic,
                and push clean results to review — without spreadsheet chaos.
              </p>
              <div className="relative mx-auto mt-10 flex h-48 w-48 items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#0D7A53]/15" />
                <div className="absolute inset-6 rounded-full border border-[#0D7A53]/25" />
                <div className="absolute inset-12 rounded-full border border-[#0D7A53]/40" />
                <div className="relative z-10 h-4 w-4 rounded-full bg-[#0D7A53] shadow-[0_0_24px_rgba(13,122,83,0.55)]" />
                <div className="absolute right-8 top-10 h-2.5 w-2.5 rounded-full bg-[#0D7A53]/70" />
                <div className="absolute bottom-12 left-10 h-2 w-2 rounded-full bg-[#0A6544]" />
              </div>
            </div>

            {/* Monitoring */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0F4F1] text-[#0D7A53]">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Real-time monitoring</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Track extraction confidence, review queues, and vendor accuracy live.
              </p>
              <div className="mt-6 space-y-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Uptime</span>
                    <span className="text-slate-900">99.9%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[99%] rounded-full bg-[#0D7A53]" />
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Action accuracy</span>
                    <span className="text-slate-900">98.2%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[98%] rounded-full bg-[#0A6544]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Integrations */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0F4F1] text-[#0D7A53]">
                <Puzzle className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">200+ integrations</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Connect ERP, email, and accounting tools through the Extractly API.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Slack', 'Salesforce', 'Notion', 'Linear', 'QuickBooks'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-slate-200 bg-[#F8FAF8] px-3 py-1 text-xs font-semibold text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div
            id="stats"
            className="mt-8 scroll-mt-24 grid grid-cols-2 gap-6 rounded-[1.75rem] bg-[#12352A] px-6 py-8 text-center sm:grid-cols-4 sm:px-10"
          >
            {[
              { value: '12K', label: 'Teams' },
              { value: '3.4M', label: 'Invoices' },
              { value: '99.4%', label: 'Accuracy' },
              { value: '40h', label: 'Saved / week' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-extrabold tracking-tight text-[#7DCEA0] sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-emerald-200/70">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Built for teams that move fast
          </h2>
          <p className="mt-3 text-[15px] text-slate-500">
            AP teams use Extractly to cut review time without sacrificing auditability.
          </p>
          <Quote className="mx-auto mt-10 h-8 w-8 text-[#0D7A53]" />
          <blockquote className="mt-4 text-xl font-medium leading-relaxed text-slate-800 sm:text-2xl">
            Extractly moved our AP team from data entry to{' '}
            <mark className="rounded-md bg-[#E8F5EF] px-1.5 text-[#0A6544] ring-0">
              higher-leverage work
            </mark>
            — every exception is explained with a citation.
          </blockquote>
          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0D7A53] text-sm font-bold text-white">
              SC
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">Sarah Chen</p>
              <p className="text-xs text-slate-500">VP Finance Operations · Northline</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-[#0F2E24] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D7A53]/35 blur-3xl"
          />
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Stop managing invoices.{' '}
              <span className="text-[#7DCEA0]">Start doing better work.</span>
            </h2>
            <form
              onSubmit={onAccess}
              className="mx-auto mt-8 flex max-w-md flex-col gap-2 rounded-full border border-white/10 bg-white/95 p-1.5 shadow-lg sm:flex-row sm:items-center"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work email"
                className="min-w-0 flex-1 rounded-full bg-transparent px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                aria-label="Work email"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D7A53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A6544] transition-colors cursor-pointer"
              >
                Get access
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
            <p className="mt-4 text-xs font-medium text-emerald-100/60">
              14-day free trial on all paid plans · No credit card required
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-xs text-slate-400 sm:flex-row">
          <div className="flex items-center gap-2 text-slate-600">
            <ReceiptText className="h-3.5 w-3.5 text-[#0D7A53]" />
            <span className="font-semibold">Extractly</span>
          </div>
          <p>© {new Date().getFullYear()} Extractly. Invoice intelligence for modern AP.</p>
        </div>
      </footer>
    </div>
  );
};
