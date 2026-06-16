"use client";

import { useEffect, useMemo, useState } from "react";
import { groupOrder, panniers, semesterInfo, subjects } from "@/data/subjects";

// ─── Types ───────────────────────────────────────────────────────────────────

type CAType = "devoir" | "projet" | "tp";

type Entry = {
  exam: string;
  ca: string; // single CA value (devoir OR projet OR tp)
  caType: CAType; // which slot is active
};

// showCA: whether the CA input row is visible (user-toggled or auto from import)
type UIState = Record<string, boolean>; // code → showCA

type GradeMap = Record<string, Entry>;

const storageKey = "moy-s2-grades-v3";

type JsonExportPayload = {
  student: string;
  semester: string;
  modules: Array<{ code: string; exam?: number; ca?: number; caType?: string }>;
};

// ─── Grade calculation ────────────────────────────────────────────────────────

function parseMark(value: string): number {
  if (!value || value.trim() === "") return Number.NaN;
  const n = Number.parseFloat(value.replace(",", "."));
  return Number.isFinite(n) ? n : Number.NaN;
}

function getSubjectGrade(entry: Entry): number | null {
  const exam = parseMark(entry.exam);
  const ca = parseMark(entry.ca);
  const hasExam = Number.isFinite(exam);
  const hasCA = Number.isFinite(ca);
  if (!hasExam && !hasCA) return null;
  if (hasExam && hasCA) return exam * 0.6 + ca * 0.4;
  if (hasExam) return exam;
  return ca;
}

function createInitialGrades(): GradeMap {
  return subjects.reduce<GradeMap>((acc, s) => {
    acc[s.code] = { exam: "", ca: "", caType: "devoir" };
    return acc;
  }, {});
}

