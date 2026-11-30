/**
 * A forgiving cURL command parser for the landing page demo. Understands
 * bash, Windows cmd (^) and PowerShell (`) line continuations and the
 * common flags. Peafowl's real importer does more; this is the gist.
 */

export interface ParsedCurl {
  method: string;
  url: string;
  headers: { key: string; value: string }[];
  body?: string;
  bodyType?: "json" | "form" | "text" | "multipart";
  form?: { key: string; value: string }[];
  auth?: { type: "basic"; username: string; password: string };
  ignored: string[];
}

const BOOL_SHORT = new Set("sSLkviIfgG#0123456qN".split(""));
const BOOL_LONG = new Set([
  "compressed", "location", "silent", "show-error", "insecure", "verbose", "include", "fail",
  "globoff", "http1.1", "http2", "http2-prior-knowledge", "no-buffer", "progress-bar", "get", "head",
]);
const VALUE_LONG = new Set([
  "request", "header", "data", "data-raw", "data-ascii", "data-binary", "data-urlencode", "json", "user",
  "user-agent", "cookie", "referer", "url", "form", "form-string", "output", "max-time", "connect-timeout",
  "cacert", "cert", "key", "proxy", "retry", "write-out", "config",
]);
const SHORT_LONG: Record<string, string> = {
  X: "request", H: "header", d: "data", u: "user", A: "user-agent", b: "cookie", e: "referer",
  F: "form", o: "output", m: "max-time", x: "proxy", w: "write-out", K: "config", E: "cert",
};

export function tokenize(input: string): string[] {
  const src = input.replace(/[\\^`]\r?\n/g, " ").replace(/\r?\n/g, " ");
  const out: string[] = [];
  let cur = "";
  let has = false;
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      if (has) out.push(cur);
      cur = "";
      has = false;
      i++;
    } else if (c === "'") {
      const end = src.indexOf("'", i + 1);
      cur += src.slice(i + 1, end === -1 ? undefined : end);
      has = true;
      i = end === -1 ? src.length : end + 1;
    } else if (c === "$" && src[i + 1] === "'") {
      let j = i + 2;
      while (j < src.length && src[j] !== "'") {
        if (src[j] === "\\" && j + 1 < src.length) {
          const n = src[j + 1];
          cur += n === "n" ? "\n" : n === "t" ? "\t" : n;
          j += 2;
        } else cur += src[j++];
      }
      has = true;
      i = j + 1;
    } else if (c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== '"') {
        if ((src[j] === "\\" || src[j] === "`") && j + 1 < src.length && /["\\$`]/.test(src[j + 1])) {
          cur += src[j + 1];
          j += 2;
        } else if (src[j] === "^" && src[j + 1] === '"') {
          cur += '"';
          j += 2;
        } else cur += src[j++];
      }
      has = true;
      i = j + 1;
    } else if (c === "\\" && i + 1 < src.length) {
      cur += src[i + 1];
      has = true;
      i += 2;
    } else if (c === "^" && i + 1 < src.length) {
      cur += src[i + 1];
      has = true;
      i += 2;
    } else {
      cur += c;
      has = true;
      i++;
    }
  }
  if (has) out.push(cur);
  return out;
}

export function parseCurl(input: string): ParsedCurl | { error: string } {
  const tokens = tokenize(input.trim());
  if (!tokens.length) return { error: "Paste a cURL command to see it parsed." };
  if (!/^curl(\.exe)?$/i.test(tokens[0])) return { error: "That doesn't start with curl." };

  const r: ParsedCurl = { method: "", url: "", headers: [], ignored: [] };
  const data: string[] = [];
  const form: { key: string; value: string }[] = [];
  let forceGet = false;
  let head = false;
  let json = false;

  const take = (name: string, value: string | undefined) => {
    if (value === undefined) return;
    switch (name) {
      case "request": r.method = value.toUpperCase(); break;
      case "header": {
        const idx = value.indexOf(":");
        if (idx > 0) r.headers.push({ key: value.slice(0, idx).trim(), value: value.slice(idx + 1).trim() });
        break;
      }
      case "data": case "data-raw": case "data-ascii": case "data-binary": case "data-urlencode":
        data.push(value);
        break;
      case "json": json = true; data.push(value); break;
      case "user": {
        const idx = value.indexOf(":");
        r.auth = { type: "basic", username: idx < 0 ? value : value.slice(0, idx), password: idx < 0 ? "" : value.slice(idx + 1) };
        break;
      }
      case "user-agent": r.headers.push({ key: "User-Agent", value }); break;
      case "cookie": r.headers.push({ key: "Cookie", value }); break;
      case "referer": r.headers.push({ key: "Referer", value }); break;
      case "url": r.url = value; break;
      case "form": case "form-string": {
        const idx = value.indexOf("=");
        form.push({ key: value.slice(0, idx), value: value.slice(idx + 1) });
        break;
      }
      default: r.ignored.push(`--${name}`);
    }
  };

  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.startsWith("--")) {
      const eq = t.indexOf("=");
      const name = (eq > 0 ? t.slice(2, eq) : t.slice(2)).toLowerCase();
      if (name === "get") forceGet = true;
      else if (name === "head") head = true;
      if (BOOL_LONG.has(name)) continue;
      if (VALUE_LONG.has(name)) take(name, eq > 0 ? t.slice(eq + 1) : tokens[++i]);
      else r.ignored.push(`--${name}`);
    } else if (t.startsWith("-") && t.length > 1) {
      const flag = t[1];
      const long = SHORT_LONG[flag];
      if (long) take(long, t.length > 2 ? t.slice(2) : tokens[++i]);
      else if ([...t.slice(1)].every((ch) => BOOL_SHORT.has(ch))) {
        if (t.includes("G")) forceGet = true;
        if (t.includes("I")) head = true;
      } else r.ignored.push(t);
    } else if (!r.url) r.url = t;
  }

  if (!r.url) return { error: "No URL found in that command." };

  const hasHeader = (k: string) => r.headers.some((h) => h.key.toLowerCase() === k.toLowerCase());
  if (json) {
    if (!hasHeader("content-type")) r.headers.push({ key: "Content-Type", value: "application/json" });
    if (!hasHeader("accept")) r.headers.push({ key: "Accept", value: "application/json" });
  }

  if (forceGet && data.length) {
    r.url += (r.url.includes("?") ? "&" : "?") + data.join("&");
  } else if (form.length) {
    r.form = form;
    r.bodyType = "multipart";
  } else if (data.length) {
    r.body = data.join("&");
    const ct = r.headers.find((h) => h.key.toLowerCase() === "content-type")?.value ?? "";
    let isJson = /json/i.test(ct);
    if (!isJson) {
      try {
        JSON.parse(r.body);
        isJson = /^\s*[[{]/.test(r.body);
      } catch {}
    }
    r.bodyType = isJson ? "json" : /urlencoded/i.test(ct) || (!ct && /^[^=&\s]+=/.test(r.body)) ? "form" : "text";
  }

  r.method ||= head ? "HEAD" : (r.body !== undefined || r.form) && !forceGet ? "POST" : "GET";
  return r;
}
