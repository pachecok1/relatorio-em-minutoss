"use client";
import { useState } from "react";
import { Plus, Trash2, Stamp, Loader2, Printer, Copy, Check, FileText, TrendingUp } from "lucide-react";

const PALETTE = {
  paper: "#F5F1E6",
  ink: "#1E2420",
  forest: "#24463A",
  gold: "#B8924A",
  line: "#D9D0B8",
};

// TROQUE pelo seu link de pagamento real (Stripe Payment Link, Kirvano, etc.)
const PAYMENT_LINK = "https://buy.stripe.com/SEU_LINK_AQUI";

const emptyMetric = () => ({ id: Math.random().toString(36).slice(2), label: "", value: "" });

export default function Page() {
  const [clientName, setClientName] = useState("");
  const [period, setPeriod] = useState("");
  const [metrics, setMetrics] = useState([emptyMetric(), emptyMetric(), emptyMetric()]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [copied, setCopied] = useState(false);
  const [stamped, setStamped] = useState(false);

  function updateMetric(id, field, val) {
    setMetrics((m) => m.map((row) => (row.id === id ? { ...row, [field]: val } : row)));
  }
  function addMetric() {
    setMetrics((m) => [...m, emptyMetric()]);
  }
  function removeMetric(id) {
    setMetrics((m) => m.filter((row) => row.id !== id));
  }

  async function generateReport() {
    setError("");
    const filled = metrics.filter((m) => m.label.trim() && m.value.trim());
    if (!clientName.trim() || filled.length === 0) {
      setError("Preencha o nome do cliente e pelo menos uma métrica.");
      return;
    }
    setLoading(true);
    setReport(null);
    setStamped(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, period, metrics: filled, notes }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setReport(data);
      setTimeout(() => setStamped(true), 300);
    } catch (e) {
      setError("Não deu pra gerar o relatório agora. Tenta de novo.");
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  async function handleCopy() {
    if (!report) return;
    const txt = `Relatório — ${clientName}${period ? " — " + period : ""}\n\nResumo\n${report.resumo}\n\nDestaques\n${report.destaques.map((d) => "• " + d).join("\n")}\n\nPróximos passos\n${report.proximos_passos.map((d) => "• " + d).join("\n")}`;
    await navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const filledMetrics = metrics.filter((m) => m.label && m.value);

  return (
    <div style={{ background: PALETTE.ink, minHeight: "100vh", fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
        .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
        @keyframes stampIn {
          0% { opacity: 0; transform: scale(2.4) rotate(-18deg); }
          60% { opacity: 1; transform: scale(0.9) rotate(-14deg); }
          100% { opacity: 1; transform: scale(1) rotate(-12deg); }
        }
        .stamp-anim { animation: stampIn 0.45s ease-out forwards; }
        @keyframes spin { to { transform: rotate(360deg); } }
        input, textarea { font-family: -apple-system, sans-serif; }
      `}</style>

      {/* HERO */}
      <div className="no-print" style={{ maxWidth: 1180, margin: "0 auto", padding: "40px 20px 10px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h1 style={{ color: PALETTE.paper, fontSize: 32, letterSpacing: "0.01em", margin: 0 }}>
            Relatório em Minutos
          </h1>
          <span className="sans" style={{ color: PALETTE.gold, fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            de números soltos a documento pronto
          </span>
        </div>
        <p className="sans" style={{ color: "#9aa39a", fontSize: 14, marginTop: 6, maxWidth: 560 }}>
          Cole as métricas da campanha, gere um relatório com narrativa pronta pra enviar ao cliente. Sem planilha, sem formatação manual.
        </p>
        <a
          href={PAYMENT_LINK}
          target="_blank"
          rel="noreferrer"
          className="sans"
          style={{ display: "inline-block", marginTop: 16, background: PALETTE.gold, color: "#201a0d", padding: "10px 20px", borderRadius: 3, fontWeight: 700, fontSize: 13, textDecoration: "none" }}
        >
          assinar por R$29/mês
        </a>
      </div>

      {/* APP */}
      <div className="no-print" style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 20px 60px", display: "grid", gridTemplateColumns: "minmax(280px, 420px) 1fr", gap: 20 }}>
        <div style={{ background: "#242B25", border: "1px solid #3a4238", borderRadius: 4, padding: 22 }}>
          <label className="sans" style={labelStyle}>Cliente</label>
          <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Ex: Padaria Bom Pão" style={inputStyle} />

          <label className="sans" style={labelStyle}>Período</label>
          <input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="Ex: 1–31 de agosto" style={inputStyle} />

          <label className="sans" style={{ ...labelStyle, marginTop: 18 }}>Métricas</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {metrics.map((m) => (
              <div key={m.id} style={{ display: "flex", gap: 6 }}>
                <input value={m.label} onChange={(e) => updateMetric(m.id, "label", e.target.value)} placeholder="Métrica (ex: Alcance)" style={{ ...inputStyle, margin: 0, flex: 1.3 }} />
                <input value={m.value} onChange={(e) => updateMetric(m.id, "value", e.target.value)} placeholder="Valor" style={{ ...inputStyle, margin: 0, flex: 1 }} />
                <button onClick={() => removeMetric(m.id)} className="sans" style={{ background: "none", border: "none", color: "#7a8479", cursor: "pointer", padding: "0 4px" }} aria-label="Remover métrica">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button onClick={addMetric} className="sans" style={addBtnStyle}>
            <Plus size={14} /> adicionar métrica
          </button>

          <label className="sans" style={{ ...labelStyle, marginTop: 18 }}>Observações (opcional)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Algo que aconteceu no período, contexto pro cliente..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />

          {error && <p className="sans" style={{ color: "#d98a6a", fontSize: 13, marginTop: 10 }}>{error}</p>}

          <button onClick={generateReport} disabled={loading} style={generateBtnStyle}>
            {loading ? (<><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> gerando...</>) : (<><FileText size={16} /> gerar relatório</>)}
          </button>
        </div>

        <div>
          {!report && !loading && (
            <div style={{ height: "100%", minHeight: 340, border: "1px dashed #454e42", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7566" }}>
              <p className="sans" style={{ fontSize: 14, maxWidth: 260, textAlign: "center" }}>
                <TrendingUp size={22} style={{ display: "block", margin: "0 auto 10px", opacity: 0.6 }} />
                o relatório pronto aparece aqui
              </p>
            </div>
          )}
          {loading && (
            <div style={{ height: "100%", minHeight: 340, display: "flex", alignItems: "center", justifyContent: "center", color: PALETTE.gold }}>
              <Loader2 size={26} style={{ animation: "spin 1s linear infinite" }} />
            </div>
          )}
          {report && (
            <div>
              <div id="print-area" style={reportCardStyle}>
                <div style={{ position: "absolute", top: 26, right: 30 }} className={stamped ? "stamp-anim" : ""}>
                  {stamped && <Stamp size={54} color={PALETTE.gold} style={{ opacity: 0.85, transform: "rotate(-12deg)" }} />}
                </div>
                <p className="sans" style={{ color: PALETTE.gold, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", margin: 0 }}>Relatório de performance</p>
                <h2 style={{ fontSize: 26, color: PALETTE.ink, margin: "6px 0 2px" }}>{clientName}</h2>
                {period && <p className="sans" style={{ color: "#5c6558", fontSize: 13, margin: 0 }}>{period}</p>}

                <hr style={{ border: "none", borderTop: `1px solid ${PALETTE.line}`, margin: "18px 0" }} />

                <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(filledMetrics.length, 4)}, 1fr)`, gap: 14, marginBottom: 20 }}>
                  {filledMetrics.map((m) => (
                    <div key={m.id}>
                      <p className="sans" style={{ fontSize: 20, fontWeight: 700, color: PALETTE.forest, margin: 0 }}>{m.value}</p>
                      <p className="sans" style={{ fontSize: 11, color: "#7a8479", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>{m.label}</p>
                    </div>
                  ))}
                </div>

                <h3 style={sectionTitleStyle}>Resumo</h3>
                <p className="sans" style={{ fontSize: 14, lineHeight: 1.65, color: "#2b322c" }}>{report.resumo}</p>

                <h3 style={sectionTitleStyle}>Destaques</h3>
                <ul style={{ paddingLeft: 18, margin: 0 }}>
                  {report.destaques.map((d, i) => <li key={i} className="sans" style={{ fontSize: 14, lineHeight: 1.7, color: "#2b322c" }}>{d}</li>)}
                </ul>

                <h3 style={sectionTitleStyle}>Próximos passos</h3>
                <ul style={{ paddingLeft: 18, margin: 0 }}>
                  {report.proximos_passos.map((d, i) => <li key={i} className="sans" style={{ fontSize: 14, lineHeight: 1.7, color: "#2b322c" }}>{d}</li>)}
                </ul>
              </div>

              <div className="no-print" style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button onClick={handlePrint} style={secondaryBtnStyle}><Printer size={15} /> baixar PDF</button>
                <button onClick={handleCopy} style={secondaryBtnStyle}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "copiado" : "copiar texto"}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", color: "#9aa39a", fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 };
const inputStyle = { width: "100%", boxSizing: "border-box", background: "#1b201c", border: "1px solid #3a4238", borderRadius: 3, color: "#F5F1E6", padding: "9px 10px", fontSize: 14, marginBottom: 14, outline: "none" };
const addBtnStyle = { display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: PALETTE.gold, fontSize: 13, cursor: "pointer", padding: "8px 0 4px" };
const generateBtnStyle = { width: "100%", marginTop: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: PALETTE.gold, color: "#201a0d", border: "none", borderRadius: 3, padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" };
const secondaryBtnStyle = { display: "flex", alignItems: "center", gap: 6, background: "none", border: "1px solid #3a4238", color: "#cfd6cb", borderRadius: 3, padding: "8px 14px", fontSize: 13, cursor: "pointer" };
const reportCardStyle = { position: "relative", background: PALETTE.paper, borderRadius: 2, padding: "34px 36px", boxShadow: "0 18px 40px rgba(0,0,0,0.35)" };
const sectionTitleStyle = { fontSize: 13, color: PALETTE.forest, textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 20, marginBottom: 8, fontWeight: 700 };
