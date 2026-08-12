"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Hour = "3" | "6";
type Note = { id: string; start: number; end: number; text: string };
type Psalm = { id: string; number: string; text: string; notes: Note[] };
type Store = Record<Hour, Psalm[]>;

const TEXTS: Record<string, string> = {
  "16": `Услыши, Господи, правду мою, вонми молению моему, внуши молитву мою не во устнах льстивых. От лица Твоего судьба моя изыдет, очи мои да видита правоты. Искусил еси сердце мое, посетил еси нощию, искусил мя еси, и не обретеся во мне неправда. Яко да не возглаголют уста моя дел человеческих, за словеса устен Твоих аз сохраних пути жестоки. Соверши стопы моя во стезях Твоих, да не подвижутся стопы моя. Аз воззвах, яко услышал мя еси, Боже: приклони ухо Твое мне и услыши глаголы моя. Удиви милости Твоя, спасаяй уповающия на Тя от противящихся деснице Твоей. Сохрани мя, Господи, яко зеницу ока, в крове крилу Твоею покрыеши мя, от лица нечестивых, острастших мя. Врази мои душу мою одержаша, тук свой затвориша, уста их глаголаша гордыню. Изгонящии мя ныне обыдоша мя, очи свои возложиша уклонити на землю. Объяша мя яко лев готов на лов и яко скимен обитаяй в тайных. Воскресни, Господи, предвари я и запни им, избави душу мою от нечестиваго, оружие Твое от враг руки Твоея. Господи, от малых от земли раздели я в животе их, и сокровенных Твоих исполнися чрево их; насытишася сынов и оставиша останки младенцем своим. Аз же правдою явлюся лицу Твоему, насыщуся, внегда явити ми ся славе Твоей.`,
  "24": `К Тебе, Господи, воздвигох душу мою. Боже мой, на Тя уповах, да не постыжуся во век, ниже да посмеют ми ся врази мои. Ибо вси терпящии Тя не постыдятся. Да постыдятся беззаконнующии вотще. Пути Твоя, Господи, скажи ми и стезям Твоим научи мя. Настави мя на истину Твою и научи мя, яко Ты еси Бог Спас мой, и Тебе терпех весь день. Помяни щедроты Твоя, Господи, и милости Твоя, яко от века суть. Грех юности моея и неведения моего не помяни; по милости Твоей помяни мя Ты, ради благости Твоея, Господи. Благ и прав Господь, сего ради законоположит согрешающим на пути. Наставит кроткия на суд, научит кроткия путем Своим. Вси путие Господни милость и истина взыскающим завета Его и свидения Его. Ради имене Твоего, Господи, и очисти грех мой, мног бо есть. Кто есть человек бояйся Господа? Законоположит ему на пути, егоже изволи. Душа его во благих водворится, и семя его наследит землю. Держава Господь боящихся Его, и завет Его явит им. Очи мои выну ко Господу, яко Той исторгнет от сети нозе мои. Призри на мя и помилуй мя, яко единород и нищ есмь аз. Скорби сердца моего умножишася, от нужд моих изведи мя. Виждь смирение мое и труд мой, и остави вся грехи моя. Виждь враги моя, яко умножишася и ненавидением неправедным возненавидеша мя. Сохрани душу мою и избави мя, да не постыжуся, яко уповах на Тя. Незлобивии и правии прилепляхуся мне, яко потерпех Тя, Господи. Избави, Боже, Израиля от всех скорбей его.`,
  "50": `Помилуй мя, Боже, по велицей милости Твоей, и по множеству щедрот Твоих очисти беззаконие мое. Наипаче омый мя от беззакония моего и от греха моего очисти мя. Яко беззаконие мое аз знаю и грех мой предо мною есть выну. Тебе Единому согреших и лукавое пред Тобою сотворих, яко да оправдишися во словесех Твоих и победиши, внегда судити Ти. Се бо в беззакониих зачат есмь, и во гресех роди мя мати моя. Се бо истину возлюбил еси, безвестная и тайная премудрости Твоея явил ми еси. Окропиши мя иссопом, и очищуся; омыеши мя, и паче снега убелюся. Слуху моему даси радость и веселие, возрадуются кости смиренныя. Отврати лице Твое от грех моих и вся беззакония моя очисти. Сердце чисто созижди во мне, Боже, и дух прав обнови во утробе моей. Не отвержи мене от лица Твоего и Духа Твоего Святаго не отыми от мене. Воздаждь ми радость спасения Твоего и Духом Владычним утверди мя. Научу беззаконныя путем Твоим, и нечестивии к Тебе обратятся. Избави мя от кровей, Боже, Боже спасения моего, возрадуется язык мой правде Твоей. Господи, устне мои отверзеши, и уста моя возвестят хвалу Твою. Яко аще бы восхотел еси жертвы, дал бых убо; всесожжения не благоволиши. Жертва Богу дух сокрушен, сердце сокрушенно и смиренно Бог не уничижит. Ублажи, Господи, благоволением Твоим Сиона, и да созиждутся стены Иерусалимския. Тогда благоволиши жертву правды, возношение и всесожегаемая; тогда возложат на олтарь Твой тельцы.`,
  "53": `Боже, во имя Твое спаси мя и в силе Твоей суди ми. Боже, услыши молитву мою, внуши глаголы уст моих. Яко чуждии восташа на мя и крепцыи взыскаша душу мою, и не предложиша Бога пред собою. Се бо Бог помогает ми, и Господь Заступник души моей. Отвратит злая врагом моим; истиною Твоею потреби их. Волею пожру Тебе, исповемся имени Твоему, Господи, яко благо. Яко от всякия печали избавил мя еси, и на враги моя воззре око мое.`,
  "54": `Внуши, Боже, молитву мою и не презри моления моего. Вонми ми и услыши мя. Возскорбех печалию моею и смятохся от гласа вражия и от стужения грешнича. Яко уклониша на мя беззаконие и во гневе враждоваху ми. Сердце мое смятеся во мне, и боязнь смерти нападе на мя. Страх и трепет прииде на мя, и покры мя тьма. И рех: кто даст ми криле яко голубине? И полещу, и почию. Се удалихся бегая и водворихся в пустыни. Чаях Бога, спасающаго мя от малодушия и от бури. Потопи, Господи, и раздели языки их, яко видех беззаконие и пререкание во граде. Днем и нощию обыдет и по стенам его; беззаконие и труд посреде его и неправда. И не оскуде от стогн его лихва и лесть. Яко аще бы враг поносил ми, претерпел бых убо; и аще бы ненавидяй мя на мя велеречевал, укрыл бых ся от него. Ты же, человече равнодушне, владыко мой и знаемый мой, иже купно наслаждался еси со мною брашен, в дому Божии ходихом единомышлением. Да приидет же смерть на ня, и да снидут во ад живи, яко лукавство в жилищах их, посреде их. Аз к Богу воззвах, и Господь услыша мя. Вечер и заутра и полудне повем и возвещу, и услышит глас мой. Избавит миром душу мою от приближающихся мне, яко во мнозе бяху со мною. Услышит Бог и смирит я, Сый прежде век. Несть бо им изменения, яко не убояшася Бога. Простре руку Свою на воздаяние, оскверниша завет Его. Разделишася от гнева лица Его, и приближишася сердца их; умякнуша словеса их паче елеа, и та суть стрелы. Возверзи на Господа печаль твою, и Той тя препитает; не даст в век молвы праведнику. Ты же, Боже, низведеши их во студенец истления. Мужие кровей и льсти не преполовят дней своих; аз же, Господи, уповаю на Тя.`,
  "90": `Живый в помощи Вышняго, в крове Бога Небеснаго водворится. Речет Господеви: Заступник мой еси и Прибежище мое, Бог мой, и уповаю на Него. Яко Той избавит тя от сети ловчи и от словесе мятежна. Плещма Своима осенит тя, и под криле Его надеешися; оружием обыдет тя истина Его. Не убоишися от страха нощнаго, от стрелы летящия во дни, от вещи во тме преходящия, от сряща и беса полуденнаго. Падет от страны твоея тысяща, и тма одесную тебе, к тебе же не приближится. Обаче очима твоима смотриши и воздаяние грешников узриши. Яко Ты, Господи, упование мое; Вышняго положил еси прибежище твое. Не приидет к тебе зло, и рана не приближится телеси твоему. Яко Ангелом Своим заповесть о тебе, сохранити тя во всех путех твоих. На руках возмут тя, да не когда преткнеши о камень ногу твою. На аспида и василиска наступиши и попереши льва и змия. Яко на Мя упова, и избавлю и; покрыю и, яко позна имя Мое. Воззовет ко Мне, и услышу его; с ним есмь в скорби, изму его и прославлю его. Долготою дней исполню его и явлю ему спасение Мое.`,
};

