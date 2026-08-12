import { writeFileSync } from "node:fs";

const numbers = [3, 37, 62, 87, 102, 142, 5, 89, 100, 83, 84, 85];
const entities = {"&shy;":"", "&nbsp;":" ", "&amp;":"&", "&quot;":"\"", "&#39;":"'"};

async function fetchPage(number) {
  const response=await fetch(`https://azbyka.ru/biblia/?Ps.${number}&c~r`);
  if(!response.ok) throw new Error(`HTTP ${response.status} for Psalm ${number}`);
  return response.text();
}

function civilize(value) {
  return value
    .replace(/<span[^>]*>.*?<\/span>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:shy|nbsp|amp|quot|#39);/g, token => entities[token] ?? token)
    .replace(/ѣ/g,"е").replace(/Ѣ/g,"Е").replace(/і/g,"и").replace(/І/g,"И")
    .replace(/i/g,"и").replace(/I/g,"И").replace(/ѳ/g,"ф").replace(/Ѳ/g,"Ф")
    .replace(/ѵ/g,"и").replace(/Ѵ/g,"И").replace(/ъ(?=[\s.,;:!?]|$)/g, "")
    .replace(/\u00ad/g, "").replace(/\s+/g," ").trim();
}

const entries=[];
for (const number of numbers) {
  const html=await fetchPage(number);
  const verses=[...html.matchAll(new RegExp(`data-verse="Ps\\.${number}:\\d+"[\\s\\S]*?class="verse lang-c[^>]*>([\\s\\S]*?)<span class="icon-check`,"g"))]
    .map(match=>civilize(match[1])).filter(Boolean);
  if(!verses.length) throw new Error(`No verses for Psalm ${number}`);
  entries.push(`  ${JSON.stringify(String(number))}: ${JSON.stringify(verses.join(" "))}`);
}
writeFileSync(new URL("../app/hour-psalms.ts", import.meta.url), `export const HOUR_PSALMS: Record<string,string> = {\n${entries.join(",\n")}\n};\n`);
