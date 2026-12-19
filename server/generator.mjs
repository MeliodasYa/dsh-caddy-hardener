function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "domain=app.example.com upstream=127.0.0.1:3000" } = {}) {
  const kv = parseKv(input);
  const domain = kv.domain || "app.example.com";
  const upstream = kv.upstream || "127.0.0.1:3000";
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) || !/^[a-z0-9.-]+:\d{2,5}$/i.test(upstream)) {
    return { ok: false, error: "Invalid domain or host:port upstream." };
  }
  const caddy = [
    domain + " {",
    "  encode zstd gzip",
    "  header {",
    "    Strict-Transport-Security \"max-age=31536000; includeSubDomains\"",
    "    X-Content-Type-Options \"nosniff\"",
    "    X-Frame-Options \"DENY\"",
    "    Referrer-Policy \"strict-origin-when-cross-origin\"",
    "    -Server",
    "  }",
    "  reverse_proxy " + upstream,
    "}",
  ].join("\n") + "\n";
  return { ok: true, domain, upstream, code: caddy };
}
