/** Tiny JSON-ish syntax highlighter that returns HTML. Safe for any input. */

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const TOKEN = /("(?:\\.|[^"\\\n])*"?)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])/g;

export function highlightJson(src: string): string {
  let out = "";
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    const i = m.index!;
    out += escapeHtml(src.slice(last, i));
    const [whole, str, colon, kw, num, punct] = m;
    if (str !== undefined) {
      const cls = colon ? "tok-key" : "tok-str";
      out += `<span class="${cls}">${escapeHtml(str)}</span>`;
      if (colon) out += `<span class="tok-p">${escapeHtml(colon)}</span>`;
    } else if (kw) out += `<span class="tok-kw">${kw}</span>`;
    else if (num) out += `<span class="tok-num">${num}</span>`;
    else if (punct) out += `<span class="tok-p">${escapeHtml(punct)}</span>`;
    else out += escapeHtml(whole);
    last = i + whole.length;
  }
  return out + escapeHtml(src.slice(last));
}

/** Highlights {{variables}} in plain text (already-escaped output). */
export function highlightVars(src: string): string {
  return escapeHtml(src).replace(/\{\{([^{}]*)\}\}/g, '<span class="var">{{$1}}</span>');
}
