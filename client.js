/**
 * dsh-caddy-hardener — Browser UI (Apple HIG Caddy Hardener Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-caddy-hardener",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-caddy-hardener-panel";
    const SIDE_ID = "dsh-caddy-hardener-side";
    const API_BASE = "/dsh-caddy-hardener/api";
    const STYLE_ID = "dsh-caddy-hardener-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Caddy Hardener",
        "subtitle": "auto_https off · skip_verify TLS · file_server browse · No Sec Headers · Raw XFF",
        "auditTab": "Caddy Risks",
        "guardTab": "Caddyfile Gen",
        "hits": "Caddy Risks",
        "scanBtn": "Audit Caddyfile",
        "genBtn": "Generate Caddyfile",
        "noScan": "Click Audit Caddyfile to block directory browsing, MITM upstreams, and missing headers.",
        "cleanMsg": "Caddyfile enforces auto HTTPS, verified upstreams, strict headers, and safe file serving."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Caddy Hardener 反向代理加固",
        "subtitle": "关闭自动 HTTPS · 上游跳过 TLS · 目录列表暴露 · 缺安全响应头 · 透传伪造头",
        "auditTab": "代理风险",
        "guardTab": "Caddyfile 生成",
        "hits": "Caddy 隐患",
        "scanBtn": "审计 Caddyfile",
        "genBtn": "生成加固 Caddyfile",
        "noScan": "点击「审计 Caddyfile」，抓出目录索引泄露、跳过上游证书校验与缺失安全响应头。",
        "cleanMsg": "自动 HTTPS、上游证书校验、安全响应头与文件服务隔离均符合规范！"
      }
    };

    const CSS = `
.cd-root { --cd-bg:#f5f5f7; --cd-surface:#ffffff; --cd-glass:rgba(255,255,255,0.78); --cd-fill:rgba(118,118,128,0.12); --cd-border:rgba(60,60,67,0.12); --cd-text:#1d1d1f; --cd-text-2:rgba(29,29,31,0.68); --cd-blue:#0071e3; --cd-green:#248a3d; --cd-red:#d70015; --cd-red-tint:rgba(255,59,48,0.14); --cd-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --cd-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--cd-font); color:var(--cd-text); background:var(--cd-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .cd-root,[data-theme="dark"] .cd-root,[data-color-mode="dark"] .cd-root { --cd-bg:#000000; --cd-surface:#1c1c1e; --cd-glass:rgba(28,28,30,0.78); --cd-fill:rgba(118,118,128,0.24); --cd-border:rgba(255,255,255,0.12); --cd-text:#f5f5f7; --cd-text-2:rgba(245,245,247,0.70); --cd-blue:#0a84ff; --cd-green:#30d158; --cd-red:#ff453a; --cd-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .cd-root { --cd-bg:#000000; --cd-surface:#1c1c1e; --cd-glass:rgba(28,28,30,0.78); --cd-fill:rgba(118,118,128,0.24); --cd-border:rgba(255,255,255,0.12); --cd-text:#f5f5f7; --cd-text-2:rgba(245,245,247,0.70); --cd-blue:#0a84ff; --cd-green:#30d158; --cd-red:#ff453a; --cd-red-tint:rgba(255,69,58,0.18); } }
.cd-num { font-variant-numeric:tabular-nums; }
.cd-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--cd-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--cd-border); flex-wrap:wrap; }
.cd-seg { display:inline-flex; padding:2px; gap:2px; background:var(--cd-fill); border-radius:10px; }
.cd-seg button { border:0; background:transparent; color:var(--cd-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.cd-seg button[aria-selected="true"] { background:var(--cd-surface); color:var(--cd-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.cd-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--cd-fill); color:var(--cd-text); }
.cd-btn-primary { background:var(--cd-blue); color:#fff; }
.cd-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.cd-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.cd-card { background:var(--cd-surface); border:1px solid var(--cd-border); border-radius:14px; padding:13px 15px; }
.cd-kpi-label { font-size:11px; color:var(--cd-text-2); font-weight:500; }
.cd-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.cd-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--cd-border); background:var(--cd-fill); cursor:pointer; }
.cd-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.cd-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--cd-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--cd-text); font-family:var(--cd-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M12 3L20 7L20 12L12 21L4 12L4 7L12 3M15 9L10 9L9 12L10 15L15 15" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "cd-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("domain=app.example.com upstream=127.0.0.1:3000");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "cd-root" },
        h("div", { className: "cd-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--cd-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "cd-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "cd-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "cd-btn cd-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "cd-body" },
          h("div", { className: "cd-bento cd-num" },
            h("div", { className: "cd-card" }, h("div", { className: "cd-kpi-label" }, t.filesScanned), h("div", { className: "cd-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "cd-card" }, h("div", { className: "cd-kpi-label" }, t.hits), h("div", { className: "cd-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--cd-red)" : "var(--cd-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "cd-card" }, h("div", { className: "cd-kpi-label" }, t.critical), h("div", { className: "cd-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--cd-red)" : "var(--cd-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "cd-card" }, h("div", { className: "cd-kpi-label" }, t.liveAlerts), h("div", { className: "cd-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "cd-card", style: { color: "var(--cd-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "cd-card", style: { color: "var(--cd-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "cd-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--cd-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "cd-badge", style: { background: "var(--cd-red-tint)", color: "var(--cd-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--cd-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--cd-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "cd-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "cd-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "cd-btn cd-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--cd-mono)", fontSize: 11.5, background: "var(--cd-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "cd-pill cd-num", onClick, title: "Open Caddy Hardener" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `CADDY · ${c} risks` : "CADDY · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 176, label: () => "Caddy Hardener" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Caddy Hardener",
          guide: [{ id: "cdguide", order: 166, title: () => "Caddy Hardener", description: () => "Caddyfile TLS & Reverse-Proxy Hardening Auditor" }],
        }), "dsh-caddy-hardener: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-caddy-hardener-hdr", order: 148 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