function downloadFile(
  filename: string,
  content: string,
  type = "application/json",
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── XLSX Import ──────────────────────────────────────────────────────────────
// Sheet "Notes  " fixed column layout (0-indexed):
//   col 2 → subject name
//   col 4 → DEVOIR
//   col 5 → PROJET
//   col 6 → EXAMEN
//   col 7 → TRAVAUX PRATIQUES

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

type ImportResult = {
  grades: Partial<GradeMap>;
  // codes where ONLY exam came back (no CA)
  examOnlyCodes: Set<string>;
  s1Average: string | null;
};

async function parseXLSX(file: File): Promise<ImportResult | null> {
  try {
    const buffer = await file.arrayBuffer();
    const XLSX = await import("xlsx");
    const wb = XLSX.read(buffer, { type: "array" });
    const sheet =
      wb.Sheets["Notes  "] ??
      wb.Sheets[wb.SheetNames[1]] ??
      wb.Sheets[wb.SheetNames[0]];
    if (!sheet) return null;

    const raw = XLSX.utils.sheet_to_json<(string | number | undefined)[]>(
      sheet,
      { header: 1, raw: true, defval: undefined },
    );

    // ── Extract S1 average from "Résultats" sheet ──
    let s1Average: string | null = null;
    const resultsSheet = wb.Sheets["Résultats"] ?? wb.Sheets[wb.SheetNames[0]];
    if (resultsSheet) {
      const resultsRaw = XLSX.utils.sheet_to_json<
        (string | number | undefined)[]
      >(resultsSheet, { header: 1, raw: true, defval: undefined });
      const cell = resultsRaw[2]?.[2];
      if (cell != null) {
        const n =
          typeof cell === "number"
            ? cell
            : parseFloat(String(cell).replace(",", "."));
        if (Number.isFinite(n)) s1Average = String(n);
      }
    }

    const grades: Partial<GradeMap> = {};
    const examOnlyCodes = new Set<string>();

    for (const subject of subjects) {
      const needle = norm(subject.name);
      for (const row of raw) {
        if (!row[2]) continue;
        if (norm(String(row[2])) !== needle) continue;

        const toStr = (v: string | number | undefined) => {
          if (v == null) return "";
          const n =
            typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
          return Number.isFinite(n) ? String(n) : "";
        };

        const examVal = toStr(row[6]);
        const devoirVal = toStr(row[4]);
        const projetVal = toStr(row[5]);
        const tpVal = toStr(row[7]);

        let ca = "";
        let caType: CAType = "devoir";
        if (devoirVal) {
          ca = devoirVal;
          caType = "devoir";
        } else if (projetVal) {
          ca = projetVal;
          caType = "projet";
        } else if (tpVal) {
          ca = tpVal;
          caType = "tp";
        }

        grades[subject.code] = { exam: examVal, ca, caType };
        if (examVal && !ca) examOnlyCodes.add(subject.code);
        break;
      }
    }

    return Object.keys(grades).length > 0
      ? { grades, examOnlyCodes, s1Average }
      : null;
  } catch (err) {
    console.error("XLSX parse error:", err);
    return null;
  }
}

// ─── Colour helpers ───────────────────────────────────────────────────────────

function gradeColor(g: number | null) {
  if (g === null) return "text-slate-400";
  if (g >= 16) return "text-emerald-400";
  if (g >= 14) return "text-sky-400";
  if (g >= 12) return "text-amber-400";
  if (g >= 10) return "text-orange-400";
  if (g >= 8) return "text-rose-400";
  return "text-red-600";
}
function gradeBadge(g: number | null) {
  if (g === null) return "bg-slate-700/60 text-slate-400";
  if (g >= 16)
    return "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30";
  if (g >= 14) return "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30";
  if (g >= 12) return "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30";
  if (g >= 10)
    return "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30";
  if (g >= 8) return "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30";
  return "bg-red-500/15 text-red-600 ring-1 ring-red-600/30";
}

const CA_LABELS: Record<CAType, string> = {
  devoir: "Devoir",
  projet: "Projet",
  tp: "TP",
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomePage() {
  const [grades, setGrades] = useState<GradeMap>(createInitialGrades);
  const [showCA, setShowCA] = useState<UIState>({}); // per-module CA visibility
  const [mounted, setMounted] = useState(false);
  const [s1Avg, setS1Avg] = useState("");
  const [activeGroup, setActiveGroup] = useState("__all__");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  // ── Persistence
  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const p = JSON.parse(raw) as {
          grades?: Partial<GradeMap>;
          showCA?: UIState;
          s1Avg?: string;
        };
        if (p.s1Avg) setS1Avg(p.s1Avg);
        if (p.grades) {
          setGrades((cur) => {
            const next = { ...cur };
            subjects.forEach(({ code }) => {
              const e = p.grades![code];
              if (!e) return;
              next[code] = {
                exam: typeof e.exam === "string" ? e.exam : "",
                ca: typeof e.ca === "string" ? e.ca : "",
                caType: (e.caType as CAType) ?? "devoir",
              };
            });
            return next;
          });
        }
        if (p.showCA) setShowCA(p.showCA);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ grades, showCA, s1Avg }),
    );
  }, [grades, showCA, mounted]);

  // ── Computed
  const moduleGrades = useMemo<Record<string, number | null>>(
    () =>
      subjects.reduce<Record<string, number | null>>((acc, { code }) => {
        acc[code] = getSubjectGrade(grades[code]);
        return acc;
      }, {}),
    [grades],
  );

  const pannierSections = useMemo(
    () =>
      groupOrder.map((group) => {
        const items = subjects.filter((s) => s.group === group);
        const { weightedSum, completedCoef } = items.reduce(
          (acc, { code, coef }) => {
            const g = moduleGrades[code];
            acc.totalCoef += coef;
            if (g !== null) {
              acc.weightedSum += g * coef;
              acc.completedCoef += coef;
            }
            return acc;
          },
          { weightedSum: 0, totalCoef: 0, completedCoef: 0 },
        );
        return {
          group,
          items,
          average: completedCoef > 0 ? weightedSum / completedCoef : null,
          totalCoef: panniers[group]?.coef ?? 0,
        };
      }),
    [moduleGrades],
  );

  const semesterTotalCoef = pannierSections.reduce(
    (s, p) => s + p.totalCoef,
    0,
  );
  const semesterWeightedSum = subjects.reduce((s, { code, coef }) => {
    const g = moduleGrades[code];
    return g === null ? s : s + g * coef;
  }, 0);
  const semesterAverage =
    semesterTotalCoef > 0 ? semesterWeightedSum / semesterTotalCoef : null;
  const s1Parsed = parseMark(s1Avg);
  const finalAvg =
    Number.isFinite(s1Parsed) && semesterAverage !== null
      ? (s1Parsed + semesterAverage) / 2
      : null;
  const completedModules = subjects.filter(
    ({ code }) => moduleGrades[code] !== null,
  ).length;
  const completionRate =
    subjects.length > 0
      ? Math.round((completedModules / subjects.length) * 100)
      : 0;
  const topModules = subjects
    .map((s) => ({ subject: s, grade: moduleGrades[s.code] }))
    .filter(
      (x): x is { subject: (typeof subjects)[number]; grade: number } =>
        x.grade !== null,
    )
    .sort((a, b) => b.grade - a.grade)
    .slice(0, 3);

  // ── Helpers
  const flash = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const updateGrade = (code: string, field: "exam" | "ca", value: string) =>
    setGrades((cur) => ({ ...cur, [code]: { ...cur[code], [field]: value } }));

  const updateCAType = (code: string, caType: CAType) =>
    setGrades((cur) => ({ ...cur, [code]: { ...cur[code], caType } }));

  const toggleCA = (code: string) =>
    setShowCA((cur) => ({ ...cur, [code]: !cur[code] }));

  const isCAVisible = (code: string): boolean => {
    // default: show CA unless explicitly hidden or never set (false/undefined)
    return (
      showCA[code] !== false &&
      (showCA[code] === true || showCA[code] === undefined)
    );
  };

  const resetAll = () => {
    setGrades(createInitialGrades());
    setShowCA({});
    window.localStorage.removeItem(storageKey);
    setToast(null);
  };

  // ── File import
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.currentTarget.value = "";

    if (file.name.endsWith(".json")) {
      try {
        const data = JSON.parse(await file.text()) as {
          modules?: Array<{
            code: string;
            exam?: number;
            ca?: number;
            caType?: string;
          }>;
        };
        if (!data.modules) {
          flash("Invalid JSON format", false);
          return;
        }
        const nextShowCA: UIState = {};
        setGrades((cur) => {
          const next = { ...cur };
          subjects.forEach(({ code }) => {
            const m = data.modules!.find((x) => x.code === code);
            if (!m) return;
            const caVal = m.ca != null ? String(m.ca) : "";
            next[code] = {
              exam: m.exam != null ? String(m.exam) : "",
              ca: caVal,
              caType: (m.caType as CAType) ?? "devoir",
            };
            // hide CA row if exam came in but no CA
            nextShowCA[code] = !!caVal;
          });
          return next;
        });
        setShowCA(nextShowCA);
        flash("JSON imported successfully", true);
      } catch {
        flash("Error reading JSON", false);
      }
    } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
      const result = await parseXLSX(file);
      if (!result) {
        flash("Could not extract grades from XLSX", false);
        return;
      }
      const nextShowCA: UIState = {};
      subjects.forEach(({ code }) => {
        if (result.grades[code]) {
          // hide CA if only exam came in, show if CA exists
          nextShowCA[code] =
            !result.examOnlyCodes.has(code) && !!result.grades[code]!.ca;
        }
      });
      setGrades((cur) => ({ ...cur, ...(result.grades as GradeMap) }));
      setShowCA(nextShowCA);
      if (result.s1Average) setS1Avg(result.s1Average); // ← add this
      flash(
        `Imported ${Object.keys(result.grades).length} modules from XLSX`,
        true,
      );
    } else {
      flash("Unsupported format — use JSON or XLSX", false);
    }
  };

  const exportJson = () => {
    const payload: JsonExportPayload = {
      student: "Export",
      semester: "S2",
      modules: subjects
        .filter(({ code }) => grades[code].exam || grades[code].ca)
        .map(({ code }) => {
          const e = grades[code];
          const m: JsonExportPayload["modules"][number] = { code };
          if (e.exam) m.exam = parseFloat(e.exam);
          if (e.ca) {
            m.ca = parseFloat(e.ca);
            m.caType = e.caType;
          }
          return m;
        }),
    };
    downloadFile("moyenne-s2.json", JSON.stringify(payload, null, 2));
  };

  const exportCsv = () => {
    const rows = [
      ["pannier", "module", "coef", "exam", "ca", "caType", "moyenne"],
      ...subjects.map(({ code, group, name, coef }) => {
        const e = grades[code];
        const g = moduleGrades[code];
        return [
          group,
          name,
          String(coef),
          e.exam,
          e.ca,
          e.caType,
          g === null ? "" : g.toFixed(2),
        ];
      }),
    ];
    downloadFile(
      "moyenne-s2.csv",
      rows
        .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";"))
        .join("\n"),
      "text/csv",
    );
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{background:#0a0f1c;font-family:'Inter',system-ui,sans-serif;color:#e2eaf4;min-height:100vh}

        .shell{max-width:1400px;margin:0 auto;padding:1.5rem 1rem}
        @media(min-width:640px){.shell{padding:2rem 1.5rem}}

        .glass{
          background:linear-gradient(135deg,rgba(255,255,255,.055) 0%,rgba(255,255,255,.02) 100%);
          border:1px solid rgba(255,255,255,.09);backdrop-filter:blur(24px);border-radius:1.5rem;
        }

        /* Hero */
        .hero{padding:2rem;display:grid;gap:2rem}
        @media(min-width:1024px){.hero{grid-template-columns:1.1fr .9fr;align-items:center}}
        .brand-pill{
          display:inline-flex;align-items:center;gap:.5rem;
          background:linear-gradient(135deg,#1e40af,#7c3aed);color:#fff;
          font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;
          padding:.35rem .9rem;border-radius:999px;
        }
        .hero-title{font-size:clamp(1.8rem,4vw,3rem);font-weight:800;line-height:1.1;color:#fff;margin-top:.75rem}
        .hero-sub{margin-top:.5rem;color:#8fadc8;font-size:.88rem;line-height:1.7;max-width:34rem}
        .sub-desc{margin-top:.5rem;color:#8fadc8;font-size:.66rem;line-height:1.7;max-width:34rem}

        /* Stats */
        .stats-grid{display:grid;gap:.875rem;grid-template-columns:1fr 1fr}
        .stat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:1.25rem;padding:1.25rem 1.5rem}
        .stat-label{font-size:.65rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#6a8ba8}
        .stat-value{font-size:2.4rem;font-weight:800;line-height:1;margin-top:.5rem}
        .stat-sub{font-size:.76rem;color:#6a8ba8;margin-top:.35rem}
        .progress-rail{background:rgba(255,255,255,.08);border-radius:999px;height:5px;margin-top:.75rem;overflow:hidden}
        .progress-fill{background:linear-gradient(90deg,#3b82f6,#8b5cf6);height:100%;border-radius:999px;transition:width .4s}

        /* Buttons */
        .btn-row{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:1.25rem}
        .btn{
          display:inline-flex;align-items:center;gap:.4rem;
          padding:.48rem 1rem;border-radius:.65rem;font-size:.78rem;font-weight:600;cursor:pointer;
          border:none;transition:opacity .15s,transform .1s;white-space:nowrap;
        }
        .btn:hover{opacity:.82;transform:translateY(-1px)}
        .btn:active{transform:translateY(0)}
        .btn-primary{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff}
        .btn-ghost{background:rgba(255,255,255,.07);color:#c8dced;border:1px solid rgba(255,255,255,.12)}
        .btn-danger{background:rgba(239,68,68,.15);color:#fca5a5;border:1px solid rgba(239,68,68,.25)}

        /* Toast */
        .toast{
          position:fixed;bottom:1.5rem;right:1.5rem;z-index:999;
          padding:.6rem 1rem;border-radius:.7rem;font-size:.8rem;font-weight:600;
          animation:slideUp .2s ease;
        }
        .toast-ok{background:#052e16;color:#86efac;border:1px solid #16a34a55}
        .toast-err{background:#2d0707;color:#fca5a5;border:1px solid #dc262655}
        @keyframes slideUp{from{transform:translateY(6px);opacity:0}to{transform:translateY(0);opacity:1}}

        /* Layout */
        .main-grid{display:grid;gap:1.25rem;margin-top:1.25rem}
        @media(min-width:1100px){.main-grid{grid-template-columns:1fr 290px}}

        /* Tabs */
        .tab-row{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:1.2rem}
        .tab{
          padding:.35rem .8rem;border-radius:.5rem;font-size:.74rem;font-weight:600;cursor:pointer;
          background:rgba(255,255,255,.05);color:#7a9ab8;border:1px solid rgba(255,255,255,.08);
          transition:all .15s;
        }
        .tab:hover{background:rgba(255,255,255,.09);color:#c8dced}
        .tab.active{background:linear-gradient(135deg,#1d4ed8,#6d28d9);color:#fff;border-color:transparent}

        /* Pannier */
        .pannier-block{margin-bottom:2rem}
        .pannier-head{
          display:flex;align-items:center;justify-content:space-between;
          border-bottom:1px solid rgba(255,255,255,.07);padding-bottom:.8rem;margin-bottom:1rem;
        }
        .pannier-name{font-size:1rem;font-weight:700;color:#e2eaf4}
        .pannier-coef{font-size:.7rem;color:#5a7a96;margin-top:.15rem}
        .pannier-avg{font-size:1.5rem;font-weight:800;text-align:right}
        .pannier-avg-label{font-size:.62rem;color:#5a7a96;text-align:right;margin-bottom:.1rem;text-transform:uppercase;letter-spacing:.08em}

        /* Subject cards */
        .subjects-grid{display:grid;gap:.85rem}
        @media(min-width:700px){.subjects-grid{grid-template-columns:1fr 1fr}}
        @media(min-width:1200px){.subjects-grid{grid-template-columns:1fr 1fr 1fr}}

        .subject-card{
          background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);
          border-radius:1.1rem;padding:1.1rem 1.15rem;
          transition:border-color .2s,box-shadow .2s;position:relative;overflow:hidden;
        }
        .subject-card::before{
          content:"";position:absolute;top:0;left:0;right:0;height:2px;
          background:linear-gradient(90deg,#3b82f6,#8b5cf6);
          opacity:0;transition:opacity .2s;
        }
        .subject-card:hover{border-color:rgba(99,102,241,.28);box-shadow:0 0 0 1px rgba(99,102,241,.12) inset}
        .subject-card:hover::before{opacity:1}

        .card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:.6rem;margin-bottom:.85rem}
        .card-name{font-size:.9rem;font-weight:700;color:#dde8f3;line-height:1.3}
        .card-code{font-size:.66rem;color:#3a5a72;margin-top:.15rem}
        .card-coef{
          flex-shrink:0;font-size:.65rem;font-weight:700;
          background:rgba(99,102,241,.15);color:#a5b4fc;
          border:1px solid rgba(99,102,241,.25);border-radius:.4rem;padding:.18rem .5rem;
        }

        /* Grade box inside card */
        .card-grade-box{
          display:flex;align-items:center;justify-content:space-between;
          background:rgba(0,0,0,.18);border-radius:.7rem;padding:.6rem .8rem;margin-bottom:.85rem;
          border:1px solid rgba(255,255,255,.05);
        }
        .grade-big{font-size:1.45rem;font-weight:800;line-height:1}
        .grade-bar-wrap{flex:1;margin-left:.85rem}
        .grade-sub{font-size:.62rem;color:#3a5a72;text-align:right;margin-bottom:.25rem}
        .grade-bar-rail{background:rgba(255,255,255,.06);border-radius:999px;height:3px;overflow:hidden}
        .grade-bar-fill{height:100%;border-radius:999px;opacity:.55;transition:width .35s;background:currentColor}

        /* Input fields */
        .fields{display:flex;flex-direction:column;gap:.55rem}
        .field-row{display:grid;grid-template-columns:1fr 1fr;gap:.55rem;align-items:end}

        .field-label{font-size:.63rem;font-weight:600;text-transform:uppercase;letter-spacing:.09em;color:#3a5a72;margin-bottom:.3rem;display:block}
        .grade-input{
          width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);
          border-radius:.55rem;color:#e2eaf4;font-size:.88rem;font-weight:600;
          padding:.48rem .6rem;outline:none;transition:border-color .15s,background .15s;
        }
        .grade-input:focus{border-color:#3b82f6;background:rgba(59,130,246,.07)}
        .grade-input::placeholder{color:#2a4255}

        /* CA type selector pills */
        .ca-type-row{display:flex;gap:.35rem;margin-top:.3rem}
        .ca-pill{
          font-size:.62rem;font-weight:700;padding:.18rem .5rem;border-radius:.35rem;cursor:pointer;
          background:rgba(255,255,255,.05);color:#4a6a82;border:1px solid rgba(255,255,255,.08);
          transition:all .12s;
        }
        .ca-pill.selected{background:rgba(99,102,241,.2);color:#a5b4fc;border-color:rgba(99,102,241,.35)}

        /* Add/Remove CA toggle button */
        .ca-toggle-btn{
          display:inline-flex;align-items:center;gap:.3rem;margin-top:.45rem;
          font-size:.68rem;font-weight:600;color:#4a6a82;cursor:pointer;
          background:rgba(255,255,255,.04);border:1px dashed rgba(255,255,255,.1);
          border-radius:.5rem;padding:.3rem .65rem;transition:all .15s;
          width:fit-content;
        }
        .ca-toggle-btn:hover{color:#7a9ab8;border-color:rgba(255,255,255,.2);background:rgba(255,255,255,.07)}

        /* formula chip */
        .formula-chip{
          font-size:.6rem;font-weight:600;letter-spacing:.05em;
          background:rgba(255,255,255,.04);color:#3a5a72;border:1px solid rgba(255,255,255,.07);
          border-radius:.35rem;padding:.15rem .5rem;display:inline-block;margin-top:.5rem;
        }

        /* Sidebar */
        .side-card{margin-bottom:1rem}
        .side-title{font-size:.67rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#3b82f6;margin-bottom:.4rem}
        .side-h{font-size:1rem;font-weight:700;color:#e2eaf4;margin-bottom:.7rem}
        .side-rule{display:grid;grid-template-columns:auto 1fr;gap:.3rem .6rem;align-items:start;font-size:.78rem}
        .side-rule dt{color:#8ab0c8;font-weight:600}
        .side-rule dd{color:#56758e}
        .quick-row{
          display:flex;align-items:center;justify-content:space-between;
          background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);
          border-radius:.7rem;padding:.5rem .75rem;margin-bottom:.45rem;gap:.5rem;
        }
        .quick-name{font-size:.78rem;font-weight:600;color:#c8dced;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .quick-sub{font-size:.65rem;color:#3a5a72;margin-top:.1rem}
        .grade-badge{font-size:.75rem;font-weight:700;border-radius:.4rem;padding:.16rem .5rem;flex-shrink:0}
      `}</style>

      <div className="shell">
        {/* ── Hero ──────────────────────────────────── */}
        <header className="glass hero">
          <div>
            <span className="brand-pill">GLSI · S2</span>
            <h1 className="hero-title">
              {semesterInfo.title}
              <br />
              Moyenne Calculator
            </h1>
            <p className="hero-sub">{semesterInfo.description}</p>
            <div className="btn-row">
              <button className="btn btn-primary" onClick={exportJson}>
                ↓ JSON
              </button>
              <button className="btn btn-primary" onClick={exportCsv}>
                ↓ CSV
              </button>
              <label className="btn btn-ghost" style={{ cursor: "pointer" }}>
                ↑ Import XLSX / JSON
                <input
                  type="file"
                  accept=".json,.xlsx,.xls"
                  style={{ display: "none" }}
                  onChange={handleFileImport}
                />
              </label>
              <button className="btn btn-danger" onClick={resetAll}>
                ↺ Reset
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat" style={{ gridColumn: "1/-1" }}>
              <p className="stat-label">Semester Average</p>
              <div className={`stat-value ${gradeColor(semesterAverage)}`}>
                {semesterAverage === null ? "—" : semesterAverage.toFixed(2)}
                <span
                  style={{
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "#3a5a72",
                  }}
                >
                  /20
                </span>
              </div>
              <p className="stat-sub">Total coefficient: {semesterTotalCoef}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Progress</p>
              <div className="stat-value" style={{ color: "#fff" }}>
                {completionRate}%
              </div>
              <p className="stat-sub">
                {completedModules}/{subjects.length} modules
              </p>
              <div className="progress-rail">
                <div
                  className="progress-fill"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
            <div className="stat">
              <p className="stat-label">Top Modules</p>
              {topModules.length === 0 ? (
                <p className="stat-sub" style={{ marginTop: ".5rem" }}>
                  Enter marks to see
                </p>
              ) : (
                topModules.map(({ subject, grade }) => (
                  <div
                    key={subject.code}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: ".5rem",
                      gap: ".5rem",
                    }}
                  >
                    <span
                      style={{
                        fontSize: ".74rem",
                        color: "#8fadc8",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {subject.name}
                    </span>
                    <span className={`grade-badge ${gradeBadge(grade)}`}>
                      {grade.toFixed(1)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </header>

        {/* ── Main ──────────────────────────────────── */}
        <div className="main-grid">
          {/* Modules */}
          <div className="glass" style={{ padding: "1.5rem" }}>
            <p
              style={{
                fontSize: ".65rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".12em",
                color: "#3b82f6",
                marginBottom: ".3rem",
              }}
            >
              Modules by Pannier
            </p>
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: 800,
                color: "#fff",
                marginBottom: "1.1rem",
              }}
            >
              Semester 2 Structure
            </h2>

            {/* Group tabs */}
            <div className="tab-row">
              <button
                className={`tab ${activeGroup === "__all__" ? "active" : ""}`}
                onClick={() => setActiveGroup("__all__")}
              >
                All
              </button>
              {groupOrder.map((g) => (
                <button
                  key={g}
                  className={`tab ${activeGroup === g ? "active" : ""}`}
                  onClick={() => setActiveGroup(g)}
                >
                  {g.length > 22 ? g.slice(0, 20) + "…" : g}
                </button>
              ))}
            </div>

            {pannierSections
              .filter(
                (p) => activeGroup === "__all__" || p.group === activeGroup,
              )
              .map((section) => (
                <div key={section.group} className="pannier-block">
                  <div className="pannier-head">
                    <div>
                      <div className="pannier-name">{section.group}</div>
                      <div className="pannier-coef">
                        Coefficient: {section.totalCoef}
                      </div>
                    </div>
                    <div>
                      <div className="pannier-avg-label">Pannier Avg</div>
                      <div
                        className={`pannier-avg ${gradeColor(section.average)}`}
                      >
                        {section.average === null
                          ? "—"
                          : section.average.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="subjects-grid">
                    {section.items.map((subject) => {
                      const entry = grades[subject.code];
                      const grade = moduleGrades[subject.code];
                      const caOpen = isCAVisible(subject.code);
                      const hasExam = Number.isFinite(parseMark(entry.exam));
                      const hasCA = Number.isFinite(parseMark(entry.ca));

                      let formula = "Exam only (100%)";
                      if (hasExam && hasCA)
                        formula = `Exam 60% + ${CA_LABELS[entry.caType]} 40%`;
                      else if (hasCA && !hasExam)
                        formula = `${CA_LABELS[entry.caType]} only`;

                      return (
                        <article key={subject.code} className="subject-card">
                          {/* Card header */}
                          <div className="card-top">
                            <div>
                              <div className="card-name">{subject.name}</div>
                              <div className="card-code">{subject.code}</div>
                            </div>
                            <div className="card-coef">×{subject.coef}</div>
                          </div>

                          {/* Grade display */}
                          <div className="card-grade-box">
                            <div className={`grade-big ${gradeColor(grade)}`}>
                              {grade === null ? "—" : grade.toFixed(2)}
                            </div>
                            <div className="grade-bar-wrap">
                              <div className="grade-sub">/20</div>
                              <div className="grade-bar-rail">
                                <div
                                  className={`grade-bar-fill ${gradeColor(grade)}`}
                                  style={{
                                    width: `${grade === null ? 0 : (grade / 20) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Inputs */}
                          <div className="fields">
                            {/* Always-visible: Exam row */}
                            <div>
                              <label className="field-label">Exam</label>
                              <input
                                className="grade-input"
                                inputMode="decimal"
                                value={entry.exam}
                                onChange={(e) =>
                                  updateGrade(
                                    subject.code,
                                    "exam",
                                    e.target.value,
                                  )
                                }
                                placeholder="0–20"
                              />
                            </div>

                            {/* CA row — visible only when open */}
                            {caOpen && (
                              <div>
                                <label className="field-label">
                                  {CA_LABELS[entry.caType]}
                                </label>
                                <input
                                  className="grade-input"
                                  inputMode="decimal"
                                  value={entry.ca}
                                  onChange={(e) =>
                                    updateGrade(
                                      subject.code,
                                      "ca",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="0–20"
                                />
                                {/* CA type switcher */}
                                <div className="ca-type-row">
                                  {(["devoir", "projet", "tp"] as CAType[]).map(
                                    (t) => (
                                      <button
                                        key={t}
                                        className={`ca-pill ${entry.caType === t ? "selected" : ""}`}
                                        onClick={() =>
                                          updateCAType(subject.code, t)
                                        }
                                      >
                                        {CA_LABELS[t]}
                                      </button>
                                    ),
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Toggle CA button */}
                          <button
                            className="ca-toggle-btn"
                            onClick={() => toggleCA(subject.code)}
                          >
                            {caOpen
                              ? "− Remove CA"
                              : "+ Add Devoir / Projet / TP"}
                          </button>

                          <div className="formula-chip">{formula}</div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>

          {/* Sidebar */}
          <aside>
            <div className="glass side-card" style={{ padding: "1.2rem" }}>
              <p className="side-title">Année Finale</p>
              <h3 className="side-h">Moyenne Générale</h3>

              <label className="field-label">S1 Moyenne</label>
              <input
                className="grade-input"
                inputMode="decimal"
                value={s1Avg}
                onChange={(e) => setS1Avg(e.target.value)}
                placeholder="0–20"
                style={{ marginBottom: ".85rem" }}
              />

              <div
                style={{
                  background: "rgba(0,0,0,.2)",
                  border: "1px solid rgba(255,255,255,.07)",
                  borderRadius: ".75rem",
                  padding: ".75rem 1rem",
                }}
              >
                <div className="field-label" style={{ marginBottom: ".35rem" }}>
                  Final Average
                </div>
                <div
                  className={`stat-value ${gradeColor(finalAvg)}`}
                  style={{ fontSize: "2rem" }}
                >
                  {finalAvg === null ? "—" : finalAvg.toFixed(2)}
                  <span
                    style={{
                      fontSize: ".9rem",
                      fontWeight: 600,
                      color: "#3a5a72",
                    }}
                  >
                    /20
                  </span>
                </div>
                <div
                  style={{
                    fontSize: ".68rem",
                    color: "#3a5a72",
                    marginTop: ".4rem",
                  }}
                >
                  ({Number.isFinite(s1Parsed) ? s1Parsed.toFixed(2) : "S1"} +{" "}
                  {semesterAverage !== null ? semesterAverage.toFixed(2) : "S2"}
                  ) ÷ 2
                </div>
              </div>
            </div>
            <div className="glass side-card" style={{ padding: "1.2rem" }}>
              <p className="side-title">Grading Logic</p>
              <h3 className="side-h">How it works</h3>
              <dl className="side-rule">
                <dt>Exam only</dt> <dd>100%</dd>
                <dt>Exam + CA</dt> <dd>60% + 40%</dd>
                <dt>CA only</dt> <dd>100% CA</dd>
              </dl>
              <p
                style={{
                  marginTop: ".85rem",
                  fontSize: ".7rem",
                  color: "#3a5a72",
                }}
              >
                CA = Devoir, Projet, or TP — your pick per module.
                <br />
                XLSX import auto-detects which column is filled.
              </p>
              <p
                style={{
                  marginTop: ".5rem",
                  fontSize: ".7rem",
                  color: "#3a5a72",
                }}
              >
                ✓ Saved automatically in browser
              </p>
            </div>

            <div className="glass side-card" style={{ padding: "1.2rem" }}>
              <p className="side-title">Quick View</p>
              {subjects.slice(0, 7).map((s) => {
                const g = moduleGrades[s.code];
                return (
                  <div key={s.code} className="quick-row">
                    <div style={{ overflow: "hidden" }}>
                      <div className="quick-name">{s.name}</div>
                      <div className="quick-sub">coef {s.coef}</div>
                    </div>
                    <span className={`grade-badge ${gradeBadge(g)}`}>
                      {g === null ? "—" : g.toFixed(1)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="glass side-card" style={{ padding: "1.2rem" }}>
              <p className="side-title">Import Guide</p>
              <h3 className="side-h">Supported Formats</h3>
              <p
                style={{
                  fontSize: ".76rem",
                  color: "#56758e",
                  lineHeight: "1.75",
                }}
              >
                <strong style={{ color: "#c8dced" }}>XLSX</strong> — Drop{" "}
                <em>class285.xlsx</em> directly. Columns EXAMEN, DEVOIR, PROJET,
                TP are auto-mapped. Subjects with only an exam hide the CA row
                automatically.
                <br />
                <br />
                <strong style={{ color: "#c8dced" }}>JSON</strong> — Use the
                exported format from this app.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.ok ? "toast-ok" : "toast-err"}`}>
          {toast.ok ? "✓ " : "✕ "}
          {toast.msg}
        </div>
      )}
    </>
  );
}
