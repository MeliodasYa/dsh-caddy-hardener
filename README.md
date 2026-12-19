# dsh-caddy-hardener

Zero-token Caddyfile & reverse-proxy auditor: flags auto_https off disabling automatic TLS, tls_insecure_skip_verify on upstreams, file_server browse exposing directory indexes, missing HSTS/nosniff/frame security headers, and unstripped incoming X-Forwarded-For spoofing, with a hardened Caddyfile generator.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `caddy_hardener_scan`: Scan Caddyfile and .caddy configs for auto_https off, tls_insecure_skip_verify, file_server browse, missing security headers, and unstripped forwarding headers.
- `caddy_hardener_generate_caddyfile`: Generate hardened Caddyfile reverse-proxy block from 'domain=app.example.com upstream=127.0.0.1:3000'.

## Develop

```bash
npm run check
```

## License

MIT
