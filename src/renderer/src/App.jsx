import React, { useState, useEffect, useRef } from "react";
import { X, Calendar, CalendarCheck, Check, FileText, UploadCloud, Sun, Moon, Plus, Trash2, Settings, ChevronDown, ChevronRight, ChevronLeft, User, Copy, Pencil, HelpCircle } from "lucide-react";

/* ───────── Temas ───────── */
const MODES = {
  light: { bg: "#FAF8F5", sf: "#F3F0EA", tx: "#2E2A26", mu: "#8D867C", ln: "#E8E3DA" },
  dark: { bg: "#18191B", sf: "#1F2123", tx: "#E7E4DE", mu: "#8E8C87", ln: "#2D2F32" },
};
const ACCENTS = {
  moka: { name: "Tierra / Moka", l: "#8B6B4E", d: "#B99673", il: "#FFFFFF", id: "#18191B" },
  celeste: { name: "Pastel Celeste", l: "#8EC1E0", d: "#8EBBD9", il: "#27323A", id: "#18191B" },
  rosa: { name: "Pastel Rosa", l: "#E8AFC0", d: "#DDA0B3", il: "#3B2A30", id: "#18191B" },
  amarillo: { name: "Pastel Amarillo", l: "#EBCF7E", d: "#DDC272", il: "#3A3220", id: "#18191B" },
  terracota: { name: "Pastel Terracota", l: "#D9967A", d: "#CF8A6E", il: "#3A2A22", id: "#18191B" },
};
const SHADES = [1, 0.75, 0.55, 0.35];

/* ───────── Datos iniciales de ejemplo ───────── */
const SUBJECTS0 = [
  { id: "calculo", name: "Cálculo", o: 1 },
  { id: "fc", name: "Fundamento de Computadores", o: 0.6 },
  { id: "est", name: "Estadística", o: 0.35 },
];
const getSubj = (subjects, id) => subjects.find((s) => s.id === id) || { id, name: "Asignatura", o: 0.6 };

const TASKS0 = [
  { id: 1, s: "calculo", t: "Examen parcial: límites y derivadas", d: "9 dic", done: false },
  { id: 2, s: "fc", t: "Entrega: práctica 3, circuitos combinacionales", d: "12 dic", done: false },
  { id: 3, s: "est", t: "Examen de probabilidad y variables aleatorias", d: "16 dic", done: false },
  { id: 4, s: "calculo", t: "Entrega: hoja de problemas de integrales", d: "19 dic", done: false },
  { id: 5, s: "fc", t: "Examen: sistemas de numeración y álgebra de Boole", d: "22 dic", done: false },
  { id: 6, s: "est", t: "Entrega: estadística descriptiva", d: "26 nov", done: true },
  { id: 7, s: "calculo", t: "Cuestionario de funciones y continuidad", d: "20 nov", done: true },
];
const FILES0 = {
  calculo: [
    { id: "c1", n: "Tema 3 - Derivadas.pdf", c: "Teoría" },
    { id: "c2", n: "Resumen de límites.docx", c: "Teoría" },
    { id: "c3", n: "Hoja 4 - Integrales.pdf", c: "Práctica" },
    { id: "c4", n: "Examen parcial 2025.pdf", c: "Examen" },
  ],
  fc: [
    { id: "f1", n: "Tema 2 - Álgebra de Boole.pdf", c: "Teoría" },
    { id: "f2", n: "Práctica 3 - Circuitos.docx", c: "Práctica" },
    { id: "f3", n: "Examen febrero 2025.pdf", c: "Examen" },
  ],
  est: [
    { id: "e1", n: "Tema 4 - Distribuciones.pdf", c: "Teoría" },
    { id: "e2", n: "Problemas de Bernoulli y Binomial.pdf", c: "Práctica" },
    { id: "e3", n: "Examen junio 2025.pdf", c: "Examen" },
  ],
};
const EVALS0 = {
  calculo: [
    { id: "a1", n: "Parcial 1", w: 30, g: 6.5 },
    { id: "a2", n: "Entregas semanales", w: 10, g: 8 },
    { id: "a3", n: "Parcial 2", w: 20, g: null },
    { id: "a4", n: "Examen final", w: 40, g: null },
  ],
  fc: [
    { id: "b1", n: "Práctica 1", w: 10, g: 7 },
    { id: "b2", n: "Práctica 2", w: 10, g: 6 },
    { id: "b3", n: "Examen intermedio", w: 30, g: 5.5 },
    { id: "b4", n: "Examen final", w: 50, g: null },
  ],
  est: [
    { id: "d1", n: "Cuestionarios", w: 15, g: 7.5 },
    { id: "d2", n: "Parcial", w: 35, g: null },
    { id: "d3", n: "Examen final", w: 50, g: null },
  ],
};
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const SCHEDULE0 = [
  { d: 0, h: "08:30 – 10:30", s: "calculo", r: "Aula 2.1" },
  { d: 0, h: "11:00 – 13:00", s: "est", r: "Aula 1.4" },
  { d: 1, h: "08:30 – 10:30", s: "fc", r: "Aula 3.2" },
  { d: 1, h: "12:00 – 14:00", s: "calculo", r: "Seminario" },
  { d: 2, h: "08:30 – 10:30", s: "calculo", r: "Aula 2.1" },
  { d: 2, h: "11:00 – 13:00", s: "est", r: "Aula 1.4" },
  { d: 3, h: "12:30 – 14:30", s: "fc", r: "Laboratorio B" },
  { d: 4, h: "10:30 – 12:30", s: "fc", r: "Aula 3.2" },
].map((x, i) => ({ ...x, id: `s${i}` }));
const CATS = ["Teoría", "Práctica", "Examen"];
const FONTS = {
  moderna: {
    name: "Moderna",
    hint: "Sans-serif",
    main: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    head: "Georgia, 'Iowan Old Style', 'Palatino Linotype', serif",
  },
  editorial: {
    name: "Editorial",
    hint: "Serif",
    main: "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif",
    head: "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif",
  },
  tecnica: {
    name: "Técnica",
    hint: "Monoespaciada",
    main: "'Cascadia Mono', 'JetBrains Mono', Consolas, 'SF Mono', Menlo, monospace",
    head: "'Cascadia Mono', 'JetBrains Mono', Consolas, 'SF Mono', Menlo, monospace",
  },
};
const QUICK_COLORS = ["#8B6B4E", "#6FA8DC", "#E08FA6", "#E6C25A", "#D9967A", "#6FB58A"];
const HEX_RE = /^#[0-9a-f]{6}$/i;
const MONTHS_LONG = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const WEEK_SHORT = ["L", "M", "X", "J", "V", "S", "D"];
const MONTH_IDX = {
  ene: 0, enero: 0, feb: 1, febrero: 1, mar: 2, marzo: 2, abr: 3, abril: 3, may: 4, mayo: 4, jun: 5, junio: 5,
  jul: 6, julio: 6, ago: 7, agosto: 7, sep: 8, sept: 8, septiembre: 8, oct: 9, octubre: 9, nov: 10, noviembre: 10, dic: 11, diciembre: 11,
};
const pad2 = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
// Misma lógica de fechas que el proceso principal (ISO, 9/12, "9 dic", "15 de enero"); null si no se entiende
const parseTaskDate = (raw) => {
  if (!raw || typeof raw !== "string") return null;
  const now = new Date();
  const clean = raw.trim().toLowerCase();
  const iso = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const slash = clean.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?$/);
  if (slash) {
    const month = Number(slash[2]) - 1;
    let year = slash[3] ? Number(slash[3]) : now.getFullYear();
    if (year < 100) year += 2000;
    if (!slash[3] && month < now.getMonth() - 1) year += 1;
    return new Date(year, month, Number(slash[1]));
  }
  const text = clean.match(/(\d{1,2})\s*(?:de\s+)?([a-záéíóú]+)/);
  if (text && MONTH_IDX[text[2]] !== undefined) {
    const month = MONTH_IDX[text[2]];
    let year = now.getFullYear();
    if (month < now.getMonth() - 1) year += 1;
    return new Date(year, month, Number(text[1]));
  }
  return null;
};
const timeOf = (t) => {
  const d = parseTaskDate(t?.d);
  return d ? d.getTime() : null;
};
const byDateAsc = (a, b) => {
  const x = timeOf(a);
  const y = timeOf(b);
  if (x == null && y == null) return 0;
  if (x == null) return 1;
  if (y == null) return -1;
  return x - y;
};
const catOf = (f) => (CATS.includes(f?.categoria) ? f.categoria : CATS.includes(f?.c) ? f.c : "Teoría");
const fmt = (v, d = 2) => v.toFixed(d).replace(".", ",");
const blockName = (subjects, x) => (x.n !== undefined ? x.n : getSubj(subjects, x.s).name);

/* ───────── Piezas pequeñas ───────── */
const Dot = ({ o = 1, size = 8 }) => (
  <span className="inline-block rounded-full shrink-0" style={{ width: size, height: size, background: "var(--ac)", opacity: o }} />
);
const SectionTitle = ({ children, className = "mb-4" }) => (
  <h2
    className={`inline-block text-sm px-3 py-1.5 rounded-md ${className}`}
    style={{ background: "color-mix(in srgb, var(--ac) 16%, transparent)", border: "1px solid color-mix(in srgb, var(--ac) 32%, transparent)", color: "var(--tx)" }}
  >
    {children}
  </h2>
);
const Section = ({ title, action, children, muted, className = "" }) => (
  <section className={className}>
    <div className="flex items-center justify-between gap-3 mb-4">
      <SectionTitle className="mb-0">{title}</SectionTitle>
      {action}
    </div>
    <div style={{ opacity: muted ? 0.6 : 1 }}>{children}</div>
  </section>
);

