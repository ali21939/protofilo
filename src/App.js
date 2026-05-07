import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { FaGithub, FaLinkedin, FaFacebook} from "react-icons/fa";
import { FiArrowUpLeft, FiExternalLink, FiMail, FiSend, FiArrowUp } from "react-icons/fi";

import me from "./images/me1.png";
import projectOneImage from "./images/pro1.png";
import projectTwoImage from "./images/pro2.png";
import projectThreeImage from "./images/image3.jpg";
import projectFourImage from "./images/image4.jpg";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/ali21939", icon: <FaGithub aria-hidden="true" /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali202606", icon: <FaLinkedin aria-hidden="true" /> },
  { label: "Facebook", href: "https://www.facebook.com/lymhmwd.748873", icon: <FaFacebook aria-hidden="true" /> },
];

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const projects = [
  {
    title: "Task Tracking Dashboard",
    description:
      "A productive interface displaying daily task status with smart filtering, clear progress indicators, and small team collaboration.",
    image: projectOneImage,
    tags: ["React",  "UX","api"],
    href: "https://github.com/ali21939/todoList.git",
  },
  {
    title: "Healthy Recipe Store",
    description:
      "A searchable browsing experience for recipes based on ingredients, with rich cards and fast-reading layout.",
    image: projectTwoImage,
    tags: ["API", "UI","backend"],
    href: "https://github.com/ali21939/PrayerTimes.git",
  },
  {
    title: "Appointment Booking Platform",
    description:
      "An app that transforms appointment and service selection into a simple path, supported by a scalable data model.",
    image: projectThreeImage,
    tags: ["Forms", "State", "A11y"],
    href: "https://github.com/",
  },
  {
    title: "Interactive Product Page",
    description:
      "A responsive showcase page that responds to user choices and highlights product details, pricing, and call-to-actions.",
    image: projectFourImage,
    tags: ["Responsive", "UI", "CSS"],
    href: "https://github.com/",
  },
];

const initialFormValues = { name: "", email: "", inquiry: "", message: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  else if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!emailPattern.test(values.email)) errors.email = "Please enter a valid email.";

  if (!values.inquiry) errors.inquiry = "Please choose a message type.";

  if (!values.message.trim()) errors.message = "Please write your message.";
  else if (values.message.trim().length < 20)
    errors.message = "Please write a clearer message of at least 20 characters.";

  return errors;
}

/* ───────── hook: fade-in on scroll ───────── */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("revealed"); obs.unobserve(el); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function RevealBox({ children, className = "" }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

/* ───────── hook: active section ───────── */
function useActiveSection() {
  const [active, setActive] = useState("#home");
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1));
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(`#${visible[0].target.id}`);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
  return active;
}