const INITIAL: Store = {
  "3": ["16", "24", "50"].map((number) => ({ id: `3-${number}`, number, text: TEXTS[number], notes: [] })),
  "6": ["53", "54", "90"].map((number) => ({ id: `6-${number}`, number, text: TEXTS[number], notes: [] })),
};

function safeStore(value: unknown): Store {
  if (!value || typeof value !== "object") return INITIAL;
  const parsed = value as Store;
  if (!parsed["3"] || !parsed["6"]) return INITIAL;
  return {"3": parsed["3"].map(p => ({...p, text: p.text || TEXTS[p.number] || ""})), "6": parsed["6"].map(p => ({...p, text: p.text || TEXTS[p.number] || ""}))};
}

export default function Home() {
  const [data, setData] = useState<Store>(INITIAL);
  const [hour, setHour] = useState<Hour>("3");
  const [openPsalm, setOpenPsalm] = useState<Record<Hour, string>>({"3":"3-16", "6":"6-53"});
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
  function exportStandaloneHtml() {
    const created = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "long", year: "numeric" }).format(new Date());
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] || char);
    const countForHour = (h: Hour) => data[h].reduce((sum, psalm) => sum + psalm.notes.length, 0);
    const markedText = (psalm: Psalm) => {
      let result = "", cursor = 0;
      for (const note of [...psalm.notes].sort((a, b) => a.start - b.start)) {
        result += escapeHtml(psalm.text.slice(cursor, note.start));
        result += `<mark class="note" tabindex="0">${escapeHtml(psalm.text.slice(note.start, note.end))}<span class="tip" role="tooltip">${escapeHtml(note.text)}</span></mark>`;
        cursor = note.end;
      }
      return result + escapeHtml(psalm.text.slice(cursor));
    };
    const hoursHtml = (["3", "6"] as Hour[]).map((h) => `<button class="${h === "3" ? "active" : ""}" data-hour="${h}" aria-pressed="${h === "3"}"><strong>${h}-й час</strong><span>${countForHour(h)} замечаний</span></button>`).join("");
    const psalmTabsHtml = (["3", "6"] as Hour[]).map((h) => `<nav class="psalms" data-psalm-tabs="${h}"${h === "3" ? "" : " hidden"}>${data[h].map((psalm, index) => `<button class="${index === 0 ? "active" : ""}" data-psalm="${escapeHtml(psalm.id)}" data-hour="${h}" aria-pressed="${index === 0}"><strong>Псалом ${escapeHtml(psalm.number)}</strong><span>${psalm.notes.length ? `${psalm.notes.length} замеч.` : "Без замечаний"}</span></button>`).join("")}</nav>`).join("");
    const pagesHtml = (["3", "6"] as Hour[]).flatMap((h) => data[h].map((psalm, index) => {
      const notes = psalm.notes.length ? `<div class="list">${psalm.notes.map((note, noteIndex) => `<div class="item"><b>${noteIndex + 1}</b><p><strong>«${escapeHtml(psalm.text.slice(note.start, note.end))}»</strong><br>${escapeHtml(note.text)}</p></div>`).join("")}</div>` : `<div class="empty">К этому псалму замечаний нет.</div>`;
      return `<article data-page="${escapeHtml(psalm.id)}" data-hour="${h}"${h === "3" && index === 0 ? "" : " hidden"}><div class="head"><h2>Псалом ${escapeHtml(psalm.number)}</h2><span>${psalm.notes.length ? `${psalm.notes.length} замечаний` : "Без замечаний"}</span></div><div class="text">${markedText(psalm)}</div>${notes}</article>`;
    })).join("");
    const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Псалмы 3-го и 6-го часа — замечания</title><style>