/* ───────── Aplicación principal: Breath and Study ───────── */
export default function BreathAndStudy() {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState("dark");
  const [accent, setAccent] = useState("moka");
  const [subjects, setSubjects] = useState(SUBJECTS0);
  const [tabs, setTabs] = useState([]);
  const [active, setActive] = useState("general");
  const [tasks, setTasks] = useState(TASKS0);
  const [files, setFiles] = useState(FILES0);
  const [evals, setEvals] = useState(EVALS0);
  const [schedule, setSchedule] = useState(SCHEDULE0);
  const [lastSeen, setLastSeen] = useState({});
  const [toast, setToast] = useState(null);
  const [focus, setFocus] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [cal, setCal] = useState({ google: false, icloud: null });
  const [font, setFont] = useState("moderna");
  const [tutorialVisto, setTutorialVisto] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const toastTimer = useRef(null);

  // 1. Cargar datos guardados desde Windows al iniciar
  useEffect(() => {
    let alive = true;
    (async () => {
      let seen = false;
      try {
        const saved = await window.api?.loadData?.();
        if (alive && saved) {
          seen = saved.tutorialVisto === true;
          setTutorialVisto(seen);
          if (FONTS[saved.fuente]) setFont(saved.fuente);
          if (saved.mode) setMode(saved.mode);
          if (saved.accent) setAccent(saved.accent);
          if (Array.isArray(saved.subjects)) setSubjects(saved.subjects);
          if (saved.tasks) setTasks(saved.tasks);
          if (saved.files) setFiles(saved.files);
          if (saved.evals) setEvals(saved.evals);
          if (saved.schedule) setSchedule(saved.schedule);
          if (saved.lastSeen) setLastSeen(saved.lastSeen);
          if (saved.cal) setCal(saved.cal);
        }
      } catch (err) {
        console.error("Error cargando datos locales:", err);
      } finally {
        if (alive) {
          setHydrated(true);
          if (!seen) setShowTutorial(true);
        }
      }
    })();
    return () => { alive = false; };
  }, []);

  // 2. Guardar automáticamente cada cambio en datos.json (y actualizar .ics local)
  useEffect(() => {
    if (!hydrated) return;
    window.api?.saveData?.({ mode, accent, subjects, tasks, files, evals, schedule, lastSeen, cal, fuente: font, tutorialVisto });
  }, [hydrated, mode, accent, subjects, tasks, files, evals, schedule, lastSeen, cal, font, tutorialVisto]);

  // 3. Sincronizar automáticamente con iCloud si está vinculado y cambian las tareas
  // (la clave solo contiene id y nombre: editar notas o ficha del profesor no dispara sincronización)
  const subjectsKey = subjects.map((x) => `${x.id}:${x.name}`).join("|");
  useEffect(() => {
    if (!hydrated || !cal.icloud) return;
    const t = setTimeout(() => {
      window.api?.icloudSync?.({ subjects, tasks });
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [hydrated, cal.icloud, subjectsKey, tasks]);

  // Evita que Electron navegue al soltar un archivo fuera de la zona de subida
  useEffect(() => {
    const stop = (e) => {
      if (e.dataTransfer?.types?.includes?.("Files")) e.preventDefault();
    };
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => {
      window.removeEventListener("dragover", stop);
      window.removeEventListener("drop", stop);
    };
  }, []);

  const m = MODES[mode];
  const a = ACCENTS[accent];
  const acVal = mode === "light" ? a.l : a.d;
  const F = FONTS[font] ?? FONTS.moderna;
  const vars = { "--bg": m.bg, "--sf": m.sf, "--tx": m.tx, "--mu": m.mu, "--ln": m.ln, "--ac": acVal, "--ink": mode === "light" ? a.il : a.id, "--font-main": F.main, "--font-head": F.head };

  // Variable CSS global de tipografía
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-main", F.main);
    root.style.setProperty("--font-head", F.head);
  }, [F.main, F.head]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--ac", acVal);
    return () => root.style.removeProperty("--ac");
  }, [acVal]);

  useEffect(() => {
    const timers = new WeakMap();
    const onScroll = (e) => {
      const el = e.target === document ? document.documentElement : e.target;
      if (!(el instanceof Element)) return;
      el.setAttribute("data-scrolling", "1");
      clearTimeout(timers.get(el));
      timers.set(el, setTimeout(() => el.removeAttribute("data-scrolling"), 900));
    };
    document.addEventListener("scroll", onScroll, true);
    return () => document.removeEventListener("scroll", onScroll, true);
  }, []);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const openSubject = (id) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]));
    setActive(id);
  };
  const closeTab = (id) => {
    setTabs((t) => t.filter((x) => x !== id));
    if (active === id) setActive("general");
  };

  const addSubject = (name, o) => {
    const id = `sub_${Date.now()}`;
    setSubjects((ss) => [...ss, { id, name, o }]);
    setFiles((f) => ({ ...f, [id]: [] }));
    setEvals((e) => ({ ...e, [id]: [] }));
    notify(`Asignatura «${name}» añadida`);
  };

  const updateSubject = (id, patch) => setSubjects((ss) => ss.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const closeTutorial = () => {
    setShowTutorial(false);
    setTutorialVisto(true);
  };

  // Borra solo lo que venía de ejemplo; lo que haya añadido el usuario se conserva
  const clearSampleData = () => {
    const sampleSubjects = new Set(SUBJECTS0.map((x) => x.id));
    const sampleTasks = new Set(TASKS0.map((x) => x.id));
    const sampleFiles = new Set(Object.values(FILES0).flat().map((x) => x.id));
    const sampleEvals = new Set(Object.values(EVALS0).flat().map((x) => x.id));
    const sampleSched = new Set(SCHEDULE0.map((x) => x.id));

    const keepTasks = tasks.filter((x) => !sampleTasks.has(x.id));
    const keepSchedule = schedule.filter((x) => !sampleSched.has(x.id));
    const keepFiles = {};
    Object.keys(files).forEach((k) => { keepFiles[k] = (files[k] ?? []).filter((x) => !sampleFiles.has(x.id)); });
    const keepEvals = {};
    Object.keys(evals).forEach((k) => { keepEvals[k] = (evals[k] ?? []).filter((x) => !sampleEvals.has(x.id)); });

    const keepSubjects = subjects.filter((x) => {
      if (!sampleSubjects.has(x.id)) return true;
      const p = x.profesor ?? {};
      return (
        keepTasks.some((t) => t.s === x.id) ||
        keepSchedule.some((b) => b.s === x.id) ||
        (keepFiles[x.id]?.length ?? 0) > 0 ||
        (keepEvals[x.id]?.length ?? 0) > 0 ||
        Boolean(x.notasRapidas || x.dudas || p.nombre || p.correo || p.despacho)
      );
    });
    const keptIds = new Set(keepSubjects.map((x) => x.id));
    Object.keys(keepFiles).forEach((k) => { if (!keptIds.has(k)) delete keepFiles[k]; });
    Object.keys(keepEvals).forEach((k) => { if (!keptIds.has(k)) delete keepEvals[k]; });

    setSubjects(keepSubjects);
    setTasks(keepTasks);
    setSchedule(keepSchedule);
    setFiles(keepFiles);
    setEvals(keepEvals);
    setTabs((t) => t.filter((id) => keptIds.has(id)));
    setLastSeen((l) => Object.fromEntries(Object.entries(l).filter(([k]) => keptIds.has(k))));
    if (!keptIds.has(active)) setActive("general");
    notify("Datos de ejemplo borrados");
  };

  const deleteSubject = (id) => {
    const targetName = getSubj(subjects, id).name;
    setTabs((t) => t.filter((x) => x !== id));
    if (active === id) setActive("general");
    setSubjects((ss) => ss.filter((s) => s.id !== id));
    setTasks((ts) => ts.filter((t) => t.s !== id));
    setSchedule((sc) => sc.filter((x) => x.s !== id));
    setFiles((f) => {
      const { [id]: _omit, ...rest } = f;
      return rest;
    });
    setEvals((e) => {
      const { [id]: _omit, ...rest } = e;
      return rest;
    });
    notify(`Asignatura «${targetName}» eliminada`);
  };

  const sendTaskToGoogle = async (task) => {
    const subjectName = getSubj(subjects, task.s).name;
    await window.api?.openGoogleTask?.({ task, subjectName });
    notify("Abriendo Google Calendar...");
  };

  useEffect(() => {
    if (active === "general") setFocus(null);
  }, [active]);
  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") {
        setShowSchedule(false);
        setShowSettings(false);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const dim = focus ? { opacity: 0.12 } : { opacity: 1 };
  const trans = "transition-opacity duration-700";
  const visibleTabs = tabs.filter((id) => subjects.some((s) => s.id === id));

  return (
    <div
      className="min-h-screen w-full relative"
      style={{ ...vars, background: "var(--bg)", color: "var(--tx)", fontFamily: "var(--font-main)" }}
      onClickCapture={(e) => {
        if (focus && !e.target.closest("[data-lit]")) {
          e.stopPropagation();
          e.preventDefault();
          setFocus(null);
        }
      }}
    >
      <style>{`
        @keyframes flash{0%{background:color-mix(in srgb,var(--ac) 40%,transparent)}100%{background:transparent}}
        @keyframes enter{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
        .flash{animation:flash 1.5s ease-out}
        .enter{animation:enter .55s ease-out}
        .serif{font-family:var(--font-head,Georgia,'Iowan Old Style','Palatino Linotype',serif)}
        button,input,select,textarea{font-family:inherit}
        input[type=color]{-webkit-appearance:none;appearance:none;width:22px;height:22px;padding:0;border:0;border-radius:9999px;background:none;cursor:pointer}
        input[type=color]::-webkit-color-swatch-wrapper{padding:0}
        input[type=color]::-webkit-color-swatch{border:1px solid var(--ln);border-radius:9999px}
        .inp{background:transparent;border:0;border-bottom:1px solid var(--ln);outline:none;color:var(--tx);padding:2px 0}
        .inp:focus{border-bottom-color:var(--ac)}
        .inp::placeholder{color:var(--mu)}
        select.inp{background:var(--bg)}
        input[type=range]{accent-color:var(--ac);width:100%}
        button:focus-visible,input:focus-visible,select:focus-visible{outline:1px solid var(--ac);outline-offset:2px}
        .tab:hover{border-bottom-color:color-mix(in srgb,var(--ac) 50%,transparent)!important}
        .hov{transition:border-color .3s,background .3s}
        .hov:hover{border-color:var(--ac)!important;background:color-mix(in srgb,var(--ac) 8%,transparent)}
        .noscroll{overflow:hidden}
        .ta{display:block;width:100%;min-height:150px;resize:vertical;background:var(--sf);border:1px solid var(--ln);border-radius:8px;color:var(--tx);padding:10px 12px;font:inherit;font-size:14px;line-height:1.55;outline:none;transition:border-color .3s}
        .ta:focus{border-color:var(--ac)}
        .ta::placeholder{color:var(--mu)}
        textarea:focus-visible{outline:none}
        .subj-card{transition:border-color .3s,background .3s}
        .st-neutral{border:1px solid var(--ln)}
        .st-neutral:hover{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 8%,transparent)}
        .st-ok{border:1px solid color-mix(in srgb,#5FA877 42%,var(--ln));background:color-mix(in srgb,#5FA877 9%,transparent)}
        .st-ok:hover{border-color:#5FA877;background:color-mix(in srgb,#5FA877 15%,transparent)}
        .st-bad{border:1px solid color-mix(in srgb,#D0675F 42%,var(--ln));background:color-mix(in srgb,#D0675F 9%,transparent)}
        .st-bad:hover{border-color:#D0675F;background:color-mix(in srgb,#D0675F 15%,transparent)}
        @media (prefers-reduced-motion:reduce){.flash,.enter{animation:none}}

        /* Scrollbars globales: invisibles en reposo, tintadas con el acento al pasar el ratón o hacer scroll */
        *{scrollbar-width:thin;scrollbar-color:transparent transparent}
        *:hover,*[data-scrolling]{scrollbar-color:color-mix(in srgb,var(--ac) 40%,transparent) transparent}
        *::-webkit-scrollbar{width:5px;height:5px;background:transparent}
        *::-webkit-scrollbar-track{background:transparent}
        *::-webkit-scrollbar-corner{background:transparent}
        *::-webkit-scrollbar-thumb{background:transparent;border-radius:9999px;transition:background .35s ease}
        *:hover::-webkit-scrollbar-thumb,*[data-scrolling]::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ac) 40%,transparent)}
      `}</style>

      {/* Barra superior */}
      <header className={`flex items-end justify-between px-5 ${trans}`} style={{ ...dim, borderBottom: "1px solid var(--ln)" }}>
        <nav className="flex items-end gap-0.5 min-w-0 flex-1 noscroll">
          {[{ id: "general", name: "General" }, ...visibleTabs.map((id) => ({ id, name: getSubj(subjects, id).name }))].map((t) => {
            const on = active === t.id;
            return (
              <div
                key={t.id}
                onClick={() => setActive(t.id)}
                className="tab group flex items-center gap-1.5 px-3 py-2.5 cursor-pointer whitespace-nowrap text-xs"
                style={{ color: on ? "var(--tx)" : "var(--mu)", borderBottom: `2px solid ${on ? "var(--ac)" : "transparent"}`, marginBottom: -1, background: on ? "color-mix(in srgb, var(--ac) 10%, transparent)" : "transparent" }}
              >
                {t.id !== "general" && <Dot o={getSubj(subjects, t.id).o} size={6} />}
                {t.name}
                {t.id !== "general" && (
                  <button aria-label={`Cerrar ${t.name}`} onClick={(e) => { e.stopPropagation(); closeTab(t.id); }} className="opacity-40 hover:opacity-100">
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </nav>
        <div className="flex items-center gap-4 py-2.5 pl-6 shrink-0">
          <button aria-label="Tutorial" title="Cómo funciona" onClick={() => setShowTutorial(true)} style={{ color: "var(--mu)" }}>
            <HelpCircle size={16} />
          </button>
          <button aria-label="Horario semanal" title="Horario semanal" onClick={() => setShowSchedule(true)} style={{ color: "var(--mu)" }}>
            <Calendar size={16} />
          </button>
          <button aria-label="Configuración" title="Configuración" onClick={() => setShowSettings(true)} style={{ color: "var(--mu)" }}>
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Contenido */}
      {active === "general" ? (
        <General
          subjects={subjects}
          onAddSubject={addSubject}
          onDeleteSubject={deleteSubject}
          tasks={tasks}
          setTasks={setTasks}
          files={files}
          evals={evals}
          openSubject={openSubject}
          onSendTaskToGoogle={sendTaskToGoogle}
          cal={cal}
          notify={notify}
        />
      ) : (
        <SubjectView
          key={active}
          s={getSubj(subjects, active)}
          files={files[active] || []}
          setFiles={(fn) => setFiles((f) => ({ ...f, [active]: fn(f[active] || []) }))}
          evals={evals[active] || []}
          setEvals={(fn) => setEvals((e) => ({ ...e, [active]: fn(e[active] || []) }))}
          lastSeen={lastSeen[active]}
          setLastSeen={(id) => setLastSeen((l) => ({ ...l, [active]: id }))}
          onUpdateSubject={updateSubject}
          notify={notify}
          focus={focus}
          setFocus={setFocus}
          dim={dim}
          trans={trans}
        />
      )}

      {/* Aviso flotante */}
      <div
        className="fixed left-1/2 -translate-x-1/2 bottom-20 px-4 py-2 rounded-full text-xs pointer-events-none transition-opacity duration-500"
        style={{ opacity: toast ? 1 : 0, background: "var(--sf)", border: "1px solid var(--ln)", color: "var(--tx)", zIndex: 60 }}
      >
        {toast}
      </div>

      {showSchedule && <ScheduleModal subjects={subjects} schedule={schedule} setSchedule={setSchedule} onClose={() => setShowSchedule(false)} />}
      {showSettings && (
        <SettingsModal
          mode={mode}
          setMode={setMode}
          accent={accent}
          setAccent={setAccent}
          font={font}
          setFont={setFont}
          cal={cal}
          setCal={setCal}
          subjects={subjects}
          tasks={tasks}
          schedule={schedule}
          notify={notify}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showTutorial && (
        <TutorialModal
          onClose={closeTutorial}
          onClearSample={() => {
            clearSampleData();
            closeTutorial();
          }}
        />
      )}
    </div>
  );
}

/* ───────── Modal: Configuración (Apariencia + Calendarios reales) ───────── */
/* ───────── Modal: Configuración (Apariencia + Calendarios reales) ───────── */
const SettingsRow = ({ title, hint, children }) => (
  <div className="py-3.5" style={{ borderBottom: "1px solid var(--ln)" }}>
    <div className="text-sm">{title}</div>
    {hint && <div className="text-xs mt-0.5 mb-2.5" style={{ color: "var(--mu)" }}>{hint}</div>}
    {children}
  </div>
);

function SettingsModal({ mode, setMode, accent, setAccent, font, setFont, cal, setCal, subjects, tasks, schedule, notify, onClose }) {
  const [appleId, setAppleId] = useState("");
  const [appPass, setAppPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [includeSchedule, setIncludeSchedule] = useState(true);
  const [showCalHelp, setShowCalHelp] = useState(false);

  const linkIcloud = async () => {
    if (!/^\S+@\S+\.\S+$/.test(appleId.trim()) || appPass.trim().length < 4) {
      return setMsg("Escribe tu Apple ID (correo) y tu contraseña de aplicación CalDAV.");
    }
    setBusy(true);
    setMsg("Conectando con iCloud CalDAV...");
    const res = await window.api?.icloudLink?.({
      appleId: appleId.trim(),
      appPass: appPass.trim(),
      data: { subjects, tasks },
    });
    setBusy(false);

    if (res?.ok) {
      setCal((c) => ({ ...c, icloud: appleId.trim() }));
      setAppleId("");
      setAppPass("");
      setMsg("");
      notify(`iCloud vinculado (${res.count || 0} eventos sincronizados)`);
    } else {
      setMsg(res?.error || "No se pudo vincular iCloud Calendar.");
    }
  };

  const unlinkIcloud = async () => {
    await window.api?.icloudUnlink?.();
    setCal((c) => ({ ...c, icloud: null }));
    notify("iCloud Calendar desvinculado");
  };

  const syncIcloudNow = async () => {
    setBusy(true);
    const res = await window.api?.icloudSync?.({ subjects, tasks });
    setBusy(false);
    if (res?.ok) {
      notify(`iCloud actualizado (${res.count || 0} eventos)`);
    } else {
      notify(res?.error || "Error al sincronizar con iCloud");
    }
  };

  const handleExportIcs = async (openAfter = false) => {
    const res = await window.api?.exportIcs?.({ subjects, tasks, schedule, includeSchedule, openAfter });
    if (res?.ok) {
      notify(openAfter ? "Abriendo en tu calendario predeterminado..." : "Calendario .ics guardado");
    }
  };

  const handleGoogleImport = async () => {
    await window.api?.openGoogleImport?.({ subjects, tasks, schedule, includeSchedule });
    notify("Archivo .ics listo · Sube el archivo en Google Calendar");
  };

  const pill = { background: "var(--ac)", color: "var(--ink)" };
  const ghost = { color: "var(--mu)", border: "1px solid var(--ln)" };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-50" style={{ background: "rgba(0,0,0,.35)" }} onClick={onClose}>
      <div className="w-full max-w-lg max-h-full overflow-auto rounded-lg px-7 py-5 enter" style={{ background: "var(--bg)", border: "1px solid var(--ln)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="serif text-2xl">Configuración</h2>
          <button aria-label="Cerrar configuración" onClick={onClose} style={{ color: "var(--mu)" }}><X size={18} /></button>
        </div>

        <SectionTitle className="mb-3">Apariencia</SectionTitle>
        <div className="mb-5">
          <div className="text-xs mb-1.5" style={{ color: "var(--mu)" }}>Modo</div>
          <div className="flex gap-2 mb-3">
            {[["light", "Claro", Sun], ["dark", "Oscuro", Moon]].map(([k, label, Icon]) => (
              <button
                key={k}
                onClick={() => setMode(k)}
                className="hov flex items-center gap-2 text-sm px-4 py-1.5 rounded-full"
                style={{ border: `1px solid ${mode === k ? "var(--ac)" : "var(--ln)"}`, background: mode === k ? "color-mix(in srgb, var(--ac) 14%, transparent)" : "transparent" }}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
          <div className="text-xs mb-1.5" style={{ color: "var(--mu)" }}>Paleta de acento</div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ACCENTS).map(([k, v]) => (
              <button
                key={k}
                onClick={() => setAccent(k)}
                className="hov flex items-center gap-2.5 text-sm px-3 py-1.5 rounded-md text-left"
                style={{ border: `1px solid ${accent === k ? "var(--ac)" : "var(--ln)"}`, background: accent === k ? "color-mix(in srgb, var(--ac) 14%, transparent)" : "transparent" }}
              >
                <span className="rounded-full shrink-0" style={{ width: 12, height: 12, background: mode === "light" ? v.l : v.d }} />
                <span className="flex-1">{v.name}</span>
                {accent === k && <Check size={13} style={{ color: "var(--mu)" }} />}
              </button>
            ))}
          </div>
        </div>

        <SectionTitle className="mb-3">Tipografía</SectionTitle>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {Object.entries(FONTS).map(([k, v]) => (
            <button
              key={k}
              onClick={() => setFont(k)}
              className="hov flex flex-col items-start gap-0.5 px-3 py-2 rounded-md text-left"
              style={{ fontFamily: v.main, border: `1px solid ${font === k ? "var(--ac)" : "var(--ln)"}`, background: font === k ? "color-mix(in srgb, var(--ac) 14%, transparent)" : "transparent" }}
            >
              <span className="text-sm">{v.name}</span>
              <span className="text-xs" style={{ color: "var(--mu)" }}>{v.hint}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-2">
          <SectionTitle className="mb-0">Calendarios</SectionTitle>
          <button
            type="button"
            onClick={() => setShowCalHelp((v) => !v)}
            className="hov text-xs px-2.5 py-1 rounded-full"
            style={ghost}
          >
            {showCalHelp ? "Ocultar guía" : "¿Cómo funciona?"}
          </button>
        </div>

        {showCalHelp && (
          <div className="enter rounded-md p-3.5 mb-3 text-xs leading-relaxed space-y-1.5" style={{ background: "var(--sf)", border: "1px solid var(--ln)", color: "var(--mu)" }}>
            <div><strong style={{ color: "var(--tx)" }}>1. Carga inicial del curso (.ics):</strong> Úsalo una sola vez al empezar el cuatrimestre para volcar tu horario semanal (16 semanas) y tus entregas actuales. En iPhone, abre el archivo, pulsa <em>Compartir → Calendario → Añadir todos</em>.</div>
            <div><strong style={{ color: "var(--tx)" }}>2. iPhone automático (iCloud CalDAV):</strong> Entra en <em>account.apple.com → Inicio de sesión y seguridad → Contraseñas de aplicación</em>, crea una clave para esta app y vincúlala abajo. Cada examen nuevo se enviará solo a tu iPhone.</div>
            <div><strong style={{ color: "var(--tx)" }}>3. Google Calendar (1 clic):</strong> Pulsa el icono de calendario a la derecha de cualquier tarea en <em>Por hacer</em> para añadirla directamente sin contraseñas.</div>
          </div>
        )}

        <div style={{ borderTop: "1px solid var(--ln)" }}>
          <SettingsRow
            title="Google Calendar"
            hint="Pulsa el icono de calendario en cualquier entrega para añadirla al instante, o importa todo el curso."
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button onClick={handleGoogleImport} className="text-xs px-3 py-1.5 rounded-full" style={pill}>
                Importar todo en Google Calendar
              </button>
              <button
                onClick={() => {
                  const next = !cal.google;
                  setCal((c) => ({ ...c, google: next }));
                  notify(next ? "Envío rápido a Google activado" : "Envío rápido desactivado");
                }}
                className="hov text-xs px-3 py-1.5 rounded-full"
                style={ghost}
              >
                {cal.google ? "Acceso rápido activo" : "Activar acceso rápido"}
              </button>
            </div>
          </SettingsRow>

          <SettingsRow
            title="iCloud Calendar (CalDAV)"
            hint={cal.icloud ? `Vinculado con ${cal.icloud}. Las tareas pendientes se sincronizan con tu iPhone.` : "Introduce tu Apple ID y una contraseña de aplicación generada en account.apple.com."}
          >
            {cal.icloud ? (
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-1.5 text-xs" style={{ color: "var(--mu)" }}><Dot size={6} /> Sincronizado</span>
                <button disabled={busy} onClick={syncIcloudNow} className="hov text-xs px-3 py-1.5 rounded-full" style={ghost}>
                  {busy ? "Sincronizando..." : "Sincronizar ahora"}
                </button>
                <button disabled={busy} onClick={unlinkIcloud} className="hov text-xs px-3 py-1.5 rounded-full" style={ghost}>
                  Desvincular
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-end gap-3 text-sm">
                  <input className="inp flex-1 min-w-0" type="email" placeholder="Apple ID" aria-label="Apple ID" value={appleId} onChange={(e) => setAppleId(e.target.value)} />
                  <input className="inp flex-1 min-w-0" type="password" placeholder="Contraseña de aplicación" aria-label="Contraseña de aplicación CalDAV" value={appPass} onChange={(e) => setAppPass(e.target.value)} />
                  <button disabled={busy} onClick={linkIcloud} className="text-xs px-3 py-1.5 rounded-full shrink-0" style={pill}>
                    {busy ? "..." : "Vincular"}
                  </button>
                </div>
                {msg && <div className="text-xs mt-1.5" style={{ color: "var(--mu)" }}>{msg}</div>}
              </>
            )}
          </SettingsRow>

          <SettingsRow
            title="Archivo universal .ics (Apple Calendar, Outlook)"
            hint="Exporta tus entregas y clases en un archivo estándar compatible con cualquier calendario."
          >
            <label className="flex items-center gap-2 text-xs mb-2.5 cursor-pointer" style={{ color: "var(--mu)" }}>
              <input type="checkbox" checked={includeSchedule} onChange={(e) => setIncludeSchedule(e.target.checked)} style={{ accentColor: "var(--ac)" }} />
              Incluir también el horario semanal (16 semanas)
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <button onClick={() => handleExportIcs(true)} className="text-xs px-3 py-1.5 rounded-full" style={pill}>
                Abrir en app de calendario
              </button>
              <button onClick={() => handleExportIcs(false)} className="hov text-xs px-3 py-1.5 rounded-full" style={ghost}>
                Guardar archivo .ics
              </button>
            </div>
          </SettingsRow>
        </div>
        <p className="text-xs mt-3" style={{ color: "var(--mu)" }}>Tus apuntes y credenciales se almacenan cifrados únicamente en este equipo.</p>
      </div>
    </div>
  );
}

/* ───────── Modal: Horario semanal ───────── */
function ScheduleModal({ subjects, schedule, setSchedule, onClose }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ d: 0, s: subjects[0]?.id || "", h: "", r: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!subjects.some((s) => s.id === form.s)) {
      setForm((f) => ({ ...f, s: subjects[0]?.id || "" }));
    }
  }, [subjects, form.s]);

  const update = (id, patch) => setSchedule((sc) => sc.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id) => setSchedule((sc) => sc.filter((x) => x.id !== id));
  const add = () => {
    if (!subjects.length) return setMsg("Crea primero una asignatura en la portada.");
    if (!form.h.trim()) return setMsg("Indica el horario, por ejemplo 09:00 – 11:00.");
    setSchedule((sc) => [...sc, { id: `s${Date.now()}`, d: Number(form.d), s: form.s || subjects[0].id, h: form.h.trim(), r: form.r.trim() || "Aula por confirmar" }]);
    setForm({ ...form, h: "", r: "" });
    setMsg("");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-50" style={{ background: "rgba(0,0,0,.35)" }} onClick={onClose}>
      <div className="w-full max-w-5xl max-h-full overflow-auto rounded-lg p-8 enter" style={{ background: "var(--bg)", border: "1px solid var(--ln)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="serif text-2xl">Horario semanal</h2>
          <div className="flex items-center gap-4">
            {editing ? (
              <button onClick={() => setEditing(false)} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>
                Guardar cambios
              </button>
            ) : (
              <button onClick={() => setEditing(true)} className="hov text-xs px-3 py-1.5 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>
                Editar horario
              </button>
            )}
            <button aria-label="Cerrar horario" onClick={onClose} style={{ color: "var(--mu)" }}><X size={18} /></button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-5">
          {DAYS.map((d, i) => (
            <div key={d} className="min-w-0">
              <div className="text-sm mb-3 pb-2" style={{ color: "var(--mu)", borderBottom: "1px solid var(--ln)" }}>{d}</div>
              <div className="flex flex-col gap-4">
                {schedule
                  .filter((x) => x.d === i)
                  .sort((p, q) => p.h.localeCompare(q.h))
                  .map((x) =>
                    editing ? (
                      <div key={x.id} className="flex flex-col gap-1.5 pb-3" style={{ borderBottom: "1px solid var(--ln)" }}>
                        <div className="flex items-center gap-2">
                          <Dot o={getSubj(subjects, x.s).o} size={6} />
                          <select className="inp text-xs flex-1 min-w-0" aria-label="Asignatura del bloque" value={x.s} onChange={(e) => update(x.id, { s: e.target.value, n: undefined })}>
                            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                          <button aria-label="Eliminar bloque" onClick={() => remove(x.id)} style={{ color: "var(--mu)" }}><Trash2 size={13} /></button>
                        </div>
                        <input className="inp text-xs" aria-label="Nombre de la asignatura" value={blockName(subjects, x)} onChange={(e) => update(x.id, { n: e.target.value })} />
                        <input className="inp text-xs" aria-label="Horario" value={x.h} onChange={(e) => update(x.id, { h: e.target.value })} />
                        <input className="inp text-xs" aria-label="Aula" value={x.r} onChange={(e) => update(x.id, { r: e.target.value })} />
                      </div>
                    ) : (
                      <div key={x.id}>
                        <div className="flex items-center gap-2 text-sm"><Dot o={getSubj(subjects, x.s).o} size={6} />{blockName(subjects, x)}</div>
                        <div className="text-xs mt-1 pl-4" style={{ color: "var(--mu)" }}>{x.h}</div>
                        <div className="text-xs pl-4" style={{ color: "var(--mu)" }}>{x.r}</div>
                      </div>
                    )
                  )}
              </div>
            </div>
          ))}
        </div>

        {editing && (
          <div className="mt-8 pt-6" style={{ borderTop: "1px solid var(--ln)" }}>
            <div className="text-sm mb-3" style={{ color: "var(--mu)" }}>Añadir una clase</div>
            <div className="flex items-end gap-4 text-sm">
              <select className="inp" aria-label="Día" value={form.d} onChange={(e) => setForm({ ...form, d: e.target.value })}>
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
              <select className="inp flex-1 min-w-0" aria-label="Asignatura" value={form.s} onChange={(e) => setForm({ ...form, s: e.target.value })}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input className="inp w-36" placeholder="09:00 – 11:00" value={form.h} onChange={(e) => setForm({ ...form, h: e.target.value })} />
              <input className="inp w-32" placeholder="Aula" value={form.r} onChange={(e) => setForm({ ...form, r: e.target.value })} />
              <button onClick={add} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>
                <Plus size={13} /> Añadir clase
              </button>
            </div>
            <div className="text-xs h-4 mt-2" style={{ color: "var(--mu)" }}>{msg}</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────── Vista 1: General ───────── */
function TaskForm({ subjects, initial, submitLabel, onSubmit, onCancel }) {
  const [f, setF] = useState({
    t: initial?.t ?? "",
    s: initial?.s ?? subjects[0]?.id ?? "",
    d: initial?.d ?? "",
    color: HEX_RE.test(initial?.color ?? "") ? initial.color : "",
  });
  const submit = () => onSubmit({ t: f.t.trim(), s: f.s || subjects[0]?.id, d: f.d.trim(), color: f.color });
  const pick = (c) => setF((x) => ({ ...x, color: x.color.toLowerCase() === c.toLowerCase() ? "" : c }));

  return (
    <div className="enter flex flex-col gap-3 mb-4 p-3.5 rounded-lg text-sm" style={{ background: "var(--sf)", border: "1px solid var(--ln)" }}>
      <input
        autoFocus
        className="inp w-full"
        placeholder="Título (ej. Entrega práctica 4)"
        value={f.t}
        onChange={(e) => setF({ ...f, t: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") onCancel();
        }}
      />
      <div className="flex items-center gap-3">
        <select className="inp flex-1 min-w-0 text-xs" aria-label="Asignatura de la tarea" value={f.s} onChange={(e) => setF({ ...f, s: e.target.value })}>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input
          className="inp w-24 text-xs"
          placeholder="Fecha (15 dic)"
          value={f.d}
          onChange={(e) => setF({ ...f, d: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") onCancel();
          }}
        />
        <button onClick={submit} className="text-xs px-3 py-1.5 rounded-full shrink-0" style={{ background: "var(--ac)", color: "var(--ink)" }}>
          {submitLabel}
        </button>
        <button aria-label="Cancelar" onClick={onCancel} style={{ color: "var(--mu)" }}>
          <X size={14} />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs mr-1" style={{ color: "var(--mu)" }}>Color</span>
        {QUICK_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            title={c}
            onClick={() => pick(c)}
            className="rounded-full shrink-0"
            style={{ width: 18, height: 18, background: c, border: `2px solid ${f.color.toLowerCase() === c.toLowerCase() ? "var(--tx)" : "transparent"}` }}
          />
        ))}
        <input
          type="color"
          aria-label="Color libre"
          title="Color libre"
          value={HEX_RE.test(f.color) ? f.color : "#8B6B4E"}
          onChange={(e) => setF({ ...f, color: e.target.value })}
        />
        {f.color && (
          <button type="button" onClick={() => setF({ ...f, color: "" })} className="text-xs ml-1" style={{ color: "var(--mu)" }}>
            Quitar
          </button>
        )}
      </div>
    </div>
  );
}

function TaskRow({ t, subject, toggle, confirmId, setConfirmId, onDelete, onEdit, onSendToGoogle, isIcloudSynced }) {
  const color = HEX_RE.test(t.color ?? "") ? t.color : null;
  const cardStyle = color
    ? {
        border: `1px solid color-mix(in srgb, ${color} 35%, var(--ln))`,
        borderLeft: `3px solid ${color}`,
        background: `color-mix(in srgb, ${color} 10%, transparent)`,
        borderRadius: 8,
      }
    : { borderBottom: "1px solid var(--ln)" };
  return (
    <li className={`enter group flex items-center gap-3 ${color ? "px-3 py-2.5 mb-1.5" : "py-2.5"}`} style={cardStyle}>
      <button
        role="checkbox"
        aria-checked={t.done}
        aria-label={`Marcar «${t.t}»`}
        onClick={() => toggle(t.id)}
        className="flex items-center justify-center rounded-full shrink-0 transition-colors duration-500"
        style={{ width: 18, height: 18, border: "1px solid var(--mu)", background: t.done ? "var(--ac)" : "transparent", borderColor: t.done ? "var(--ac)" : "var(--mu)", color: "var(--ink)" }}
      >
        {t.done && <Check size={12} />}
      </button>
      <Dot o={subject.o} />
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm" style={{ textDecoration: t.done ? "line-through" : "none", textDecorationColor: "var(--mu)" }}>{t.t}</div>
        <div className="text-xs mt-0.5" style={{ color: "var(--mu)" }}>{subject.name}</div>
      </div>
      {t.d && <span className="text-xs shrink-0" style={{ color: "var(--mu)" }}>{t.d}</span>}
      {!t.done && (
        <button
          onClick={() => onSendToGoogle(t)}
          title={isIcloudSynced ? "Sincronizado con iCloud · Clic para abrir en Google Calendar" : "Añadir a Google Calendar"}
          aria-label={`Añadir «${t.t}» al calendario`}
          className="shrink-0 opacity-65 hover:opacity-100 transition-opacity"
          style={{ color: isIcloudSynced ? "var(--ac)" : "var(--mu)" }}
        >
          <CalendarCheck size={14} />
        </button>
      )}
      <button
        aria-label={`Editar «${t.t}»`}
        title="Editar tarea"
        onClick={() => onEdit(t.id)}
        className="shrink-0 opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
        style={{ color: "var(--mu)" }}
      >
        <Pencil size={13} />
      </button>
      <div className="flex justify-end shrink-0" style={{ width: confirmId === t.id ? 92 : 18 }}>
        {confirmId === t.id ? (
          <span className="enter flex items-center gap-1.5 text-xs" style={{ color: "var(--mu)" }}>
            ¿Borrar?
            <button onClick={() => onDelete(t.id)} className="hov px-1.5 rounded" style={{ color: "var(--tx)", border: "1px solid var(--ln)" }}>Sí</button>
            <button onClick={() => setConfirmId(null)} className="hov px-1.5 rounded" style={{ border: "1px solid var(--ln)" }}>No</button>
          </span>
        ) : (
          <button
            aria-label={`Eliminar «${t.t}»`}
            title="Eliminar tarea"
            onClick={() => setConfirmId(t.id)}
            className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
            style={{ color: "var(--mu)" }}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </li>
  );
}

/* Calendario mensual nativo: puntos de color por día y selección de día */
function MonthCalendar({ tasks, month, setMonth, selDay, setSelDay, todayKey }) {
  const { y, m } = month;
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = new Date(y, m + 1, 0).getDate();
  const byDay = {};
  tasks.forEach((t) => {
    const d = parseTaskDate(t.d);
    if (!d) return;
    const k = dayKey(d);
    if (!byDay[k]) byDay[k] = [];
    byDay[k].push(t);
  });
  const cells = [...Array.from({ length: lead }, () => null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const go = (delta) => {
    const d = new Date(y, m + delta, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
  };
  const goToday = () => {
    const n = new Date();
    setMonth({ y: n.getFullYear(), m: n.getMonth() });
    setSelDay(todayKey);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="serif text-lg capitalize">{MONTHS_LONG[m]} {y}</div>
        <div className="flex items-center gap-1.5">
          <button aria-label="Mes anterior" onClick={() => go(-1)} className="hov rounded-full p-1.5" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}><ChevronLeft size={14} /></button>
          <button onClick={goToday} className="hov text-xs px-2.5 py-1 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>Hoy</button>
          <button aria-label="Mes siguiente" onClick={() => go(1)} className="hov rounded-full p-1.5" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}><ChevronRight size={14} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEK_SHORT.map((w) => <div key={w} className="text-xs text-center" style={{ color: "var(--mu)" }}>{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day == null) return <div key={`b${i}`} />;
          const k = `${y}-${pad2(m + 1)}-${pad2(day)}`;
          const evs = byDay[k] ?? [];
          const isSel = selDay === k;
          const isToday = todayKey === k;
          return (
            <button
              key={k}
              onClick={() => setSelDay(k)}
              aria-label={`${day} de ${MONTHS_LONG[m]}${evs.length ? `, ${evs.length} eventos` : ""}`}
              aria-pressed={isSel}
              className="hov flex flex-col items-center justify-start gap-1 rounded-md py-1.5"
              style={{
                minHeight: 48,
                border: `1px solid ${isSel ? "var(--ac)" : isToday ? "color-mix(in srgb, var(--ac) 45%, var(--ln))" : "transparent"}`,
                background: isSel ? "color-mix(in srgb, var(--ac) 12%, transparent)" : "transparent",
              }}
            >
              <span className="text-xs" style={{ color: isToday || isSel ? "var(--tx)" : "var(--mu)" }}>{day}</span>
              <span className="flex flex-wrap justify-center gap-0.5 px-1">
                {evs.slice(0, 4).map((t) => (
                  <span key={t.id} className="inline-block rounded-full" style={{ width: 6, height: 6, background: HEX_RE.test(t.color ?? "") ? t.color : "var(--ac)", opacity: t.done ? 0.35 : 1 }} />
                ))}
                {evs.length > 4 && <span style={{ fontSize: 9, lineHeight: "6px", color: "var(--mu)" }}>+</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function General({ subjects, onAddSubject, onDeleteSubject, tasks, setTasks, files, evals, openSubject, onSendTaskToGoogle, cal, notify }) {
  const [addingSubj, setAddingSubj] = useState(false);
  const [newSubjName, setNewSubjName] = useState("");
  const [newSubjShade, setNewSubjShade] = useState(1);
  const [confirmSubjDel, setConfirmSubjDel] = useState(null);

  const [addingTask, setAddingTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [confirmTaskDel, setConfirmTaskDel] = useState(null);
  const [viewMode, setViewMode] = useState("lista");
  const [showPast, setShowPast] = useState(false);
  const [calMonth, setCalMonth] = useState(() => {
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() };
  });
  const [selDay, setSelDay] = useState(() => dayKey(new Date()));

  const handleCreateSubject = () => {
    const clean = newSubjName.trim();
    if (!clean) return notify("Escribe el nombre de la asignatura.");
    onAddSubject(clean, newSubjShade);
    setNewSubjName("");
    setNewSubjShade(1);
    setAddingSubj(false);
  };

  const handleCreateTask = (v) => {
    if (!subjects.length) return notify("Crea primero una asignatura.");
    if (!v.t) return notify("Escribe el título de la entrega o examen.");
    setTasks((ts) => [
      { id: Date.now(), s: v.s || subjects[0].id, t: v.t, d: v.d, done: false, ...(v.color ? { color: v.color } : {}) },
      ...ts,
    ]);
    setAddingTask(false);
  };

  const handleEditTask = (id, v) => {
    if (!v.t) return notify("El título no puede estar vacío.");
    setTasks((ts) => ts.map((x) => (x.id === id ? { ...x, t: v.t, s: v.s || x.s, d: v.d, color: v.color || undefined } : x)));
    setEditingTask(null);
  };

  const toggle = (id) => setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const deleteTask = (id) => {
    setTasks((t) => t.filter((x) => x.id !== id));
    setConfirmTaskDel(null);
  };

  // Orden cronológico: lo más cercano arriba; lo ya pasado y sin hacer, en "Eventos pasados"
  const now0 = new Date();
  const today0 = new Date(now0.getFullYear(), now0.getMonth(), now0.getDate()).getTime();
  const todayKey = dayKey(now0);
  const pendingAll = tasks.filter((t) => !t.done);
  const upcoming = pendingAll.filter((t) => timeOf(t) == null || timeOf(t) >= today0).sort(byDateAsc);
  const past = pendingAll.filter((t) => timeOf(t) != null && timeOf(t) < today0).sort((a, b) => byDateAsc(b, a));
  const done = tasks.filter((t) => t.done).sort(byDateAsc);

  const dayTasks = tasks.filter((t) => {
    const d = parseTaskDate(t.d);
    return d && dayKey(d) === selDay;
  });
  const [sy, sm, sd] = selDay.split("-").map(Number);
  const selLabel = new Date(sy, sm - 1, sd).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

  const renderRow = (t) =>
    editingTask === t.id ? (
      <li key={t.id}>
        <TaskForm subjects={subjects} initial={t} submitLabel="Guardar" onSubmit={(v) => handleEditTask(t.id, v)} onCancel={() => setEditingTask(null)} />
      </li>
    ) : (
      <TaskRow
        key={t.id}
        t={t}
        subject={getSubj(subjects, t.s)}
        toggle={toggle}
        confirmId={confirmTaskDel}
        setConfirmId={setConfirmTaskDel}
        onDelete={deleteTask}
        onEdit={(id) => {
          setAddingTask(false);
          setEditingTask(id);
        }}
        onSendToGoogle={onSendTaskToGoogle}
        isIcloudSynced={!t.done && Boolean(cal.icloud)}
      />
    );

  return (
    <main className="max-w-5xl mx-auto px-8 pt-8 pb-8">
      <Section
        title="Asignaturas"
        className="mb-8"
        action={
          !addingSubj && (
            <button
              onClick={() => setAddingSubj(true)}
              className="hov flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
              style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}
            >
              <Plus size={13} /> Nueva asignatura
            </button>
          )
        }
      >
        {addingSubj && (
          <div className="enter flex items-center gap-4 mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "var(--sf)", border: "1px solid var(--ln)" }}>
            <input
              autoFocus
              className="inp flex-1"
              placeholder="Nombre de la asignatura (ej. Física)"
              value={newSubjName}
              onChange={(e) => setNewSubjName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateSubject();
                if (e.key === "Escape") setAddingSubj(false);
              }}
            />
            <div className="flex items-center gap-2" title="Tono del indicador">
              {SHADES.map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-label={`Tono ${Math.round(o * 100)}%`}
                  onClick={() => setNewSubjShade(o)}
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 18, height: 18, border: `1px solid ${newSubjShade === o ? "var(--ac)" : "transparent"}` }}
                >
                  <Dot o={o} size={9} />
                </button>
              ))}
            </div>
            <button onClick={handleCreateSubject} className="text-xs px-3.5 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>
              Añadir
            </button>
            <button aria-label="Cancelar" onClick={() => setAddingSubj(false)} style={{ color: "var(--mu)" }}>
              <X size={15} />
            </button>
          </div>
        )}

        {subjects.length ? (
          <ul className="grid grid-cols-3 gap-4">
            {subjects.map((s) => {
              const subEvals = evals[s.id] || [];
              const subFiles = files[s.id] || [];
              const ev = subEvals.filter((e) => e.g != null);
              const W = ev.reduce((x, e) => x + e.w, 0);
              const cur = W ? ev.reduce((x, e) => x + e.g * e.w, 0) / W : null;
              const cardState = cur == null ? "st-neutral" : cur >= 5 ? "st-ok" : "st-bad";
              const isConfirming = confirmSubjDel === s.id;

              return (
                <li key={s.id} className="min-w-0 relative group">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !isConfirming && openSubject(s.id)}
                    onKeyDown={(e) => {
                      if (!isConfirming && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        openSubject(s.id);
                      }
                    }}
                    className={`subj-card ${cardState} w-full text-left rounded-lg px-4 py-3.5 cursor-pointer`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Dot o={s.o} size={9} />
                        <span className="serif text-base truncate">{s.name}</span>
                      </div>
                      <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                        {isConfirming ? (
                          <span className="enter flex items-center gap-1.5 text-xs" style={{ color: "var(--mu)" }}>
                            ¿Eliminar?
                            <button
                              onClick={() => {
                                setConfirmSubjDel(null);
                                onDeleteSubject(s.id);
                              }}
                              className="hov px-1.5 rounded"
                              style={{ color: "var(--tx)", border: "1px solid var(--ln)" }}
                            >
                              Sí
                            </button>
                            <button onClick={() => setConfirmSubjDel(null)} className="hov px-1.5 rounded" style={{ border: "1px solid var(--ln)" }}>
                              No
                            </button>
                          </span>
                        ) : (
                          <button
                            aria-label={`Eliminar asignatura ${s.name}`}
                            title="Eliminar asignatura"
                            onClick={() => setConfirmSubjDel(s.id)}
                            className="opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity p-0.5"
                            style={{ color: "var(--mu)" }}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="text-xs" style={{ color: "var(--mu)", paddingLeft: 19 }}>
                      {subFiles.length} apuntes · {cur != null ? `media ${fmt(cur, 1)}` : "sin notas aún"}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm" style={{ color: "var(--mu)" }}>Aún no tienes asignaturas. Pulsa «Nueva asignatura» para empezar.</p>
        )}
      </Section>

      <div className="grid grid-cols-2 gap-14">
        <Section
          title={viewMode === "calendario" ? "Calendario" : "Por hacer"}
          action={
            <div className="flex items-center gap-2">
              <div className="flex rounded-full overflow-hidden text-xs" role="group" aria-label="Vista de eventos" style={{ border: "1px solid var(--ln)" }}>
                {[["lista", "Lista"], ["calendario", "Calendario"]].map(([k, label]) => (
                  <button
                    key={k}
                    aria-pressed={viewMode === k}
                    onClick={() => setViewMode(k)}
                    className="px-3 py-1"
                    style={{ background: viewMode === k ? "color-mix(in srgb, var(--ac) 16%, transparent)" : "transparent", color: viewMode === k ? "var(--tx)" : "var(--mu)" }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {!addingTask && subjects.length > 0 && (
                <button
                  onClick={() => {
                    setEditingTask(null);
                    setAddingTask(true);
                  }}
                  className="hov flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                  style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}
                >
                  <Plus size={13} /> Nueva tarea
                </button>
              )}
            </div>
          }
        >
          {addingTask && (
            <TaskForm subjects={subjects} submitLabel="Añadir" onSubmit={handleCreateTask} onCancel={() => setAddingTask(false)} />
          )}

          {viewMode === "calendario" ? (
            <>
              <MonthCalendar tasks={tasks} month={calMonth} setMonth={setCalMonth} selDay={selDay} setSelDay={setSelDay} todayKey={todayKey} />
              <div className="mt-6">
                <div className="text-xs mb-2 capitalize" style={{ color: "var(--mu)" }}>{selLabel}</div>
                {dayTasks.length ? (
                  <ul>{dayTasks.map(renderRow)}</ul>
                ) : (
                  <p className="text-sm" style={{ color: "var(--mu)" }}>Sin eventos este día.</p>
                )}
              </div>
            </>
          ) : (
            <>
              {upcoming.length ? (
                <ul>{upcoming.map(renderRow)}</ul>
              ) : (
                <p className="text-sm" style={{ color: "var(--mu)" }}>
                  {past.length ? "No tienes eventos próximos." : "No queda nada pendiente. Puedes descansar."}
                </p>
              )}

              {past.length > 0 && (
                <div className="mt-6" style={{ borderTop: "1px solid var(--ln)" }}>
                  <button
                    type="button"
                    aria-expanded={showPast}
                    onClick={() => setShowPast((v) => !v)}
                    className="flex items-center gap-2 w-full py-3 text-sm text-left"
                  >
                    {showPast ? <ChevronDown size={14} style={{ color: "var(--mu)" }} /> : <ChevronRight size={14} style={{ color: "var(--mu)" }} />}
                    <span className="flex-1">Eventos pasados</span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>{past.length}</span>
                  </button>
                  {showPast && <ul className="enter" style={{ opacity: 0.75 }}>{past.map(renderRow)}</ul>}
                </div>
              )}
            </>
          )}
        </Section>

        <Section title="Ya hecho" muted>
          {done.length ? (
            <ul>{done.map(renderRow)}</ul>
          ) : (
            <p className="text-sm" style={{ color: "var(--mu)" }}>Aquí aparecerá lo que vayas completando.</p>
          )}
        </Section>
      </div>
    </main>
  );
}

/* ───────── Vista 2: Asignatura ───────── */
function SubjectView({ s, files, setFiles, evals, setEvals, lastSeen, setLastSeen, onUpdateSubject, notify, focus, setFocus, dim, trans }) {
  const [flash, setFlash] = useState(null);
  const [over, setOver] = useState(false);
  const [sim, setSim] = useState({});
  const [target, setTarget] = useState("5");
  const [form, setForm] = useState({ n: "", w: "", g: "" });
  const [msg, setMsg] = useState("");
  const [pillOpen, setPillOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const [confirmFileDel, setConfirmFileDel] = useState(null);
  const [uploadCat, setUploadCat] = useState("Teoría");
  const [openCats, setOpenCats] = useState({ "Teoría": true, "Práctica": false, "Examen": false });
  const [showProf, setShowProf] = useState(false);

  useEffect(() => {
    if (!lastSeen) return;
    setFlash(lastSeen);
    const t = setTimeout(() => setFlash(null), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, []);

  // droppedFiles: FileList del evento drop (o null para abrir el selector de archivos)
  const importToVault = async (droppedFiles = null) => {
    if (!window.api?.importFiles) {
      return notify("El motor de archivos local no está disponible.");
    }
    let paths = null;
    if (droppedFiles) {
      // Electron 44: file.path no existe; la ruta se obtiene en el preload con webUtils.getPathForFile
      paths = Array.from(droppedFiles)
        .map((file) => window.api?.getPathForFile?.(file))
        .filter(Boolean);
      if (paths.length === 0) return notify("No se pudo leer la ruta del archivo soltado.");
    }
    const imported = await window.api.importFiles(s.id, paths);
    if (!imported || imported.length === 0) return;

    setFiles((fs) => [
      ...fs,
      ...imported.map((item) => ({
        id: item.id,
        n: item.name,
        c: uploadCat,
        categoria: uploadCat,
        path: item.path,
      })),
    ]);
    setOpenCats((o) => ({ ...o, [uploadCat]: true }));
    notify(imported.length === 1 ? "Apunte guardado en la bóveda" : `${imported.length} apuntes guardados en la bóveda`);
  };

  const setCat = (id, cat) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, categoria: cat, c: cat } : f)));

  const grouped = CATS.reduce((acc, c) => ({ ...acc, [c]: files.filter((f) => catOf(f) === c) }), {});

  const openFile = async (f) => {
    setLastSeen(f.id);
    if (!f.path) {
      return notify("Archivo de ejemplo: añade un archivo real para abrirlo en tu equipo.");
    }
    const res = await window.api?.openFile?.(f.path);
    if (res && !res.ok) {
      notify(res.error || "No se pudo abrir el archivo.");
    } else {
      notify("Abriendo en aplicación predeterminada...");
    }
  };

  const removeFile = async (f) => {
    if (f.path && window.api?.deleteFile) {
      const res = await window.api.deleteFile(f.path);
      if (!res.ok) {
        setConfirmFileDel(null);
        if (res.reason === "IN_USE") {
          return notify("El archivo está abierto en otro programa. Ciérralo antes de eliminarlo.");
        }
        return notify(res.error || "No se pudo eliminar el archivo.");
      }
    }
    setFiles((fs) => fs.filter((item) => item.id !== f.id));
    setConfirmFileDel(null);
  };

  // Cálculos de notas
  const T = evals.reduce((x, e) => x + e.w, 0);
  const known = evals.filter((e) => e.g != null);
  const pend = evals.filter((e) => e.g == null);
  const W = known.reduce((x, e) => x + e.w, 0);
  const P = pend.reduce((x, e) => x + e.w, 0);
  const sumKnown = known.reduce((x, e) => x + e.g * e.w, 0);
  const cur = W ? sumKnown / W : null;
  const simVal = (id) => (sim[id] === undefined ? 5 : sim[id]);
  const final = T ? (sumKnown + pend.reduce((x, e) => x + simVal(e.id) * e.w, 0)) / T : null;
  const tg = parseFloat(String(target).replace(",", "."));
  const need = P > 0 && !isNaN(tg) ? (tg * T - sumKnown) / P : null;

  const setGrade = (id, v) => {
    const g = v === "" ? null : Math.max(0, Math.min(10, parseFloat(v)));
    setEvals((es) => es.map((e) => (e.id === id ? { ...e, g: isNaN(g) ? null : g } : e)));
  };
  const addEval = () => {
    const w = parseFloat(form.w);
    if (!form.n.trim() || isNaN(w) || w <= 0) return setMsg("Escribe un nombre y un peso mayor que 0.");
    if (T + w > 100) return setMsg(`Solo quedan ${fmt(100 - T, 0)}% por repartir.`);
    const g = form.g === "" ? null : Math.max(0, Math.min(10, parseFloat(form.g)));
    setEvals((es) => [...es, { id: `x${Date.now()}`, n: form.n.trim(), w, g: isNaN(g) ? null : g }]);
    setForm({ n: "", w: "", g: "" });
    setMsg("");
  };
  const removeEval = (id) => {
    setEvals((es) => es.filter((e) => e.id !== id));
    setSim((sm) => {
      const { [id]: _omit, ...rest } = sm;
      return rest;
    });
    setConfirmDel(null);
    setMsg("");
  };

  return (
    <main className="max-w-6xl mx-auto px-8 pt-14 pb-24">
      <h1 className={`serif text-3xl mb-12 flex items-center gap-3 ${trans}`} style={{ fontWeight: 400, ...dim }}>
        <Dot o={s.o} size={10} /> {s.name}
        <button
          type="button"
          aria-label="Ficha del profesor"
          title="Ficha del profesor"
          onClick={() => setShowProf(true)}
          className="hov rounded-full p-1.5 opacity-50 hover:opacity-100 transition-opacity"
          style={{ color: "var(--mu)", border: "1px solid transparent" }}
        >
          <User size={15} />
        </button>
      </h1>
      <div className="grid gap-16" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)" }}>
        {/* Columna izquierda: bóveda local */}
        <section>
          <div className={trans} style={dim}><SectionTitle>Apuntes</SectionTitle></div>
          <div className={`flex flex-wrap items-center gap-2 mb-3 text-xs ${trans}`} style={{ ...dim, color: "var(--mu)" }}>
            <span>Subir como</span>
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setUploadCat(c)}
                className="hov px-2.5 py-1 rounded-full"
                style={{
                  border: `1px solid ${uploadCat === c ? "var(--ac)" : "var(--ln)"}`,
                  background: uploadCat === c ? "color-mix(in srgb, var(--ac) 14%, transparent)" : "transparent",
                  color: uploadCat === c ? "var(--tx)" : "var(--mu)",
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div
            className={`hov rounded-lg flex items-center justify-center gap-2 text-sm py-6 mb-6 cursor-pointer ${trans}`}
            style={{ ...dim, border: `1px dashed ${over ? "var(--ac)" : "var(--ln)"}`, color: "var(--mu)", background: over ? "color-mix(in srgb, var(--ac) 8%, transparent)" : undefined }}
            onClick={() => importToVault(null)}
            onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setOver(true); }}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"; setOver(true); }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (e.currentTarget.contains(e.relatedTarget)) return;
              setOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOver(false);
              importToVault(e.dataTransfer.files);
            }}
          >
            <UploadCloud size={16} /> Arrastra aquí tus apuntes o pulsa para añadirlos
          </div>

          <div data-lit className="mb-10">
            {CATS.map((cat) => {
              const list = grouped[cat] ?? [];
              const open = openCats[cat] ?? false;
              return (
                <div key={cat} style={{ borderBottom: "1px solid var(--ln)" }}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenCats((o) => ({ ...o, [cat]: !(o[cat] ?? false) }))}
                    className="flex items-center gap-2 w-full py-3 text-sm text-left"
                  >
                    {open ? <ChevronDown size={14} style={{ color: "var(--mu)" }} /> : <ChevronRight size={14} style={{ color: "var(--mu)" }} />}
                    <span className="flex-1">{cat}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>{list.length}</span>
                  </button>
                  {open && (
                    list.length ? (
                      <ul className="enter">
                        {list.map((f) => (
                          <li key={f.id} className={`flex items-center gap-3 px-2 -mx-2 rounded ${flash === f.id ? "flash" : ""}`} style={{ borderTop: "1px solid var(--ln)" }}>
                            <button onClick={() => openFile(f)} className="flex items-center gap-3 flex-1 min-w-0 py-3 text-left">
                              <FileText size={16} style={{ color: f.path ? "var(--ac)" : "var(--mu)" }} />
                              <span className="truncate">{f.n}</span>
                            </button>
                            <select
                              aria-label={`Categoría de ${f.n}`}
                              title="Cambiar categoría"
                              value={catOf(f)}
                              onChange={(e) => setCat(f.id, e.target.value)}
                              className="inp text-xs shrink-0"
                              style={{ width: 84, color: "var(--mu)" }}
                            >
                              {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <div className="flex justify-end shrink-0" style={{ width: confirmFileDel === f.id ? 96 : 20 }}>
                              {confirmFileDel === f.id ? (
                                <span className="enter flex items-center gap-1.5 text-xs" style={{ color: "var(--mu)" }}>
                                  ¿Borrar?
                                  <button onClick={() => removeFile(f)} className="hov px-1.5 rounded" style={{ color: "var(--tx)", border: "1px solid var(--ln)" }}>Sí</button>
                                  <button onClick={() => setConfirmFileDel(null)} className="hov px-1.5 rounded" style={{ border: "1px solid var(--ln)" }}>No</button>
                                </span>
                              ) : (
                                <button aria-label={`Eliminar ${f.n}`} title="Eliminar apunte" onClick={() => setConfirmFileDel(f.id)} className="opacity-40 hover:opacity-100" style={{ color: "var(--mu)" }}>
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="enter text-xs pb-3 pl-6" style={{ color: "var(--mu)" }}>Sin archivos en esta categoría.</p>
                    )
                  )}
                </div>
              );
            })}
          </div>

          <NotesPanel s={s} onUpdateSubject={onUpdateSubject} trans={trans} dim={dim} />
        </section>

        {/* Columna derecha: evaluación */}
        <section className={trans} style={dim}>
          <SectionTitle>Evaluación</SectionTitle>
          <div className="mb-8">
            <div className="text-xs mb-1" style={{ color: "var(--mu)" }}>Media actual ponderada{W ? ` · sobre el ${fmt(W, 0)}% evaluado` : ""}</div>
            <div className="serif text-5xl" style={{ fontWeight: 400 }}>{cur != null ? fmt(cur) : "—"}</div>
            <div className="mt-4 h-[3px] rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--ac) 18%, var(--ln))" }}>
              <div className="h-full transition-all duration-700" style={{ width: `${Math.min(100, W)}%`, background: "var(--ac)" }} />
            </div>
          </div>

          <ul className="mb-4">
            {evals.map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-3" style={{ borderBottom: "1px solid var(--ln)" }}>
                <span className="flex-1 truncate">{e.n}</span>
                <span className="text-sm w-12 text-right" style={{ color: "var(--mu)" }}>{fmt(e.w, 0)}%</span>
                <input
                  type="number" min="0" max="10" step="0.1" placeholder="pendiente"
                  aria-label={`Nota de ${e.n}`}
                  className="inp w-20 text-right text-sm"
                  value={e.g ?? ""}
                  onChange={(ev) => setGrade(e.id, ev.target.value)}
                />
                <div className="flex justify-end shrink-0" style={{ width: 92 }}>
                  {confirmDel === e.id ? (
                    <span className="enter flex items-center gap-2 text-xs" style={{ color: "var(--mu)" }}>
                      ¿Eliminar?
                      <button onClick={() => removeEval(e.id)} className="hov px-1.5 rounded" style={{ color: "var(--tx)", border: "1px solid var(--ln)" }}>Sí</button>
                      <button onClick={() => setConfirmDel(null)} className="hov px-1.5 rounded" style={{ border: "1px solid var(--ln)" }}>No</button>
                    </span>
                  ) : (
                    <button aria-label={`Eliminar ${e.n}`} title="Eliminar prueba" onClick={() => setConfirmDel(e.id)} className="opacity-50 hover:opacity-100" style={{ color: "var(--mu)" }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-end gap-3 mb-2 text-sm">
            <input className="inp flex-1" placeholder="Nueva prueba" value={form.n} onChange={(e) => setForm({ ...form, n: e.target.value })} />
            <input className="inp w-14" type="number" placeholder="Peso %" value={form.w} onChange={(e) => setForm({ ...form, w: e.target.value })} />
            <input className="inp w-16" type="number" step="0.1" placeholder="Nota" value={form.g} onChange={(e) => setForm({ ...form, g: e.target.value })} />
            <button onClick={addEval} aria-label="Añadir prueba" className="rounded-full p-1.5" style={{ background: "var(--ac)", color: "var(--ink)" }}><Plus size={14} /></button>
          </div>
          <div className="text-xs h-4 mb-10" style={{ color: "var(--mu)" }}>{msg || `Repartido: ${fmt(T, 0)}% de 100%`}</div>

          {/* Simulador */}
          <h3 className="serif text-xl mb-1" style={{ fontWeight: 400 }}>¿Qué pasa si...?</h3>
          <p className="text-sm mb-6" style={{ color: "var(--mu)" }}>Mueve las notas hipotéticas de lo que aún no has hecho.</p>
          {pend.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--mu)" }}>No hay pruebas pendientes que simular.</p>
          ) : (
            <>
              <ul className="flex flex-col gap-5 mb-8">
                {pend.map((e) => (
                  <li key={e.id}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>{e.n} <span style={{ color: "var(--mu)" }}>· {fmt(e.w, 0)}%</span></span>
                      <input
                        type="number" min="0" max="10" step="0.1" aria-label={`Nota hipotética de ${e.n}`}
                        className="inp w-14 text-right"
                        value={simVal(e.id)}
                        onChange={(ev) => setSim({ ...sim, [e.id]: ev.target.value === "" ? 0 : Math.max(0, Math.min(10, parseFloat(ev.target.value))) })}
                      />
                    </div>
                    <input type="range" min="0" max="10" step="0.1" value={simVal(e.id)} onChange={(ev) => setSim({ ...sim, [e.id]: parseFloat(ev.target.value) })} />
                  </li>
                ))}
              </ul>
              <div className="rounded-lg p-5" style={{ background: "color-mix(in srgb, var(--ac) 8%, var(--sf))", border: "1px solid color-mix(in srgb, var(--ac) 22%, transparent)" }}>
                <div className="text-xs mb-1" style={{ color: "var(--mu)" }}>Media final con estas notas</div>
                <div className="serif text-3xl mb-1" style={{ fontWeight: 400 }}>{final != null ? fmt(final) : "—"}</div>
                {T < 100 && <div className="text-xs" style={{ color: "var(--mu)" }}>Calculada sobre el {fmt(T, 0)}% definido hasta ahora.</div>}
                <div className="flex items-center gap-3 mt-5 text-sm">
                  <span>Nota objetivo</span>
                  <input className="inp w-12 text-center" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Nota objetivo" />
                  <button className="hov text-xs px-2.5 py-1 rounded-full" style={{ border: "1px solid var(--ln)", color: "var(--mu)" }} onClick={() => setTarget("5")}>Aprobar (5,0)</button>
                </div>
                <p className="text-sm mt-3" style={{ color: "var(--mu)" }}>
                  {need == null ? "Escribe una nota objetivo." : need <= 0 ? "Ya tienes esa nota asegurada con lo que llevas." : need > 10 ? `Haría falta un ${fmt(need, 1)} de media en lo pendiente, así que con estas pruebas no se alcanza. Quizá valga la pena apuntar a una nota algo menor.` : `Necesitas una media de ${fmt(need, 2)} en lo que queda por evaluar (${fmt(P, 0)}%).`}
                </p>
              </div>
            </>
          )}
        </section>
      </div>

      {showProf && <ProfessorModal s={s} onUpdateSubject={onUpdateSubject} notify={notify} onClose={() => setShowProf(false)} />}

      {/* Píldora de enfoque */}
      {focus ? (
        <FocusLine key={focus} mins={focus} onEnd={() => setFocus(null)} />
      ) : (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-6 flex items-center rounded-full text-sm overflow-hidden" style={{ background: "var(--sf)", border: "1px solid var(--ln)" }}>
          <button onClick={() => setPillOpen(!pillOpen)} className="px-5 py-2.5" style={{ color: "var(--mu)" }}>Elige enfocarte</button>
          {pillOpen && [25, 45, 60].map((n) => (
            <button key={n} onClick={() => { setPillOpen(false); setFocus(n); }} className="enter px-4 py-2.5" style={{ borderLeft: "1px solid var(--ln)" }}>
              {n} min
            </button>
          ))}
        </div>
      )}
    </main>
  );
}

/* ───────── Modal: Mini tutorial ───────── */
const TUTORIAL_STEPS = [
  {
    title: "Tus asignaturas y apuntes",
    text: "Crea tus asignaturas en la portada y ábrelas en pestañas. Dentro, arrastra tus apuntes a la zona de subida, clasifícalos en Teoría, Práctica o Examen y usa las notas rápidas para dudas. El icono de persona guarda la ficha de tu profesor.",
  },
  {
    title: "Notas y media",
    text: "Apunta la nota de cada prueba con su peso. La tarjeta de la asignatura se tiñe de verde si vas aprobando y de rojo si no, y el simulador «¿Qué pasa si...?» te dice qué nota necesitas para llegar a tu objetivo.",
  },
  {
    title: "Eventos y calendario",
    text: "Añade entregas y exámenes con fecha y color. Se ordenan del más cercano al más lejano y los pasados quedan abajo. Cambia entre Lista y Calendario, y en Configuración elige tipografía y sincroniza con Google, iCloud o un archivo .ics.",
  },
];

function TutorialModal({ onClose, onClearSample }) {
  const [step, setStep] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const k = (e) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const last = step === TUTORIAL_STEPS.length - 1;
  const cur = TUTORIAL_STEPS[step];

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-50" style={{ background: "rgba(0,0,0,.35)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-lg px-7 py-6 enter" style={{ background: "var(--bg)", border: "1px solid var(--ln)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <span className="text-xs" style={{ color: "var(--mu)" }}>Paso {step + 1} de {TUTORIAL_STEPS.length}</span>
          <button aria-label="Cerrar tutorial" onClick={onClose} style={{ color: "var(--mu)" }}><X size={18} /></button>
        </div>
        <h2 className="serif text-2xl mb-3">{cur.title}</h2>
        <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--mu)" }}>{cur.text}</p>

        <div className="flex items-center gap-1.5 mb-6">
          {TUTORIAL_STEPS.map((_, i) => (
            <span key={i} className="rounded-full" style={{ width: 6, height: 6, background: "var(--ac)", opacity: i === step ? 1 : 0.25 }} />
          ))}
        </div>

        {last && (
          <div className="mb-5">
            {confirming ? (
              <div className="enter rounded-md p-3.5 text-xs leading-relaxed" style={{ background: "var(--sf)", border: "1px solid var(--ln)", color: "var(--mu)" }}>
                Se borrarán las asignaturas, tareas, apuntes, pruebas y horarios de ejemplo. Lo que hayas añadido tú se conserva. ¿Seguro?
                <div className="flex items-center gap-2 mt-3">
                  <button onClick={onClearSample} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>Sí, borrar</button>
                  <button onClick={() => setConfirming(false)} className="hov text-xs px-3 py-1.5 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>Cancelar</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setConfirming(true)} className="hov flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>
                <Trash2 size={12} /> Borrar datos de ejemplo
              </button>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setConfirming(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0}
            className="hov text-xs px-3.5 py-1.5 rounded-full"
            style={{ color: "var(--mu)", border: "1px solid var(--ln)", opacity: step === 0 ? 0.35 : 1 }}
          >
            Anterior
          </button>
          {last ? (
            <button onClick={onClose} className="text-xs px-4 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>Empezar</button>
          ) : (
            <button onClick={() => setStep((s) => s + 1)} className="text-xs px-4 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>Siguiente</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── Notas al vuelo y Dudas (autoguardado con debounce) ───────── */
function NotesPanel({ s, onUpdateSubject, trans, dim }) {
  const [tab, setTab] = useState("notas");
  const [draft, setDraft] = useState({ notas: s?.notasRapidas ?? "", dudas: s?.dudas ?? "" });
  const [status, setStatus] = useState("");
  const timer = useRef(null);
  const pending = useRef(null);
  const saveRef = useRef(onUpdateSubject);
  saveRef.current = onUpdateSubject;

  const flush = () => {
    clearTimeout(timer.current);
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    saveRef.current?.(s.id, { notasRapidas: p.notas, dudas: p.dudas });
    setStatus("Guardado");
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;

  // Al cambiar de asignatura o cerrar la pestaña, no se pierde lo último escrito
  useEffect(() => () => flushRef.current(), []);

  const change = (key, value) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    pending.current = next;
    setStatus("Escribiendo…");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flushRef.current(), 700);
  };

  const tabs = [["notas", "Notas al vuelo"], ["dudas", "Dudas"]];

  return (
    <div className={trans} style={dim}>
      <SectionTitle>Notas</SectionTitle>
      <div className="flex items-center gap-2 mb-3 text-xs">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className="hov px-3 py-1 rounded-full"
            style={{
              border: `1px solid ${tab === k ? "var(--ac)" : "var(--ln)"}`,
              background: tab === k ? "color-mix(in srgb, var(--ac) 14%, transparent)" : "transparent",
              color: tab === k ? "var(--tx)" : "var(--mu)",
            }}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto" style={{ color: "var(--mu)" }}>{status}</span>
      </div>
      <textarea
        key={tab}
        className="ta"
        aria-label={tab === "notas" ? "Notas al vuelo" : "Dudas"}
        placeholder={tab === "notas" ? "Ideas, fórmulas, recordatorios rápidos..." : "Preguntas para el profesor o para revisar después..."}
        value={tab === "notas" ? draft.notas : draft.dudas}
        onChange={(e) => change(tab, e.target.value)}
      />
    </div>
  );
}

/* ───────── Modal: Ficha del profesor ───────── */
function ProfessorModal({ s, onUpdateSubject, notify, onClose }) {
  const [form, setForm] = useState({
    nombre: s?.profesor?.nombre ?? "",
    correo: s?.profesor?.correo ?? "",
    despacho: s?.profesor?.despacho ?? "",
  });
  const formRef = useRef(form);
  formRef.current = form;

  const commit = () => {
    const f = formRef.current;
    const clean = { nombre: f.nombre.trim(), correo: f.correo.trim(), despacho: f.despacho.trim() };
    const prev = s?.profesor ?? {};
    if (clean.nombre === (prev.nombre ?? "") && clean.correo === (prev.correo ?? "") && clean.despacho === (prev.despacho ?? "")) return;
    onUpdateSubject?.(s.id, { profesor: clean });
  };
  const close = () => {
    commit();
    onClose();
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const k = (e) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const copyMail = async () => {
    const mail = form.correo.trim();
    if (!mail) return notify("Añade primero un correo.");
    try {
      await navigator.clipboard.writeText(mail);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = mail;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    notify("Correo copiado");
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-50" style={{ background: "rgba(0,0,0,.35)" }} onClick={close}>
      <div className="w-full max-w-sm rounded-lg px-7 py-5 enter" style={{ background: "var(--bg)", border: "1px solid var(--ln)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="serif text-xl">Ficha del profesor</h2>
          <button aria-label="Cerrar ficha" onClick={close} style={{ color: "var(--mu)" }}><X size={18} /></button>
        </div>
        <div className="text-xs mb-4" style={{ color: "var(--mu)" }}>{s.name}</div>
        <div className="flex flex-col gap-4 text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: "var(--mu)" }}>Nombre</span>
            <input autoFocus className="inp" value={form.nombre} onChange={set("nombre")} placeholder="Nombre y apellidos" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: "var(--mu)" }}>Correo</span>
            <div className="flex items-end gap-2">
              <input className="inp flex-1 min-w-0" type="email" value={form.correo} onChange={set("correo")} placeholder="profesor@universidad.es" />
              <button type="button" aria-label="Copiar correo" title="Copiar correo" onClick={copyMail} className="hov rounded-full p-1.5 shrink-0" style={{ color: "var(--mu)", border: "1px solid var(--ln)" }}>
                <Copy size={13} />
              </button>
            </div>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: "var(--mu)" }}>Despacho</span>
            <input className="inp" value={form.despacho} onChange={set("despacho")} placeholder="Edificio y número" />
          </label>
        </div>
        <div className="flex justify-end mt-6">
          <button onClick={close} className="text-xs px-4 py-1.5 rounded-full" style={{ background: "var(--ac)", color: "var(--ink)" }}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

/* Línea finísima que avanza en silencio */
function FocusLine({ mins, onEnd }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setGo(true), 60);
    const b = setTimeout(onEnd, mins * 60000);
    return () => { clearTimeout(a); clearTimeout(b); };
    // eslint-disable-next-line
  }, []);
  return (
    <div className="fixed left-0 bottom-0 w-full" style={{ height: 2 }}>
      <div style={{ height: "100%", width: go ? "100%" : "0%", background: "var(--ac)", transition: `width ${mins * 60}s linear` }} />
    </div>
  );
}