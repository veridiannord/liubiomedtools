import React, { useMemo, useState, useRef } from "react";
import { Download, Copy } from "lucide-react";
import * as XLSX from "xlsx-js-style";

const DEFAULT_TOTAL_VOL = 20;
const DEFAULT_MM_VOL = 4;
const DEFAULT_TARGET_NG = 500;
const DEFAULT_DECIMALS = 2;

export default function QPCRNormalizationApp() {
  const [pasteText, setPasteText] = useState("");
  const [totalVol, setTotalVol] = useState(DEFAULT_TOTAL_VOL);
  const [mmVol, setMmVol] = useState(DEFAULT_MM_VOL);
  const [targetNg, setTargetNg] = useState(DEFAULT_TARGET_NG);
  const [decimals, setDecimals] = useState(DEFAULT_DECIMALS);

  const [totalVolStr, setTotalVolStr] = useState(DEFAULT_TOTAL_VOL.toString());
  const [mmVolStr, setMmVolStr] = useState(DEFAULT_MM_VOL.toString());
  const [targetNgStr, setTargetNgStr] = useState(DEFAULT_TARGET_NG.toString());
  const [decimalsStr, setDecimalsStr] = useState(DEFAULT_DECIMALS.toString());

  const textareaRef = useRef(null);

  const clampNumber = (val: string | number, fallback: number): number => {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  };

  const toFixedStr = (val: number, d = decimals): string => {
    if (!Number.isFinite(val)) return "—";
    return Number(val).toFixed(Math.max(0, Math.min(6, d)));
  };

  const cleanSampleName = (name: string): string => {
    if (!name) return "";
    return name.replace(/[\s,;:|~-]+$/g, "").trim();
  };

  const parseLocalizedFloat = (raw: string): number => {
    if (!raw) return NaN;
    let s = String(raw).trim();

    s = s
      .replace(/µ/g, "u")
      .replace(/\bng\s*\/\s*u?l\b/gi, "")
      .replace(/\bng\s*per\s*u?l\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    if (s.includes(" ")) {
      return NaN;
    }

    const hasDot = s.includes(".");
    const hasComma = s.includes(",");

    if (hasDot && hasComma) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(/,/g, ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (hasComma && !hasDot) {
      s = s.replace(/,/g, ".");
    }

    const match = s.match(/^[+-]?\d*\.?\d+(?:[eE][+-]?\d+)?$/);
    if (!match) return NaN;
    return parseFloat(match[0]);
  };

  const splitIntoItems = (text: string): string[] => {
    if (!text) return [];

    return text
      .split(/[\r\n,;\t]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  };

  const parsedRows = useMemo(() => {
    const items = splitIntoItems(pasteText);
    const result: Array<{ sampleId: string; name: string; concentration: number }> = [];
    let defaultSampleIdx = 0;
    let currentPotentialName = "";

    for (let i = 0; i < items.length; i++) {
      const item = items[i].trim();

      if (!item) continue;

      const conc = parseLocalizedFloat(item);

      if (Number.isFinite(conc)) {
        defaultSampleIdx++;

        const name = cleanSampleName(currentPotentialName);
        const sampleId = name && name.length > 0 ? name : `S${String(defaultSampleIdx).padStart(2, "0")}`;

        result.push({
          sampleId,
          name: name || "",
          concentration: conc,
        });

        currentPotentialName = "";
      } else {
        if (currentPotentialName) {
          currentPotentialName += " " + item;
        } else {
          currentPotentialName = item;
        }
        currentPotentialName = currentPotentialName.trim();
      }
    }

    return result;
  }, [pasteText]);

  const { computed, globalError } = useMemo(() => {
    const vTotal = clampNumber(totalVol, DEFAULT_TOTAL_VOL);
    const vMM = clampNumber(mmVol, DEFAULT_MM_VOL);
    const tgt = clampNumber(targetNg, DEFAULT_TARGET_NG);

    let globalErrorMsg = "";
    if (!(vTotal > 0) || !(vMM >= 0) || !(tgt > 0)) {
      globalErrorMsg =
        "Total volume, Master Mix volume, and Target amount must be positive numbers.";
    } else if (vMM >= vTotal) {
      globalErrorMsg =
        "Master Mix volume must be smaller than the Total volume.";
    }

    const out = parsedRows.map((row) => {
      const C = row.concentration;
      let valid = true;

      if (!Number.isFinite(C) || C <= 0) {
        valid = false;
      }

      let vTransfer = Number.NaN;
      let vDiluent = Number.NaN;

      if (valid) {
        vTransfer = tgt / C;
        vDiluent = vTotal - vMM - vTransfer;

        if (vTransfer < 0) {
          valid = false;
        }
        if (vDiluent < 0) {
          valid = false;
        }
      }

      return {
        ...row,
        vTransfer,
        vDiluent,
        vMM,
        vTotal,
        notes: []
      };
    });

    return { computed: out, globalError: globalErrorMsg };
  }, [parsedRows, totalVol, mmVol, targetNg]);

  const handleClear = () => setPasteText("");

  const loadDemo = () => {
    const placeholder = `Sample A, 150
Sample2, 220
Sample 2, 220
220 , 500 , 20
310
122.7`;
    setPasteText(placeholder);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const asCSV = () => {
    const rows = [
      [
        "SampleID",
        "Conc (ng/µL)",
        "Target (ng)",
        "Total (µL)",
        "Master Mix (µL)",
        "Transfer (µL)",
        "Diluent (µL)",
      ],
      ...computed.map((r) => [
        r.sampleId,
        Number.isFinite(r.concentration) ? r.concentration : "",
        targetNg,
        totalVol,
        mmVol,
        Number.isFinite(r.vTransfer) ? toFixedStr(r.vTransfer) : "",
        Number.isFinite(r.vDiluent) ? toFixedStr(r.vDiluent) : "",
      ]),
    ];

    const esc = (v: any) => {
      const s = String(v ?? "");
      if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };
    return rows.map((row) => row.map(esc).join(",")).join("\n");
  };

  const downloadCSV = () => {
    const blob = new Blob([asCSV()], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qpcr_normalization_plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadXLSX = () => {
    const headers = [
      "SampleID",
      "Conc (ng/µL)",
      "Target (ng)",
      "Total (µL)",
      "Master Mix (µL)",
      "Transfer (µL)",
      "Diluent (µL)",
    ];

    const data = computed.map((r) => [
      r.sampleId,
      Number.isFinite(r.concentration) ? r.concentration : "",
      targetNg,
      totalVol,
      mmVol,
      Number.isFinite(r.vTransfer) ? parseFloat(toFixedStr(r.vTransfer)) : "",
      Number.isFinite(r.vDiluent) ? parseFloat(toFixedStr(r.vDiluent)) : "",
    ]);

    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);

    const headerStyle = {
      font: { bold: true },
      fill: { fgColor: { rgb: "E5E7EB" } }
    };

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (ws[cellAddress]) {
        ws[cellAddress].s = headerStyle;
      }
    }

    const colWidths = headers.map((h, idx) => {
      let maxLen = h.length;
      data.forEach(row => {
        const val = String(row[idx] || '');
        maxLen = Math.max(maxLen, val.length);
      });
      return { wch: Math.max(10, maxLen + 2) };
    });
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'qPCR Normalization Plan');

    XLSX.writeFile(wb, 'qpcr_normalization_plan.xlsx');
  };

  const copyTSV = async () => {
    const rows = [
      [
        "SampleID",
        "Conc (ng/µL)",
        "Target (ng)",
        "Total (µL)",
        "Master Mix (µL)",
        "Transfer (µL)",
        "Diluent (µL)",
      ],
      ...computed.map((r) => [
        r.sampleId,
        Number.isFinite(r.concentration) ? r.concentration : "",
        targetNg,
        totalVol,
        mmVol,
        Number.isFinite(r.vTransfer) ? toFixedStr(r.vTransfer) : "",
        Number.isFinite(r.vDiluent) ? toFixedStr(r.vDiluent) : "",
      ]),
    ];
    const tsv = rows.map((row) => row.join("\t")).join("\n");
    try {
      await navigator.clipboard.writeText(tsv);
      alert("Table copied to clipboard (TSV).");
    } catch (e) {
      console.error(e);
      alert("Copy failed. Your browser may block clipboard access.");
    }
  };

  return (
    <div className="qpcr-app">
      <StyleTag />

      <div className="two-column-layout">
        <section className="card paste-section">
          <h2>1) Input concentrations (ng/µL)</h2>
          <p className="help">
            Accepts pasted data as rows or columns, with optional sample names. Separate distinct samples value by newlines. Within a line, use a comma (,)， semicolon (;) or newlines. Units like 'ng/µL' are automatically ignored.
          </p>
          <textarea
            ref={textareaRef}
            rows={9}
            className="pastebox"
            value={pasteText}
            onChange={(e) => {
              let value = e.target.value;
              value = value.replace(/\t/g, ' , ');
              value = value.replace(/ {2,}/g, ' , ');
              setPasteText(value);
            }}
            placeholder={`e.g.
Sample A, 150
Sample2, 220
Sample 2, 220
220 , 500 , 20
310
122.7`}
            aria-label="Paste RNA concentrations in ng/µL"
          />
          <div className="actions">
            <button type="button" onClick={loadDemo} className="btn ghost">
              Load demo
            </button>
            <button type="button" onClick={handleClear} className="btn ghost">
              Clear
            </button>
          </div>
        </section>

        <section className="card settings-section">
          <h2>2) Global settings</h2>
          <div className="vertical-inputs">
            <LabeledInput
              label="Total Volume"
              suffix="µL"
              value={totalVolStr}
              min={0.001}
              step={0.1}
              onChange={(v) => {
                setTotalVolStr(v);
                setTotalVol(clampNumber(v, DEFAULT_TOTAL_VOL));
              }}
              hasError={!!globalError}
            />
            <LabeledInput
              label="Master Mix Volume"
              suffix="µL"
              value={mmVolStr}
              min={0}
              step={0.1}
              onChange={(v) => {
                setMmVolStr(v);
                setMmVol(clampNumber(v, DEFAULT_MM_VOL));
              }}
            />
            <LabeledInput
              label="Target Amount"
              suffix="ng"
              value={targetNgStr}
              min={0.001}
              step={1}
              onChange={(v) => {
                setTargetNgStr(v);
                setTargetNg(clampNumber(v, DEFAULT_TARGET_NG));
              }}
            />
            <LabeledInput
              label="Display Decimals"
              suffix="places"
              value={decimalsStr}
              min={0}
              max={6}
              step={1}
              onChange={(v) => {
                setDecimalsStr(v);
                setDecimals(Math.max(0, Math.min(6, parseInt(v, 10) || 0)));
              }}
            />
          </div>
        </section>
      </div>

      <section className="card">
        <div className="table-toolbar">
          <h2>3) Dilution plan</h2>
          <div className="toolbar-actions">
            <button type="button" onClick={copyTSV} className="btn">
              <Copy size={16} strokeWidth={3} />
            </button>
            <button type="button" onClick={downloadCSV} className="btn primary">
              <Download size={16} strokeWidth={3} />
              CSV
            </button>
            <button type="button" onClick={downloadXLSX} className="btn primary">
              <Download size={16} strokeWidth={3} />
              Excel
            </button>
          </div>
        </div>

        <div className="table-wrap" role="region" aria-label="Dilution plan table">
          <table className="plan-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Sample ID</th>
                <th>Conc<br/>(ng/µL)</th>
                <th>Transfer<br/>(µL)</th>
                <th>Master Mix<br/>(µL)</th>
                <th>Diluent<br/>(µL)</th>
                <th>Total<br/>(µL)</th>
              </tr>
            </thead>
            <tbody>
              {computed.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">Paste concentrations above to see results.</td>
                </tr>
              )}
              {computed.map((r, i) => {
                return (
                  <tr key={`${r.sampleId}-${i}`}>
                    <td>{i + 1}</td>
                    <td>
                      <div className="id">{r.sampleId}</div>
                      {r.name && r.name !== r.sampleId && (
                        <div className="sub">{r.name}</div>
                      )}
                    </td>
                    <td>{Number.isFinite(r.concentration) ? toFixedStr(r.concentration, Math.min(3, decimals)) : "—"}</td>
                    <td>{Number.isFinite(r.vTransfer) ? toFixedStr(r.vTransfer) : "—"}</td>
                    <td>{toFixedStr(r.vMM)}</td>
                    <td>{Number.isFinite(r.vDiluent) ? toFixedStr(r.vDiluent) : "—"}</td>
                    <td>{toFixedStr(r.vTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
            {computed.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={7}>
                    Using: Total <strong>{toFixedStr(totalVol)}</strong> µL • Master Mix{" "}
                    <strong>{toFixedStr(mmVol)}</strong> µL • Target{" "}
                    <strong>{toFixedStr(targetNg)}</strong> ng • Decimals{" "}
                    <strong>{decimals}</strong>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <footer className="footer">
      </footer>
    </div>
  );
}

interface LabeledInputProps {
  label: string;
  suffix: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  hasError?: boolean;
}

function LabeledInput({ label, suffix, value, onChange, min, max, step = 0.1, hasError = false }: LabeledInputProps) {
  return (
    <label className="labeled-input">
      <span className="lbl">{label}</span>
      <div className="field">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value)}
          className={hasError ? "error" : ""}
        />
        <span className="suffix">{suffix}</span>
      </div>
    </label>
  );
}

function StyleTag() {
  return (
    <style>{`
:root{
  --bg: #ffffff;
  --panel: #ffffff;
  --panel-2: #fafbfc;
  --text: #1a1d23;
  --muted: #6b7280;
  --line: #e5e7eb;
  --primary: #2563eb;
  --primary-700: #1d4ed8;
  --success: #059669;
  --warn: #d97706;
  --danger: #dc2626;
  --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
* { box-sizing: border-box; }
html, body, #root { height: 100%; }
body { margin: 0; color: var(--text); font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji"; }

.qpcr-app { font-weight: 500; }
.qpcr-app { max-width: 1200px; margin: 32px auto 80px; padding: 0 20px; }

.summary { display:flex; gap: 8px; flex-wrap: wrap; }

.card { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 18px; margin: 16px 0; box-shadow: var(--shadow); }
.card h2 { margin: 0 0 6px; font-size: 1.15rem; }
.help { margin: 6px 0 12px; color: var(--muted); }
.pastebox { width: 100%; background: #ffffff; border: 1px solid var(--line); color: var(--text); padding: 12px 14px; border-radius: 10px; resize: vertical; outline: none; }
.pastebox:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }

.actions { display:flex; gap: 10px; margin-top: 10px; }
.btn { appearance: none; border: 1px solid var(--line); background: #ffffff; color: var(--text); padding: 10px 14px; border-radius: 10px; cursor: pointer; transition: transform 0.02s ease, background 0.2s ease, border 0.2s ease; display: flex; align-items: center; gap: 6px; min-width: fit-content; }
.btn:hover { background: #f9fafb; }
.btn:active { transform: translateY(1px); }
.btn.primary { border-color: var(--primary); background: var(--primary); color: white; }
.btn.primary:hover { background: var(--primary-700); }
.btn.ghost { background: transparent; }

.grid { display:grid; grid-template-columns: repeat(5, minmax(180px, 1fr)); gap: 12px; margin-top: 12px; }
@media (max-width: 980px) {
  .grid { grid-template-columns: repeat(2, minmax(180px, 1fr)); }
}
@media (max-width: 520px) {
  .grid { grid-template-columns: 1fr; }
}

.two-column-layout { display: flex; gap: 20px; align-items: stretch; }
.paste-section { flex: 1; min-width: 0; }
.settings-section { flex: 0 0 320px; }

.vertical-inputs { display: flex; flex-direction: column; gap: 16px; margin-top: 12px; }

@media (max-width: 980px) {
  .two-column-layout { flex-direction: column; }
  .settings-section { flex: 1; }
}

.labeled-input .lbl { display:block; color: var(--muted); font-size: 0.9rem; margin-bottom: 6px; }
.labeled-input .field { display:flex; align-items:center; gap: 8px; }
.labeled-input input {
  width: 100%;
  background: #ffffff;
  border: 1px solid var(--line);
  color: var(--text);
  padding: 10px 12px;
  border-radius: 10px;
  outline: none;
}
.labeled-input input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }
.labeled-input input.error { color: var(--danger); border-color: var(--danger); }
.labeled-input input.error:focus { border-color: var(--danger); box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1); }
.labeled-input .suffix { color: var(--muted); min-width: 48px; text-align: left; }

.alert { margin-top: 12px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line); }
.alert.neutral { background: #f8fafc; color: var(--muted); }
.alert.danger { background: #fef2f2; color: #991b1b; border-color: #fecaca; }

.table-toolbar { display:flex; align-items:center; justify-content: space-between; gap: 12px; }
.toolbar-actions { display:flex; gap: 10px; }

.table-wrap { margin-top: 10px; overflow: hidden; border: 1px solid var(--line); border-radius: 12px; }
.plan-table { table-layout: fixed; width: calc(100% + 40px); border-collapse: collapse; border-spacing: 0; margin: 0; margin-left: -1px; margin-right: 0px; }
.plan-table th:first-child { width: 8%; }
.plan-table th:nth-child(2) { width: 18%; }
.plan-table th:nth-child(3),
.plan-table th:nth-child(4),
.plan-table th:nth-child(5),
.plan-table th:nth-child(6),
.plan-table th:nth-child(7) { width: 14.8%; }
.plan-table th, .plan-table td { padding: 10px 12px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.plan-table thead th { position: sticky; top: 0; background: #f9fafb; z-index: 1; text-align: left; color: var(--text); font-weight: 600; padding: 10px 12px; margin: 0; box-sizing: border-box; }
.plan-table thead th:first-child { padding-left: 16px; }
.plan-table thead th:last-child { padding-right: 16px; }
.plan-table td:first-child { padding-left: 16px; }
.plan-table td:last-child { padding-right: 16px; }
.plan-table td, .plan-table th { text-align: left; font-variant-numeric: tabular-nums; }
.plan-table tbody tr:last-child td { border-bottom: none; }

.plan-table .id { font-weight: 600; }
.plan-table .sub { color: var(--muted); font-size: 0.85rem; }

.plan-table .empty { padding: 40px 12px; text-align: center; color: var(--muted); }

.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 8px; border-radius: 999px; font-size: 12px; letter-spacing: 0.2px;
  border: 1px solid var(--line); background: #f9fafb; color: var(--text);
}
.badge.neutral { background: #f3f4f6; }
.badge.success { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
.badge.warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.badge.danger { background: #fef2f2; border-color: #fecaca; color: #991b1b; }

.error-text { margin-top: 12px; color: var(--text); }
.error-value { color: var(--danger); font-weight: 600; }
.success-text { margin-top: 12px; color: var(--text); }

.footer { color: var(--muted); margin-top: 16px; text-align: center; }
`}</style>
  );
}