/* ───────── main app ───────── */
export default function App() {
  const [isDark, setIsDark] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [formValues, setFormValues] = useState(initialFormValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [sending, setSending] = useState(false);
  const lastScroll = useRef(0);
  const activeSection = useActiveSection();
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  /* dark mode class on <html> */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  /* scroll: hide header + show top-btn */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsHeaderHidden(y > lastScroll.current && y > 90);
      setShowTop(y > 500);
      lastScroll.current = Math.max(y, 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close mobile menu on resize */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMobileMenu(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* smooth scroll helper */
  const scrollTo = useCallback((href) => {
    setMobileMenu(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  /* form handlers */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
    if (status.message) setStatus({ type: "", message: "" });
  };

  const handleBlur = () => setErrors(validateForm(formValues));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateForm(formValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus({ type: "error", message: "Please review the highlighted fields." });
      return;
    }
    setSending(true);
    /* محاكاة إرسال – استبدل بـ fetch حقيقي */
    await new Promise((r) => setTimeout(r, 1200));
    setStatus({
      type: "success",
      message: `Thank you ${formValues.name.trim()}, your message has been sent!`,
    });
    setFormValues(initialFormValues);
    setSending(false);
  };

  /* ────────── render ────────── */
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* ─── global styles ─── */}
      <style>{`
        html { scroll-behavior: smooth; }
        .reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity .65s cubic-bezier(.22,1,.36,1), transform .65s cubic-bezier(.22,1,.36,1);
        }
        .reveal.revealed { opacity: 1; transform: translateY(0); }
        .reveal-delay-1 { transition-delay: .1s; }
        .reveal-delay-2 { transition-delay: .2s; }
        .reveal-delay-3 { transition-delay: .3s; }
      `}</style>

      {/* ═══════ HEADER ═══════ */}
      <header
        className={`fixed left-1/2 top-0 z-30 flex w-[min(calc(100%-2rem),_1180px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-b-3xl border border-slate-200/70 bg-white/90 px-5 py-4 shadow-xl shadow-slate-200/40 backdrop-blur-xl transition-all duration-300 dark:border-slate-700/60 dark:bg-slate-900/90 dark:shadow-slate-950/60 ${
          isHeaderHidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <a
          onClick={(e) => { e.preventDefault(); scrollTo("#home"); }}
          className="inline-flex items-center gap-3 text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
          href="#home"
          aria-label="Go to home"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-sm font-bold text-white">
            AM
          </span>
          <span className="hidden sm:inline">Ali Mahmoud</span>
        </a>

        {/* desktop nav */}
        <nav className="hidden md:flex items-center gap-2 text-sm">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => { e.preventDefault(); scrollTo(link.href); }}
              className={`rounded-2xl border px-4 py-2 font-semibold transition ${
                activeSection === link.href
                  ? "border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-900/30 dark:text-sky-300"
                  : "border-slate-200 bg-white/80 text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-sky-500 dark:hover:bg-sky-900/20 dark:hover:text-white"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* dark toggle */}
          

          {socialLinks.map((link) => (
            <a
              key={link.label}
              aria-label={link.label}
              className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-sky-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-sky-600 dark:hover:text-white"
              href={link.href}
              rel="noreferrer"
              target="_blank"
              title={link.label}
            >
              {link.icon}
            </a>
          ))}

          {/* mobile hamburger */}
          <button
            onClick={() => setMobileMenu((p) => !p)}
            aria-label="Toggle menu"
            className="md:hidden inline-flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <span className={`block h-[2px] w-5 rounded bg-current transition-all ${mobileMenu ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`block h-[2px] w-5 rounded bg-current transition-all ${mobileMenu ? "opacity-0" : ""}`} />
            <span className={`block h-[2px] w-5 rounded bg-current transition-all ${mobileMenu ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </button>
        </div>
      </header>

      {/* mobile menu overlay */}
      <div
        className={`fixed inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-white/95 backdrop-blur-xl transition-all duration-300 md:hidden dark:bg-slate-950/95 ${
          mobileMenu ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => { e.preventDefault(); scrollTo(link.href); }}
            className="text-2xl font-bold text-slate-900 dark:text-white"
          >
            {link.label}
          </a>
        ))}
        <div className="flex gap-4 pt-4">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              aria-label={link.label}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
              href={link.href}
              rel="noreferrer"
              target="_blank"
            >
              {link.icon}
            </a>
          ))}
        </div>
      </div>

      {/* ═══════ MAIN ═══════ */}
      <main className="pt-12">
        {/* ─── HERO ─── */}
        <section
          id="home"
          className="relative min-h-[calc(100vh-7rem)] px-6 py-20"
        >
          <div className="mx-auto grid min-h-[inherit] max-w-6xl gap-12 items-center md:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <RevealBox>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">
                  Hi, I'm
                </p>
              </RevealBox>

              <RevealBox className="reveal-delay-1">
                <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem] dark:text-white">
                  Ali Mahmoud, a frontend developer building clear and fast React experiences.
                </h1>
              </RevealBox>

              <RevealBox className="reveal-delay-2">
                <p className="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-400">
                  I turn product ideas into polished web interfaces with clean layouts,
                  strong responsiveness, and a calm visual system that helps people move
                  through content comfortably.
                </p>
              </RevealBox>

              <RevealBox className="reveal-delay-3">
                <div className="flex flex-wrap gap-4 pt-3">
                  <a
                    onClick={(e) => { e.preventDefault(); scrollTo("#contact"); }}
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-200/50 transition hover:-translate-y-0.5 hover:bg-sky-700 dark:shadow-sky-900/40 cursor-pointer"
                  >
                    <FiMail aria-hidden="true" />
                    Contact Me
                  </a>
                  <a
                    onClick={(e) => { e.preventDefault(); scrollTo("#projects"); }}
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-sky-500 dark:hover:text-white cursor-pointer"
                  >
                    <FiArrowUpLeft aria-hidden="true" />
                    View Projects
                  </a>
                </div>
              </RevealBox>
            </div>

            <RevealBox className="reveal-delay-2 flex items-center justify-center">
            <div className="relative overflow-hidden rounded-[2rem] bg-slate-100 p-4 avatar-ring dark:bg-slate-800">
              <img
                src={me}
                alt="Personal photo of Ali Mahmoud"
                loading="eager"
                className="h-full w-full max-w-[360px] rounded-[1.6rem] object-cover"
              />
              {/* glow داخلي */}
              <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-sky-400/20 via-indigo-400/10 to-transparent blur-2xl dark:from-sky-600/10" />
            </div>
          </RevealBox>
          </div>
        </section>

        {/* ─── PROJECTS ─── */}
        <section id="projects" className="bg-slate-100 px-6 py-20 dark:bg-slate-900/50">
          <div className="mx-auto max-w-6xl space-y-8">
            <RevealBox className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">
                Selected Works
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Featured Projects
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-400">
                A selection of projects that show how I deliver clear structure,
                thoughtful interactions, and consistent visual flow.
              </p>
            </RevealBox>

            <div className="grid gap-6 md:grid-cols-2">
              {projects.map((project, i) => (
                <RevealBox key={project.title} className={i === 1 ? "reveal-delay-1" : i === 2 ? "reveal-delay-2" : i === 3 ? "reveal-delay-3" : ""}>
                  <article className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-700/60 dark:bg-slate-800/80 dark:hover:shadow-slate-900/40">
                    <div className="overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-72"
                      />
                    </div>
                    <div className="flex h-full flex-col justify-between gap-6 p-6">
                      <div className="space-y-4">
                        <h3 className="text-xl font-semibold text-slate-950 dark:text-white">
                          {project.title}
                        </h3>
                        <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-700 dark:border-sky-800 dark:bg-sky-900/30 dark:text-sky-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <a
                        className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 transition hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                        href={project.href}
                        rel="noreferrer"
                        target="_blank"
                      >
                        View Project
                        <FiExternalLink aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </RevealBox>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CONTACT ─── */}
        <section id="contact" className="px-6 py-20">
          <div className="mx-auto max-w-6xl space-y-10">
            <RevealBox className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">
                Let's work together
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Contact Me
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-400">
                Share your project idea or a question so I can follow up with a calm,
                practical response.
              </p>
            </RevealBox>

            <RevealBox>
              <form
                className="grid gap-6 rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-sm md:grid-cols-2 dark:border-slate-700/60 dark:bg-slate-800/70"
                noValidate
                onSubmit={handleSubmit}
              >
                {/* name */}
                <div className="flex flex-col gap-3">
                  <label htmlFor="name" className="text-sm font-semibold text-slate-900 dark:text-white">
                    Name
                  </label>
                  <input
                    aria-describedby={errors.name ? "name-error" : undefined}
                    aria-invalid={Boolean(errors.name)}
                    id="name"
                    name="name"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="Your full name"
                    type="text"
                    value={formValues.name}
                    className={`rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-4 dark:bg-slate-900/60 dark:text-white ${
                      errors.name
                        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-100 dark:focus:ring-rose-900/30"
                        : "border-slate-200 focus:border-sky-400 focus:bg-white focus:ring-sky-100 dark:border-slate-600 dark:focus:border-sky-500 dark:focus:bg-slate-800 dark:focus:ring-sky-900/30"
                    }`}
                  />
                  {errors.name && (
                    <span className="text-sm font-semibold text-rose-600 dark:text-rose-400" id="name-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                {/* email */}
                <div className="flex flex-col gap-3">
                  <label htmlFor="email" className="text-sm font-semibold text-slate-900 dark:text-white">
                    Email
                  </label>
                  <input
                    aria-describedby={errors.email ? "email-error" : undefined}
                    aria-invalid={Boolean(errors.email)}
                    id="email"
                    name="email"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    type="email"
                    value={formValues.email}
                    className={`rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-4 dark:bg-slate-900/60 dark:text-white ${
                      errors.email
                        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-100 dark:focus:ring-rose-900/30"
                        : "border-slate-200 focus:border-sky-400 focus:bg-white focus:ring-sky-100 dark:border-slate-600 dark:focus:border-sky-500 dark:focus:bg-slate-800 dark:focus:ring-sky-900/30"
                    }`}
                  />
                  {errors.email && (
                    <span className="text-sm font-semibold text-rose-600 dark:text-rose-400" id="email-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                {/* inquiry */}
                <div className="md:col-span-2 flex flex-col gap-3">
                  <label htmlFor="inquiry" className="text-sm font-semibold text-slate-900 dark:text-white">
                    Message Type
                  </label>
                  <select
                    aria-describedby={errors.inquiry ? "inquiry-error" : undefined}
                    aria-invalid={Boolean(errors.inquiry)}
                    id="inquiry"
                    name="inquiry"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={formValues.inquiry}
                    className={`rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-4 dark:bg-slate-900/60 dark:text-white ${
                      errors.inquiry
                        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-100 dark:focus:ring-rose-900/30"
                        : "border-slate-200 focus:border-sky-400 focus:bg-white focus:ring-sky-100 dark:border-slate-600 dark:focus:border-sky-500 dark:focus:bg-slate-800 dark:focus:ring-sky-900/30"
                    }`}
                  >
                    <option value="">Choose message type</option>
                    <option value="project">New project</option>
                    <option value="freelance">Freelance collaboration</option>
                    <option value="question">Question or note</option>
                  </select>
                  {errors.inquiry && (
                    <span className="text-sm font-semibold text-rose-600 dark:text-rose-400" id="inquiry-error">
                      {errors.inquiry}
                    </span>
                  )}
                </div>

                {/* message */}
                <div className="md:col-span-2 flex flex-col gap-3">
                  <label htmlFor="message" className="text-sm font-semibold text-slate-900 dark:text-white">
                    Message
                  </label>
                  <textarea
                    aria-describedby={errors.message ? "message-error" : undefined}
                    aria-invalid={Boolean(errors.message)}
                    id="message"
                    name="message"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="Write your message details here..."
                    value={formValues.message}
                    className={`min-h-[160px] rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:ring-4 dark:bg-slate-900/60 dark:text-white ${
                      errors.message
                        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-100 dark:focus:ring-rose-900/30"
                        : "border-slate-200 focus:border-sky-400 focus:bg-white focus:ring-sky-100 dark:border-slate-600 dark:focus:border-sky-500 dark:focus:bg-slate-800 dark:focus:ring-sky-900/30"
                    }`}
                  />
                  {errors.message && (
                    <span className="text-sm font-semibold text-rose-600 dark:text-rose-400" id="message-error">
                      {errors.message}
                    </span>
                  )}
                </div>

                {/* submit row */}
                <div className="md:col-span-2 flex flex-col gap-4 rounded-[1.5rem] bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between dark:bg-slate-900/40">
                  <p
                    aria-live="polite"
                    role="status"
                    className={`text-sm font-semibold ${
                      status.type === "success"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {status.message}
                  </p>
                  <button
                    disabled={sending}
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-60 disabled:pointer-events-none dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                  >
                    {sending ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                        </svg>
                        Sending…
                      </>
                    ) : (
                      <>
                        <FiSend aria-hidden="true" />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            </RevealBox>
          </div>
        </section>
      </main>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="border-t border-slate-200 bg-white px-6 py-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {currentYear} Ali Mahmoud. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                aria-label={link.label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-sky-600 hover:text-white hover:border-sky-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-sky-600 dark:hover:text-white dark:hover:border-sky-600"
                href={link.href}
                rel="noreferrer"
                target="_blank"
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* ═══════ SCROLL-TO-TOP ═══════ */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        className={`fixed bottom-6 right-6 z-20 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg transition-all duration-300 hover:bg-sky-600 dark:bg-slate-700 dark:hover:bg-sky-600 ${
          showTop ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <FiArrowUp />
      </button>
    </div>
  );
}