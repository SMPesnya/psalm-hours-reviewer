export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const MAX_SERVICES = 50;
export const MAX_ITEMS_PER_SERVICE = 200;
export const MAX_NOTES_PER_ITEM = 1000;
export const MAX_TEXT_LENGTH = 250_000;
export const MAX_COMMON_HTML_LENGTH = 250_000;

const allowedTags = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "del",
  "ul", "ol", "li", "details", "summary", "div", "span", "section",
]);
const allowedClasses = /^(commonTopic|commonWordList|rich-(omission|replacement|extra))$/;

export function sanitizeRichHtml(value) {
  if (typeof value !== "string") return "";
  const bounded = value.slice(0, MAX_COMMON_HTML_LENGTH);
  const withoutActiveContent = bounded
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|template)\b[^>]*\/?>/gi, "");
  return withoutActiveContent.replace(/<\/?([a-z][\w:-]*)\b([^>]*)>/gi, (tag, rawName, rawAttributes) => {
    const name = rawName.toLowerCase();
    if (!allowedTags.has(name)) return "";
    if (tag.startsWith("</")) return `</${name}>`;
    const attributes = [];
    const classMatch = rawAttributes.match(/\bclass\s*=\s*(["'])(.*?)\1/i);
    if (classMatch) {
      const classes = classMatch[2].split(/\s+/).filter((item) => allowedClasses.test(item));
      if (classes.length) attributes.push(`class="${classes.join(" ")}"`);
    }
    const titleMatch = rawAttributes.match(/\btitle\s*=\s*(["'])(.*?)\1/i);
    if (titleMatch) attributes.push(`title="${escapeHtml(titleMatch[2].slice(0, 500))}"`);
    return `<${name}${attributes.length ? ` ${attributes.join(" ")}` : ""}>`;
  });
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export function buildCommonRulesHtml(value, enabled = true) {
  const safeValue = sanitizeRichHtml(value);
  if (!enabled || !safeValue.trim()) return "";
  return `<details class="collapse commonCollapse"><summary><span><small>ОБЩИЕ ЗАМЕЧАНИЯ</small><strong>Общие замечания к чтению</strong></span><span class="collapseHint">Развернуть</span></summary><div class="collapseBody commonBody">${safeValue}</div></details>`;
}

function assertString(value, field, limit = 10_000) {
  if (typeof value !== "string" || value.length > limit) throw new Error(`Некорректное поле ${field}`);
}

export function validateImportedProject(parsed, sourceBytes = 0) {
  if (sourceBytes > MAX_IMPORT_BYTES) throw new Error("Файл превышает допустимый размер 2 МБ");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Корень JSON должен быть объектом");
  const data = parsed.data ?? parsed;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Поле data должно быть объектом");
  const services = Object.entries(data);
  if (services.length > MAX_SERVICES) throw new Error("Слишком много служб");
  for (const [service, items] of services) {
    assertString(service, "service", 100);
    if (!Array.isArray(items) || items.length > MAX_ITEMS_PER_SERVICE) throw new Error(`Некорректная служба ${service}`);
    for (const item of items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Некорректный текст службы");
      assertString(item.id, "id", 200);
      assertString(item.number ?? "", "number", 100);
      assertString(item.text, "text", MAX_TEXT_LENGTH);
      if (item.title !== undefined) assertString(item.title, "title", 500);
      if (!Array.isArray(item.notes) || item.notes.length > MAX_NOTES_PER_ITEM) throw new Error("Некорректный список замечаний");
      for (const note of item.notes) {
        if (!note || typeof note !== "object") throw new Error("Некорректное замечание");
        assertString(note.id, "note.id", 200);
        assertString(note.text, "note.text", 20_000);
        if (!Number.isInteger(note.start) || !Number.isInteger(note.end) || note.start < 0 || note.end < note.start || note.end > item.text.length) {
          throw new Error("Границы замечания выходят за пределы текста");
        }
        if (note.tags !== undefined && (!Array.isArray(note.tags) || note.tags.length > 50 || note.tags.some((tag) => typeof tag !== "string" || tag.length > 100))) {
          throw new Error("Некорректные категории замечания");
        }
      }
    }
  }
  const serviceTitles = parsed.data === undefined ? {} : (parsed.serviceTitles ?? {});
  if (!serviceTitles || typeof serviceTitles !== "object" || Array.isArray(serviceTitles)) throw new Error("Некорректные названия служб");
  for (const [key, title] of Object.entries(serviceTitles)) {
    assertString(key, "serviceTitles key", 100);
    assertString(title, "serviceTitles value", 500);
  }
  return {
    data,
    serviceTitles,
    commonErrors: sanitizeRichHtml(parsed.commonErrors ?? ""),
  };
}

export function safeStorageSet(storage, key, value) {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
