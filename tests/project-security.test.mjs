import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_IMPORT_BYTES,
  MAX_ITEMS_PER_SERVICE,
  MAX_NOTES_PER_ITEM,
  MAX_SERVICES,
  MAX_TEXT_LENGTH,
  buildCommonRulesHtml,
  escapeHtml,
  safeStorageSet,
  sanitizeRichHtml,
  validateImportedProject,
} from "../app/project-security.mjs";

const validItem = (overrides = {}) => ({
  id: "3-16",
  number: "16",
  text: "Тестовый текст",
  notes: [],
  ...overrides,
});
const validProject = (overrides = {}) => ({
  data: { "3": [validItem()] },
  serviceTitles: { "3": "Третий час" },
  commonErrors: "<p><strong>Замечание</strong></p>",
  ...overrides,
});

test("escapeHtml кодирует HTML и кавычки", () => {
  assert.equal(escapeHtml(`<img title="'">&`), "&lt;img title=&quot;&#39;&quot;&gt;&amp;");
});

test("sanitizeRichHtml сохраняет разрешённое форматирование", () => {
  assert.equal(
    sanitizeRichHtml('<details class="commonTopic"><summary>Тема</summary><div><strong>Текст</strong></div></details>'),
    '<details class="commonTopic"><summary>Тема</summary><div><strong>Текст</strong></div></details>',
  );
});

test("sanitizeRichHtml удаляет скрипты вместе с содержимым", () => {
  const result = sanitizeRichHtml("<p>до</p><script>alert(1)</script><p>после</p>");
  assert.equal(result, "<p>до</p><p>после</p>");
  assert.doesNotMatch(result, /alert|script/i);
});

test("sanitizeRichHtml удаляет обработчики, URL и стили", () => {
  const result = sanitizeRichHtml('<p onclick="alert(1)" style="background:url(javascript:1)"><a href="javascript:alert(1)">текст</a></p>');
  assert.equal(result, "<p>текст</p>");
});

test("sanitizeRichHtml удаляет SVG, iframe и опасные вложения", () => {
  const result = sanitizeRichHtml('<svg><script>alert(1)</script></svg><iframe srcdoc="<script>x</script>">x</iframe><p>ok</p>');
  assert.equal(result, "<p>ok</p>");
});

test("sanitizeRichHtml фильтрует классы и экранирует title", () => {
  assert.equal(
    sanitizeRichHtml('<span class="rich-replacement evil" title="a&quot; onmouseover=&quot;x">ok</span>'),
    '<span class="rich-replacement" title="a&amp;quot; onmouseover=&amp;quot;x">ok</span>',
  );
});

test("buildCommonRulesHtml формирует безопасный блок автономного отчёта", () => {
  const html = buildCommonRulesHtml('<p>Полезный текст</p><img src=x onerror="alert(1)"><script>alert(2)</script>');
  assert.match(html, /ОБЩИЕ ЗАМЕЧАНИЯ/);
  assert.match(html, /<p>Полезный текст<\/p>/);
  assert.doesNotMatch(html, /onerror|script|alert/i);
});

test("buildCommonRulesHtml не добавляет выключенный или пустой блок", () => {
  assert.equal(buildCommonRulesHtml("<p>Текст</p>", false), "");
  assert.equal(buildCommonRulesHtml("   "), "");
});

test("validateImportedProject принимает штатный проект и очищает commonErrors", () => {
  const imported = validateImportedProject(validProject({ commonErrors: "<p>ok</p><img src=x onerror=alert(1)>" }), 100);
  assert.deepEqual(imported.serviceTitles, { "3": "Третий час" });
  assert.equal(imported.commonErrors, "<p>ok</p>");
  assert.equal(imported.data["3"][0].text, "Тестовый текст");
});

test("validateImportedProject поддерживает старый формат только с data", () => {
  const imported = validateImportedProject({ "3": [validItem()] });
  assert.deepEqual(imported.serviceTitles, {});
  assert.equal(imported.data["3"][0].id, "3-16");
});

test("validateImportedProject отклоняет файл больше 2 МБ", () => {
  assert.throws(() => validateImportedProject(validProject(), MAX_IMPORT_BYTES + 1), /2 МБ/);
});

test("validateImportedProject ограничивает количество служб", () => {
  const data = Object.fromEntries(Array.from({ length: MAX_SERVICES + 1 }, (_, index) => [String(index), []]));
  assert.throws(() => validateImportedProject({ data }), /Слишком много служб/);
});

test("validateImportedProject ограничивает количество текстов", () => {
  const items = Array.from({ length: MAX_ITEMS_PER_SERVICE + 1 }, (_, index) => validItem({ id: String(index) }));
  assert.throws(() => validateImportedProject({ data: { "3": items } }), /Некорректная служба/);
});

test("validateImportedProject ограничивает размер текста", () => {
  assert.throws(
    () => validateImportedProject({ data: { "3": [validItem({ text: "x".repeat(MAX_TEXT_LENGTH + 1) })] } }),
    /Некорректное поле text/,
  );
});

test("validateImportedProject ограничивает количество замечаний", () => {
  const notes = Array.from({ length: MAX_NOTES_PER_ITEM + 1 }, (_, index) => ({ id: String(index), text: "x", start: 0, end: 1 }));
  assert.throws(() => validateImportedProject({ data: { "3": [validItem({ notes })] } }), /список замечаний/);
});

test("validateImportedProject отклоняет некорректные границы замечания", () => {
  const notes = [{ id: "n", text: "x", start: 0, end: 100 }];
  assert.throws(() => validateImportedProject({ data: { "3": [validItem({ notes })] } }), /Границы замечания/);
});

test("validateImportedProject отклоняет некорректные категории", () => {
  const notes = [{ id: "n", text: "x", start: 0, end: 1, tags: ["x".repeat(101)] }];
  assert.throws(() => validateImportedProject({ data: { "3": [validItem({ notes })] } }), /категории/);
});

test("safeStorageSet сообщает об успешном сохранении", () => {
  const values = new Map();
  assert.equal(safeStorageSet({ setItem: (key, value) => values.set(key, value) }, "key", "value"), true);
  assert.equal(values.get("key"), "value");
});

test("safeStorageSet перехватывает QuotaExceededError", () => {
  const storage = { setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.equal(safeStorageSet(storage, "key", "value"), false);
});
