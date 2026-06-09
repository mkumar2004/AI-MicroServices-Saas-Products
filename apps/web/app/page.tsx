"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import ThemeToggle from "../components/theme-toggle";

/* ── Intersection-observer hook ── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ── Animated counter ── */
function Counter({ target, suffix = "" }: { target: number | string; suffix?: string }) {
  const { ref, inView } = useInView(0.3);
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView || typeof target !== "number") return;
    let start = 0;
    const step = Math.ceil(target / 60);
    const t = setInterval(() => { start = Math.min(start + step, target); setVal(start); if (start >= target) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [inView, target]);
  return <span ref={ref}>{typeof target === "number" ? val + suffix : target}</span>;
}

const services = [
  { icon: "🛒", name: "NexaStore", desc: "E-Commerce engine with inventory & order management", color: "from-blue-600 to-blue-700" },
  { icon: "👥", name: "NexaCRM", desc: "Customer pipelines, contacts & deal tracking", color: "from-purple-600 to-purple-700" },
  { icon: "📧", name: "NexaMail", desc: "Transactional & marketing email with templates", color: "from-green-600 to-green-700" },
  { icon: "🎫", name: "NexaDesk", desc: "Ticketing system, SLA management & support queues", color: "from-yellow-600 to-yellow-700" },
  { icon: "📚", name: "NexaBooks", desc: "Double-entry accounting, invoicing & financial reports", color: "from-orange-600 to-orange-700" },
  { icon: "👤", name: "NexaHR", desc: "Employee records, payroll, leave & onboarding", color: "from-pink-600 to-pink-700" },
  { icon: "🤖", name: "NexaAI", desc: "LLM-powered automation, smart workflows & insights", color: "from-cyan-600 to-cyan-700" },
  { icon: "⚡", name: "NexaFlow", desc: "Visual workflow builder & process automation engine", color: "from-red-600 to-red-700" },
];

const stats = [
  { value: 10, suffix: "+", label: "Microservices" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: 50, suffix: "ms", label: "API Latency" },
  { value: "∞", label: "Scalability" },
];

const plans = [
  { name: "Starter", price: "$29", period: "/mo", desc: "Perfect for small teams", features: ["5 Users", "Auth + CRM + Mail", "10k API calls/mo", "Email support"], cta: "Get Started", highlight: false },
  { name: "Pro", price: "$99", period: "/mo", desc: "For growing businesses", features: ["25 Users", "All 10 services", "500k API calls/mo", "Priority support", "AI features"], cta: "Start Free Trial", highlight: true },
  { name: "Enterprise", price: "Custom", period: "", desc: "For large organizations", features: ["Unlimited users", "All services + SLA", "Unlimited API calls", "Dedicated support", "Self-hosted option"], cta: "Contact Sales", highlight: false },
];

const steps = [
  { step: "01", title: "Sign Up & Create Workspace", desc: "Create your free NexaOS account and instantly provision a secure, isolated multi-service workspace." },
  { step: "02", title: "Activate Your Services", desc: "Enable only the modules you need — NexaCRM, NexaHR, NexaBooks, NexaDesk, NexaMail and more." },
  { step: "03", title: "Invite Your Team", desc: "Add team members with granular role-based permissions scoped across every active service." },
  { step: "04", title: "Automate & Scale", desc: "Let NexaAI and NexaFlow eliminate manual work while you track KPIs in real-time dashboards." },
];

const features = [
  { icon: "⚡", title: "API-First Architecture", desc: "Every service exposes a clean REST API. Integrate with any tool, automate any workflow." },
  { icon: "🔒", title: "Enterprise Security", desc: "JWT authentication, RBAC, audit logs, and SOC2-ready infrastructure built in." },
  { icon: "🤖", title: "AI-Powered Automation", desc: "Let AI handle repetitive tasks — from email drafting to data analysis." },
  { icon: "📈", title: "Real-Time Analytics", desc: "Live dashboards across all modules. Know what's happening instantly." },
  { icon: "🌍", title: "Multi-Tenant Ready", desc: "Serve multiple organizations from a single deployment with full data isolation." },
  { icon: "🔧", title: "Self-Hosted Option", desc: "Deploy on your own servers for full control, compliance, and data sovereignty." },
];

