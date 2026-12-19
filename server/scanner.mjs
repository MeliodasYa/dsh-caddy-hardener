import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".json", ".yml", ".yaml", ".toml", ".sql", ".proto", ".caddy", ".conf", ".tf"]);
const BASENAMES = new Set(["codeowners", "caddyfile"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return BASENAMES.has(base) || EXTS.has(path.extname(norm));
}

function codeLines(text, ext, base = "") {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".toml" || ext === ".conf" || base === "codeowners" || base === "caddyfile";
  if (!hashComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "Caddyfile") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const base = path.basename(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext, base);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/\bauto_https\s+off\b/.test(code)) {
      push("CADDY_AUTO_HTTPS_DISABLED", "CRITICAL", i, 0,
        "Disabling auto_https off exposes production traffic over plaintext HTTP.",
        "Keep Caddy automatic HTTPS enabled for public domains.");
    }
    if (/\btls_insecure_skip_verify\b/.test(code)) {
      push("CADDY_UPSTREAM_TLS_INSECURE_SKIP_VERIFY", "CRITICAL", i, 0,
        "tls_insecure_skip_verify disables upstream TLS certificate verification against MITM.",
        "Trust your internal CA via tls_trusted_ca_certs instead.");
    }
    if (/\bfile_server\s+browse\b/.test(code)) {
      push("CADDY_FILE_SERVER_BROWSE_ENABLED", "HIGH", i, 0,
        "Enabling file_server browse exposes raw directory listings to visitors.",
        "Use file_server without browse.");
    }
    if (/\breverse_proxy\b/.test(code) && !/Strict-Transport-Security|X-Content-Type-Options/.test(full)) {
      push("CADDY_MISSING_SECURITY_HEADERS", "HIGH", i, 0,
        "Caddyfile reverse_proxy omits baseline security headers (HSTS, nosniff, frame guard).",
        "Add a header { ... } block setting Strict-Transport-Security, X-Content-Type-Options, and -Server.");
    }
    if (/header_up\s+X-Forwarded-For\s+\{http\.request\.header\.X-Forwarded-For\}/.test(code)) {
      push("CADDY_RAW_SPOOFED_XFF_FORWARD", "HIGH", i, 0,
        "Forwarding raw incoming X-Forwarded-For header lets clients spoof upstream IPs.",
        "Let Caddy manage X-Forwarded-For with trusted_proxies configured.");
    }
  }
  return findings;
}