:root{--ink:#17211f;--paper:#f4f1e8;--line:#d2ccbd;--red:#a43e2f;--green:#38564d}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Arial,sans-serif}button{font:inherit;cursor:pointer}.top{padding:28px clamp(20px,7vw,100px);display:flex;justify-content:space-between;align-items:end;border-bottom:1px solid var(--line);background:#f8f6ef}.eyebrow{margin:0 0 7px;color:var(--red);font-size:10px;font-weight:800;letter-spacing:.22em}.top h1{margin:0;font:700 clamp(25px,4vw,40px) Georgia,serif}.date{font-size:12px;color:#6f7874}.intro{padding:36px clamp(20px,7vw,100px) 28px}.intro p{max-width:720px;line-height:1.65;color:#59635f}.tabs{display:grid;grid-template-columns:1fr 1fr;padding:0 clamp(20px,7vw,100px);border-block:1px solid var(--line)}.tabs button,.psalms button{border:0;border-left:1px solid var(--line);background:transparent;padding:18px 24px;text-align:left}.tabs button:last-child{border-right:1px solid var(--line)}.tabs strong{font:38px Georgia}.tabs span{margin-left:16px;font-size:11px;color:#77807c}.tabs .active{background:var(--green);color:white}.tabs .active span{color:#dce5e1}.content{padding:42px clamp(20px,7vw,100px) 80px}.psalms{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);border-bottom:0}.psalms button{border-left:0;border-right:1px solid var(--line);background:#eee9dd}.psalms button:last-child{border-right:0}.psalms strong{font:31px Georgia;color:var(--red)}.psalms span{display:block;margin-top:4px;font-size:10px;color:#747d79}.psalms .active{background:#faf8f2;box-shadow:inset 0 4px var(--green)}article{background:#faf8f2;border:1px solid var(--line)}.head{padding:19px 28px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center}.head h2{font:34px Georgia;margin:0}.head span{font-size:11px;color:#737c78}.text{padding:34px clamp(22px,5vw,70px);font:19px/1.95 Georgia,serif;white-space:pre-wrap}.note{position:relative;background:#e8b55d;border-bottom:2px solid #9a4e2e;padding:1px 0}.tip{visibility:hidden;opacity:0;position:absolute;z-index:5;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);width:min(260px,80vw);padding:12px 14px;background:var(--ink);color:#fff;font:12px/1.5 Arial;border-radius:2px;transition:.15s}.note:hover .tip,.note:focus .tip,.note.open .tip{visibility:visible;opacity:1}.list{border-top:1px solid var(--line);padding:16px 28px 24px}.item{display:grid;grid-template-columns:25px 1fr;gap:10px;padding:11px 0;border-bottom:1px solid #e2ded4;font-size:13px;line-height:1.55}.item b{color:var(--red)}.item p{margin:0}.empty{padding:42px;color:#78817d;text-align:center}footer{padding:22px;text-align:center;border-top:1px solid var(--line);font-size:11px;color:#77807c}@media(max-width:600px){.top{display:block}.date{margin-top:14px}.tabs{padding:0}.tabs button{padding:15px}.tabs strong{font-size:30px}.tabs span{display:block;margin:4px 0 0}.content{padding:28px 12px 55px}.psalms button{padding:13px 10px}.text{padding:25px 19px;font-size:18px}.tip{position:fixed;left:16px;right:16px;bottom:18px;transform:none;width:auto}.head{padding:16px 20px}}
</style></head><body><header class="top"><div><p class="eyebrow">ПСАЛМЫ ЧАСОВ</p><h1>3-й и 6-й час</h1></div><div class="date">Подготовлено: ${created}</div></header><section class="intro"><p>В тексте отмечены фрагменты, к которым оставлены замечания. Наведите указатель на выделение или нажмите на него, чтобы прочитать комментарий.</p></section><nav class="tabs" id="hours">${hoursHtml}</nav><main class="content">${psalmTabsHtml}<section id="pages">${pagesHtml}</section></main><footer>Автономный документ · подключение к интернету не требуется</footer>
<script>(()=>{const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];const showHour=h=>{qa("[data-hour]").forEach(el=>{if(el.matches(".tabs button")){const on=el.dataset.hour===h;el.classList.toggle("active",on);el.setAttribute("aria-pressed",String(on))}else if(el.matches("[data-psalm-tabs]")){el.hidden=el.dataset.psalmTabs!==h}});const tabs=q('[data-psalm-tabs="'+h+'"]');const selected=q("button.active",tabs)||q("button",tabs);if(selected)showPsalm(selected.dataset.psalm,h)};const showPsalm=(id,h)=>{const tabs=q('[data-psalm-tabs="'+h+'"]');qa("button",tabs).forEach(el=>{const on=el.dataset.psalm===id;el.classList.toggle("active",on);el.setAttribute("aria-pressed",String(on))});qa("[data-page]").forEach(el=>{el.hidden=el.dataset.page!==id})};document.addEventListener("click",e=>{const target=e.target instanceof Element?e.target:null;if(!target)return;const hourButton=target.closest(".tabs [data-hour]");const psalmButton=target.closest("[data-psalm]");const note=target.closest(".note");if(hourButton)showHour(hourButton.dataset.hour);if(psalmButton)showPsalm(psalmButton.dataset.psalm,psalmButton.dataset.hour);if(note){qa(".note.open").forEach(el=>{if(el!==note)el.classList.remove("open")});note.classList.toggle("open")}})})();<\/script></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `psalmy-s-zamechaniyami-${new Date().toISOString().slice(0,10)}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importData(file?: File) {
    if (!file) return;
    try { setData(safeStore(JSON.parse(await file.text()))); } catch { alert("Не удалось прочитать файл. Выберите резервную копию JSON."); }
  }

  return <main>
    <header className="topbar"><div><p className="eyebrow">ПСАЛМЫ ЧАСОВ</p><h1>3-й и 6-й час</h1></div><div className="actions"><span className="saved"><i/> Сохранено · {noteCount} замечаний</span><button className="ghost" onClick={() => fileRef.current?.click()}>Импорт</button><button className="ghost" onClick={exportData}>Резервная копия</button><button className="dark" onClick={exportStandaloneHtml}>Скачать заполненный HTML</button><input ref={fileRef} hidden type="file" accept="application/json" onChange={(e) => importData(e.target.files?.[0])}/></div></header>
    <section className="hero"><div><p className="kicker">Рабочая тетрадь</p><h2>Псалмы 3-го<br/>и <em>6-го часа</em></h2><p className="lead">Тексты псалмов и комментарии к отдельным фрагментам чтения.</p></div><div className="steps"><span>01</span><p><b>Выберите час</b><br/>и откройте нужный псалом</p><span>02</span><p><b>Найдите выделенный фрагмент</b><br/>в тексте или в списке замечаний</p><span>03</span><p><b>Наведите указатель</b><br/>на выделение, чтобы прочитать комментарий</p></div></section>
    <nav className="hourTabs" aria-label="Выбор часа">{(["3","6"] as Hour[]).map((h) => <button key={h} className={hour===h?"active":""} onClick={() => {setHour(h);setSelection(null)}}><small>ЧАС</small><strong>{h}</strong><span>{data[h].reduce((s,p)=>s+p.notes.length,0)} замечаний</span></button>)}</nav>
    <section className="workspace"><div className="sectionTitle"><span>0{hour}</span><div><p>ПСАЛМЫ</p><h3>{hour}-й час</h3></div></div>
    <nav className="psalmTabs" aria-label={`Псалмы ${hour}-го часа`}>{data[hour].map((psalm) => <button key={psalm.id} className={openPsalm[hour]===psalm.id?"active":""} onClick={()=>{setOpenPsalm(old=>({...old,[hour]:psalm.id}));setSelection(null)}}><span>Псалом</span><strong>{psalm.number}</strong><small>{psalm.notes.length ? `${psalm.notes.length} замеч.` : "Без замечаний"}</small></button>)}</nav>
    <div className="psalms">{data[hour].filter(psalm=>psalm.id===openPsalm[hour]).map((psalm) => <article className="psalmCard" key={psalm.id}>
      <div className="cardHead"><div><p>ПСАЛОМ</p><h4>{psalm.number}</h4></div><span>{psalm.notes.length?`${psalm.notes.length} замеч.`:"Без замечаний"}</span></div>
      {editing===psalm.id ? <div className="editor"><textarea autoFocus value={draft} onChange={(e)=>setDraft(e.target.value)} placeholder="Вставьте сюда полный текст псалма…"/><div><button className="ghost" onClick={()=>setEditing(null)}>Отмена</button><button className="dark" onClick={()=>saveText(psalm)}>Сохранить текст</button></div><p>При изменении текста прежние отметки этого псалма будут удалены.</p></div> : psalm.text ? <><div className="psalmText" onMouseUp={(e)=>captureSelection(psalm,e.currentTarget)}>{renderText(psalm)}</div><div className="cardFoot"><button onClick={()=>{setEditing(psalm.id);setDraft(psalm.text)}}>Изменить текст</button><span>Выделите фразу, чтобы оставить замечание</span></div></> : <button className="empty" onClick={()=>{setEditing(psalm.id);setDraft("")}}><b>＋</b><span><strong>Вставить текст псалма</strong><small>Текст нужен для разметки ошибок</small></span></button>}
      {psalm.notes.length>0 && <div className="notesList">{psalm.notes.map((n,i)=><div key={n.id}><b>{i+1}</b><p><strong>«{psalm.text.slice(n.start,n.end)}»</strong><br/>{n.text}</p><button aria-label="Удалить замечание" onClick={()=>updatePsalm(psalm.id,p=>({...p,notes:p.notes.filter(x=>x.id!==n.id)}))}>×</button></div>)}</div>}
    </article>)}</div></section>
    {selection && <div className="modalShade" onMouseDown={()=>setSelection(null)}><section className="modal" onMouseDown={(e)=>e.stopPropagation()}><p>НОВОЕ ЗАМЕЧАНИЕ</p><h3>«{selection.quote}»</h3><label>В чём ошибка?<textarea autoFocus value={comment} onChange={(e)=>setComment(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))addNote()}} placeholder="Например: неверное ударение, пропущен звук…"/></label><div><button className="ghost" onClick={()=>setSelection(null)}>Отмена</button><button className="dark" onClick={addNote} disabled={!comment.trim()}>Добавить комментарий</button></div><small>Ctrl / ⌘ + Enter — сохранить</small></section></div>}
    <footer>Данные хранятся в этом браузере. Для переноса на другое устройство скачайте копию.</footer>
  </main>;
}