/* ── Reusable fade-in section wrapper ── */
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="bg-white text-slate-900 dark:bg-[#030712] dark:text-[#f9fafb] font-sans min-h-screen transition-colors duration-300">

      {/* ── NAVBAR ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 ${scrolled ? "bg-white/95 dark:bg-[#030712]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/5 py-3 shadow-sm" : "bg-transparent py-5"}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img src="/logo.png" alt="NexaOS" className="h-10 w-auto object-contain invert dark:invert-0" />
          </Link>
          <div className="hidden md:flex gap-8">
            {["Features", "Services", "Pricing"].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 text-sm font-medium transition-colors">{l}</a>
            ))}
            <a href="#" className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 text-sm font-medium transition-colors">Docs</a>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login" className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50 text-sm font-medium transition-all">Sign In</Link>
            <Link href="/register" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/15 transition-all">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 pt-32 pb-20 relative overflow-hidden dot-pattern">
        {/* Animated glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-indigo-500/10 dark:bg-indigo-500/6 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDuration: "4s" }} />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-violet-500/10 dark:bg-violet-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse" style={{ animationDuration: "6s" }} />

        <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-500/20 rounded-full px-4 py-1.5 mb-8 shadow-sm animate-fade-in-up">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
          <span className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">Now in Public Beta — 10 Services, 1 Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] mb-8 max-w-4xl text-slate-900 dark:text-white animate-fade-in-up animate-delay-100">
          Run Your Entire Business
          <span className="block mt-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 dark:from-indigo-400 dark:via-purple-400 dark:to-violet-400 bg-clip-text text-transparent">
            With One Platform
          </span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed animate-fade-in-up animate-delay-200">
          NexaOS unifies CRM, HR, Finance, AI automation, Help Desk, E-commerce and more into a single, API-first microservices platform — built for scale.
        </p>

        <div className="flex gap-4 flex-wrap justify-center mb-10 animate-fade-in-up animate-delay-300">
          <Link href="/register" className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xl shadow-indigo-600/20 hover:-translate-y-0.5 transition-all">
            Start Free Trial →
          </Link>
          <a href="#services" className="px-8 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium transition-all">
            Explore Services
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-6 mb-16 text-xs sm:text-sm text-slate-600 dark:text-slate-400 animate-fade-in-up animate-delay-300">
          {["Multi-tenant architecture", "Role-based access", "Approval-based onboarding"].map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center justify-center">✓</span>
              {f}
            </div>
          ))}
        </div>

        {/* Animated Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16 max-w-4xl mx-auto animate-fade-in-up animate-delay-500">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-violet-500 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                <Counter target={s.value as number | string} suffix={s.suffix} />
              </div>
              <div className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6 border-t border-slate-200/50 dark:border-slate-900/40">
        <div className="max-w-7xl mx-auto text-center">
          <FadeIn>
            <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-500/20 rounded-full px-4 py-1.5 mb-6 shadow-sm">
              <span className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold uppercase tracking-wider">How It Works</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">From signup to fully operational in minutes</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base max-w-xl mx-auto mb-16">No complex infrastructure. No vendor lock-in. Just plug in your services and run your entire business.</p>
          </FadeIn>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-10 max-w-5xl mx-auto">
            <div className="hidden md:block absolute top-8 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-800 to-transparent -z-10" />
            {steps.map((item, i) => (
              <FadeIn key={i} delay={i * 120}>
                <div className="flex flex-col items-center group">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 flex items-center justify-center font-bold text-slate-400 dark:text-slate-500 group-hover:border-indigo-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all duration-300 shadow-sm mb-6">
                    {item.step}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-[200px]">{item.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT SHOWCASE ── */}
      <ProductShowcase />

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6 bg-slate-50/50 dark:bg-slate-950/30 border-y border-slate-200/60 dark:border-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-16">
            <p className="text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-widest mb-3">Why NexaOS</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white">Built for Modern Teams</h2>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <FadeIn key={i} delay={i * 80}>
                <div className="flex gap-5 items-start group">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100/80 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-500/20 flex items-center justify-center text-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    {f.icon}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">{f.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <p className="text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-widest mb-3">Pricing</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">Simple, Transparent Plans</h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">Start free, scale as you grow. No hidden fees.</p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
          {plans.map((p, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div className={`h-full rounded-3xl p-8 relative flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${p.highlight ? "bg-indigo-50/30 dark:bg-gradient-to-b dark:from-indigo-950/20 dark:to-slate-950/20 border-2 border-indigo-500 md:scale-105 shadow-xl shadow-indigo-600/5 z-10" : "bg-white dark:bg-slate-900/10 border border-slate-200 dark:border-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-800"}`}>
                {p.highlight && <div className="absolute top-4 right-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-full tracking-wider">MOST POPULAR</div>}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{p.name}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mb-6">{p.desc}</p>
                  <div className="mb-6 flex items-baseline">
                    <span className={`text-4xl font-extrabold ${p.highlight ? "text-indigo-600 dark:text-indigo-400" : "text-slate-900 dark:text-white"}`}>{p.price}</span>
                    <span className="text-slate-500 text-sm ml-1.5">{p.period}</span>
                  </div>
                  <ul className="space-y-3.5 mb-8">
                    {p.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <span className="text-indigo-500 font-bold text-sm">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href={p.cta === "Contact Sales" ? "mailto:hello@nexaos.io" : "/register"} className={`w-full py-3 rounded-xl text-center font-bold text-sm transition-all ${p.highlight ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/15" : "bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800"}`}>
                  {p.cta}
                </Link>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 text-center">
        <FadeIn>
          <div className="max-w-4xl mx-auto bg-gradient-to-b from-indigo-500/[0.04] to-purple-500/[0.02] dark:from-indigo-950/20 dark:to-slate-950/10 border border-slate-200/60 dark:border-indigo-500/15 rounded-3xl p-10 md:p-16 relative overflow-hidden">
            <div className="absolute -top-1/2 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">Ready to streamline your operations?</h2>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mb-10 max-w-xl mx-auto leading-relaxed">Join hundreds of companies already running on NexaOS. Get started in minutes, no credit card required.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/register" className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold shadow-lg shadow-indigo-600/15 hover:-translate-y-0.5 transition-all">Start for Free</Link>
              <a href="mailto:hello@nexaos.io" className="px-8 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium transition-all">Talk to Sales</a>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-slate-200/60 dark:border-slate-900 py-16 px-6 bg-slate-50/30 dark:bg-transparent">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-10">
          <div className="md:col-span-2">
            <div className="mb-4">
              <img src="/logo.png" alt="NexaOS" className="h-10 w-auto object-contain invert dark:invert-0" />
            </div>
            <p className="text-slate-500 dark:text-slate-500 text-xs max-w-xs leading-relaxed">All-in-One Business Platform built on modern microservices.</p>
          </div>
          {[
            { title: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap"] },
            { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
            { title: "Legal", links: ["Privacy", "Terms", "Security"] },
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map(l => <li key={l}><a href="#" className="text-slate-500 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-slate-300 text-sm transition-colors">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-200/50 dark:border-slate-900/50 flex flex-col sm:flex-row justify-between gap-4">
          <p className="text-slate-400 dark:text-slate-700 text-xs">© 2025 NexaOS. All rights reserved.</p>
          <p className="text-slate-400 dark:text-slate-700 text-xs">Built with ⚡ by the NexaOS Team</p>
        </div>
      </footer>
    </div>
  );
}

function ProductShowcase() {
  const [activeTab, setActiveTab] = useState(0);
  const [aiResponse, setAiResponse] = useState("Click run query above to start analysis...");
  const [loading, setLoading] = useState(false);
  const [flowRunState, setFlowRunState] = useState("Idle");

  // CRM Board state
  const [crmLeads, setCrmLeads] = useState([
    { id: 1, name: "Acme Corp", value: "$45,000", stage: "Lead" },
    { id: 2, name: "Globex Inc", value: "$28,000", stage: "Contacted" },
    { id: 3, name: "Stripe Corp", value: "$120,000", stage: "Proposal" },
    { id: 4, name: "Vercel Inc", value: "$75,000", stage: "Won" },
  ]);

  const handleCrmMove = (id: number, nextStage: string) => {
    setCrmLeads(crmLeads.map(l => l.id === id ? { ...l, stage: nextStage } : l));
  };

  const runAiQuery = () => {
    setLoading(true);
    setAiResponse("Connecting to AI service...");
    setTimeout(() => {
      setAiResponse("Parsing logs for today...");
      setTimeout(() => {
        setAiResponse("AI Insights:\n• CRM active deals increased by 15%\n• Books double-entry ledger reconciled\n• Help Desk: 2 active critical tickets need resolution.");
        setLoading(false);
      }, 800);
    }, 600);
  };

  const triggerFlow = () => {
    setFlowRunState("Triggered");
    setTimeout(() => {
      setFlowRunState("Running Node 1: Webhook...");
      setTimeout(() => {
        setFlowRunState("Running Node 2: AI Parser...");
        setTimeout(() => {
          setFlowRunState("Success: Message sent to Slack!");
        }, 600);
      }, 600);
    }, 600);
  };

  return (
    <section id="services" className="py-24 px-6 max-w-7xl mx-auto">
      <FadeIn className="text-center mb-16">
        <p className="text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-widest mb-3">Interactive Workspace</p>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">Explore 10 Integrated Services</h2>
        <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Click any microservice tab on the left to see it run dynamically in the live workspace simulator.
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Services List (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-2 max-h-[580px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-indigo-500/20">
          {services.map((s, i) => {
            const isActive = activeTab === i;
            return (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={`flex items-center gap-4 p-4 rounded-xl text-left border transition-all duration-205 ${
                  isActive
                    ? "bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-500 text-indigo-900 dark:text-indigo-300 font-medium"
                    : "bg-slate-50/50 dark:bg-slate-900/10 border-slate-200/80 dark:border-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <h4 className="text-sm font-bold">{s.name}</h4>
                  <p className="text-xs text-slate-550 dark:text-slate-400 truncate max-w-[220px]">{s.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Side: Showcase Simulator (8 cols) */}
        <div className="lg:col-span-8 bg-slate-50/70 dark:bg-slate-900/30 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 md:p-8 relative min-h-[480px] flex flex-col justify-between overflow-hidden shadow-sm">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{services[activeTab].icon}</span>
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white">{services[activeTab].name} Simulator</h3>
                <p className="text-xs text-slate-550 dark:text-slate-400">Live Workspace Node • 12ms ping</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">Active</span>
            </div>
          </div>

          {/* Body Content depending on Active Tab */}
          <div className="flex-1 flex flex-col justify-center">
            {activeTab === 0 && (
              /* NexaStore Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">E-Commerce Product Stock</h4>
                  <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">Store Active</span>
                </div>
                <div className="border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden text-xs bg-white dark:bg-slate-900/30">
                  <div className="grid grid-cols-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80 p-2.5 font-bold text-slate-500 dark:text-slate-400">
                    <span>Product Name</span>
                    <span>SKU</span>
                    <span>Stock</span>
                    <span>Price</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">Workspace Pro Plan</span>
                      <span className="text-slate-500">PRO-LICENSE</span>
                      <span><span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px]">Unlimited</span></span>
                      <span className="font-bold text-slate-900 dark:text-white">$99.00</span>
                    </div>
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">NexaOS Custom Domain</span>
                      <span className="text-slate-500">DOM-SETUP</span>
                      <span><span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px]">In Stock</span></span>
                      <span className="font-bold text-slate-900 dark:text-white">$15.00</span>
                    </div>
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">Developer API Key addon</span>
                      <span className="text-slate-500">API-ADDON</span>
                      <span><span className="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded text-[10px]">Low (12 left)</span></span>
                      <span className="font-bold text-slate-900 dark:text-white">$29.00</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-all">Add New Product</button>
                  <button className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all">View Stripe Logs</button>
                </div>
              </div>
            )}

            {activeTab === 1 && (
              /* NexaCRM Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Active Deals Board</h4>
                  <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded">CRM Pipeline</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {["Lead", "Contacted", "Proposal", "Won"].map(stage => {
                    const deals = crmLeads.filter(l => l.stage === stage);
                    return (
                      <div key={stage} className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl flex flex-col gap-2 min-h-[130px]">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{stage}</span>
                        {deals.map(d => (
                          <div 
                            key={d.id} 
                            onClick={() => {
                              const stages = ["Lead", "Contacted", "Proposal", "Won"];
                              const currIdx = stages.indexOf(d.stage);
                              const nextStage = stages[(currIdx + 1) % stages.length];
                              handleCrmMove(d.id, nextStage);
                            }}
                            className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 p-2 rounded-lg text-left cursor-pointer hover:border-indigo-500 transition-all select-none"
                          >
                            <div className="font-bold text-[10px] text-slate-800 dark:text-slate-200 truncate">{d.name}</div>
                            <div className="text-[10px] text-slate-650 dark:text-slate-450 mt-0.5">{d.value}</div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center italic">Tip: Click on a deal card to move it to the next sales stage.</p>
              </div>
            )}

            {activeTab === 2 && (
              /* NexaMail Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Transactional Email Analytics</h4>
                  <span className="text-[11px] font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40 px-2 py-0.5 rounded">Mail Delivery Enabled</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-center">
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block mb-1">Delivered</span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">99.8%</span>
                    <span className="text-[10px] text-emerald-500 block mt-1">Excellent IP Reputation</span>
                  </div>
                  <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-center">
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block mb-1">Open Rate</span>
                    <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">42.5%</span>
                    <span className="text-[10px] text-emerald-500 block mt-1">↑ +2.4% this month</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white mb-1">Subject: "Welcome to your NexaOS workspace!"</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-450 truncate">Template file: &lt;welcome_onboarding_v1.html&gt; • Custom HTML editor enabled</div>
                </div>
              </div>
            )}

            {activeTab === 3 && (
              /* NexaDesk Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Ticketing Support Queue</h4>
                  <span className="text-[11px] font-semibold text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/40 px-2 py-0.5 rounded">Desk Queue</span>
                </div>
                <div className="border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden text-xs bg-white dark:bg-slate-900/30">
                  <div className="grid grid-cols-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80 p-2.5 font-bold text-slate-500 dark:text-slate-400">
                    <span>Ticket</span>
                    <span>Subject</span>
                    <span>Priority</span>
                    <span>Agent</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">#1043</span>
                      <span className="text-slate-650 dark:text-slate-450 truncate pr-2">Cannot load dashboard</span>
                      <span><span className="bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded text-[10px] font-bold">Critical</span></span>
                      <span className="text-slate-650 dark:text-slate-450">Alice W.</span>
                    </div>
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">#1042</span>
                      <span className="text-slate-650 dark:text-slate-450 truncate pr-2">SSL setup fail</span>
                      <span><span className="bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded text-[10px]">Normal</span></span>
                      <span className="text-slate-650 dark:text-slate-450">Bob J.</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-all">Claim Ticket</button>
                  <button className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all">View Desk SLAs</button>
                </div>
              </div>
            )}

            {activeTab === 4 && (
              /* NexaBooks Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Double-Entry Ledger Invoicing</h4>
                  <span className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded">Books Accounting</span>
                </div>
                <div className="border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden text-xs bg-white dark:bg-slate-900/30">
                  <div className="grid grid-cols-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80 p-2.5 font-bold text-slate-500 dark:text-slate-400">
                    <span>Invoice</span>
                    <span>Client</span>
                    <span>Amount</span>
                    <span>Status</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">INV-2025-001</span>
                      <span className="text-slate-600 dark:text-slate-400">Acme Corp</span>
                      <span className="font-bold text-slate-900 dark:text-white">$12,500</span>
                      <span><span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px]">Paid</span></span>
                    </div>
                    <div className="grid grid-cols-4 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">INV-2025-002</span>
                      <span className="text-slate-600 dark:text-slate-400">Globex Inc</span>
                      <span className="font-bold text-slate-900 dark:text-white">$8,200</span>
                      <span><span className="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded text-[10px]">Pending</span></span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-all">Create Invoice</button>
                  <button className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all">Reconcile Accounts</button>
                </div>
              </div>
            )}

            {activeTab === 5 && (
              /* NexaHR Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Employee Workspace Attendance</h4>
                  <span className="text-[11px] font-semibold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 px-2 py-0.5 rounded">HR Records</span>
                </div>
                <div className="border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden text-xs bg-white dark:bg-slate-900/30">
                  <div className="grid grid-cols-3 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80 p-2.5 font-bold text-slate-500 dark:text-slate-400">
                    <span>Employee</span>
                    <span>Role</span>
                    <span>Attendance</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <div className="grid grid-cols-3 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">Alice Smith</span>
                      <span className="text-slate-650 dark:text-slate-450">Product Designer</span>
                      <span><span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px]">Checked In (9:02 AM)</span></span>
                    </div>
                    <div className="grid grid-cols-3 p-2.5 items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">Bob Jones</span>
                      <span className="text-slate-650 dark:text-slate-450">Staff Dev</span>
                      <span><span className="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded text-[10px]">On Leave (Sick)</span></span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-all">Submit Payroll</button>
                  <button className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all">Request Leave</button>
                </div>
              </div>
            )}

            {activeTab === 6 && (
              /* NexaAI Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">AI Operations Copilot</h4>
                  <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 px-2 py-0.5 rounded">GPT-4o Connected</span>
                </div>
                <div className="bg-slate-100/60 dark:bg-slate-900/50 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800/80 min-h-[120px] text-xs font-mono whitespace-pre-line text-slate-700 dark:text-slate-300">
                  {aiResponse}
                </div>
                <div className="flex gap-2.5">
                  <button 
                    onClick={runAiQuery} 
                    disabled={loading}
                    className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 transition-all"
                  >
                    {loading ? "Analyzing..." : "⚡ Run Operational Report query"}
                  </button>
                  <button 
                    onClick={() => setAiResponse("Click run query above to start analysis...")} 
                    className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all"
                  >
                    Reset Console
                  </button>
                </div>
              </div>
            )}

            {activeTab === 7 && (
              /* NexaFlow Simulator */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">Visual Trigger Automation Engine</h4>
                  <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded">Flow Active</span>
                </div>
                <div className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-5">
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg text-center min-w-[100px]">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Step 1</div>
                      <div className="text-xs font-bold text-slate-800 dark:text-white">Webhook Trigger</div>
                    </div>
                    <span className="text-indigo-500 dark:text-indigo-400 font-bold">➔</span>
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg text-center min-w-[100px]">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Step 2</div>
                      <div className="text-xs font-bold text-slate-800 dark:text-white">Extract Details</div>
                    </div>
                    <span className="text-indigo-500 dark:text-indigo-400 font-bold">➔</span>
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg text-center min-w-[100px]">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Step 3</div>
                      <div className="text-xs font-bold text-slate-800 dark:text-white">Slack Alert</div>
                    </div>
                  </div>
                  <div className="mt-4 text-center text-xs font-mono text-slate-500 dark:text-slate-400">
                    Engine status: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{flowRunState}</span>
                  </div>
                </div>
                <div className="flex gap-2 justify-center">
                  <button onClick={triggerFlow} className="text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-all">⚡ Trigger Automation Test Run</button>
                  <button onClick={() => setFlowRunState("Idle")} className="text-[11px] font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-all">Reset</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}