"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Hour = "3" | "6";
type Note = { id: string; start: number; end: number; text: string };
type Psalm = { id: string; number: string; text: string; notes: Note[] };
type Store = Record<Hour, Psalm[]>;

const INITIAL: Store = {
  "3": ["16", "24", "50"].map((number) => ({ id: `3-${number}`, number, text: "", notes: [] })),
  "6": ["53", "54", "90"].map((number) => ({ id: `6-${number}`, number, text: "", notes: [] })),
};

function safeStore(value: unknown): Store {
  if (!value || typeof value !== "object") return INITIAL;
  const parsed = value as Store;
  return parsed["3"] && parsed["6"] ? parsed : INITIAL;
}

export default function Home() {
  const [data, setData] = useState<Store>(INITIAL);
  const [hour, setHour] = useState<Hour>("3");
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [selection, setSelection] = useState<{ psalmId: string; start: number; end: number; quote: string } | null>(null);
  const [comment, setComment] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { const saved = localStorage.getItem("psalm-review-v1"); if (saved) setData(safeStore(JSON.parse(saved))); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("psalm-review-v1", JSON.stringify(data)); }, [data, ready]);

  const noteCount = useMemo(() => [...data["3"], ...data["6"]].reduce((sum, p) => sum + p.notes.length, 0), [data]);
  const updatePsalm = (id: string, fn: (p: Psalm) => Psalm) => setData((old) => ({ ...old, [hour]: old[hour].map((p) => p.id === id ? fn(p) : p) }));

  function saveText(psalm: Psalm) {
    updatePsalm(psalm.id, (p) => ({ ...p, text: draft, notes: draft === p.text ? p.notes : [] }));
    setEditing(null);
  }
  function captureSelection(psalm: Psalm, element: HTMLDivElement) {
    const selected = window.getSelection();
    if (!selected || selected.isCollapsed || !selected.rangeCount || !element.contains(selected.anchorNode) || !element.contains(selected.focusNode)) return;
    const range = selected.getRangeAt(0);
    const before = range.cloneRange(); before.selectNodeContents(element); before.setEnd(range.startContainer, range.startOffset);
    const start = before.toString().length, quote = range.toString();
    if (quote.trim()) { setSelection({ psalmId: psalm.id, start, end: start + quote.length, quote }); setComment(""); }
  }
  function addNote() {
    if (!selection || !comment.trim()) return;
    updatePsalm(selection.psalmId, (p) => ({ ...p, notes: [...p.notes.filter((n) => selection.end <= n.start || selection.start >= n.end), { id: crypto.randomUUID(), start: selection.start, end: selection.end, text: comment.trim() }].sort((a,b) => a.start-b.start) }));
    setSelection(null); window.getSelection()?.removeAllRanges();
  }
  function renderText(psalm: Psalm) {
    const parts: React.ReactNode[] = []; let cursor = 0;
    psalm.notes.forEach((note) => {
      if (note.start > cursor) parts.push(psalm.text.slice(cursor, note.start));
      parts.push(<mark key={note.id} className="annotated" tabIndex={0}>{psalm.text.slice(note.start, note.end)}<span className="tooltip" role="tooltip">{note.text}</span></mark>);
      cursor = note.end;
    });
    parts.push(psalm.text.slice(cursor)); return parts;
  }
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `proverka-psalmov-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
  }
  async function importData(file?: File) {
    if (!file) return;
    try { setData(safeStore(JSON.parse(await file.text()))); } catch { alert("Не удалось прочитать файл. Выберите резервную копию JSON."); }
  }

  return <main>
    <header className="topbar"><div><p className="eyebrow">РАЗБОР ЧТЕНИЯ</p><h1>Псалмы часов</h1></div><div className="actions"><span className="saved"><i/> Сохранено · {noteCount} замечаний</span><button className="ghost" onClick={() => fileRef.current?.click()}>Импорт</button><button className="dark" onClick={exportData}>Скачать копию</button><input ref={fileRef} hidden type="file" accept="application/json" onChange={(e) => importData(e.target.files?.[0])}/></div></header>
    <section className="hero"><div><p className="kicker">Рабочая тетрадь</p><h2>Слушайте внимательно.<br/><em>Отмечайте точно.</em></h2><p className="lead">Вставьте текст псалма, выделите ошибочное слово или фразу и добавьте пояснение. Все изменения сохраняются автоматически.</p></div><div className="steps"><span>01</span><p><b>Добавьте текст</b><br/>кнопкой «Вставить текст»</p><span>02</span><p><b>Выделите фрагмент</b><br/>во время прослушивания</p><span>03</span><p><b>Опишите ошибку</b><br/>она появится при наведении</p></div></section>
    <nav className="hourTabs" aria-label="Выбор часа">{(["3","6"] as Hour[]).map((h) => <button key={h} className={hour===h?"active":""} onClick={() => {setHour(h);setSelection(null)}}><small>ЧАС</small><strong>{h}</strong><span>{data[h].reduce((s,p)=>s+p.notes.length,0)} замечаний</span></button>)}</nav>
    <section className="workspace"><div className="sectionTitle"><span>0{hour}</span><div><p>ПСАЛМЫ</p><h3>{hour}-й час</h3></div></div><div className="psalms">{data[hour].map((psalm) => <article className="psalmCard" key={psalm.id}>
      <div className="cardHead"><div><p>ПСАЛОМ</p><h4>{psalm.number}</h4></div><span>{psalm.notes.length?`${psalm.notes.length} замеч.`:"Без замечаний"}</span></div>
      {editing===psalm.id ? <div className="editor"><textarea autoFocus value={draft} onChange={(e)=>setDraft(e.target.value)} placeholder="Вставьте сюда полный текст псалма…"/><div><button className="ghost" onClick={()=>setEditing(null)}>Отмена</button><button className="dark" onClick={()=>saveText(psalm)}>Сохранить текст</button></div><p>При изменении текста прежние отметки этого псалма будут удалены.</p></div> : psalm.text ? <><div className="psalmText" onMouseUp={(e)=>captureSelection(psalm,e.currentTarget)}>{renderText(psalm)}</div><div className="cardFoot"><button onClick={()=>{setEditing(psalm.id);setDraft(psalm.text)}}>Изменить текст</button><span>Выделите фразу, чтобы оставить замечание</span></div></> : <button className="empty" onClick={()=>{setEditing(psalm.id);setDraft("")}}><b>＋</b><span><strong>Вставить текст псалма</strong><small>Текст нужен для разметки ошибок</small></span></button>}
      {psalm.notes.length>0 && <div className="notesList">{psalm.notes.map((n,i)=><div key={n.id}><b>{i+1}</b><p><strong>«{psalm.text.slice(n.start,n.end)}»</strong><br/>{n.text}</p><button aria-label="Удалить замечание" onClick={()=>updatePsalm(psalm.id,p=>({...p,notes:p.notes.filter(x=>x.id!==n.id)}))}>×</button></div>)}</div>}
    </article>)}</div></section>
    {selection && <div className="modalShade" onMouseDown={()=>setSelection(null)}><section className="modal" onMouseDown={(e)=>e.stopPropagation()}><p>НОВОЕ ЗАМЕЧАНИЕ</p><h3>«{selection.quote}»</h3><label>В чём ошибка?<textarea autoFocus value={comment} onChange={(e)=>setComment(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))addNote()}} placeholder="Например: неверное ударение, пропущен звук…"/></label><div><button className="ghost" onClick={()=>setSelection(null)}>Отмена</button><button className="dark" onClick={addNote} disabled={!comment.trim()}>Добавить комментарий</button></div><small>Ctrl / ⌘ + Enter — сохранить</small></section></div>}
    <footer>Данные хранятся в этом браузере. Для переноса на другое устройство скачайте копию.</footer>
  </main>;
}
