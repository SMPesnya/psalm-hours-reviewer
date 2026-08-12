"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HOUR_PSALMS } from "./hour-psalms";
import { MAX_IMPORT_BYTES, buildCommonRulesHtml, escapeHtml, safeStorageSet, sanitizeRichHtml, validateImportedProject } from "./project-security.mjs";

type Hour = string;
type ErrorTag = string;
type Note = { id: string; start: number; end: number; text: string; quote?: string; tags?: ErrorTag[] };
type Psalm = { id: string; number: string; title?: string; kind?: "psalm" | "prayer"; text: string; notes: Note[] };
type Store = Record<string, Psalm[]>;
const HOURS: Hour[] = ["sixpsalms","1","3","6","9"];
const defaultHourTitle = (hour:Hour) => hour === "sixpsalms" ? "Шестопсалмие" : `${hour}-й час`;

const TEXTS: Record<string, string> = {
  "16": `Услы́ши, Го́споди, пра́вду мою́, вонми́ моле́нию моему́, внуши́ моли́тву мою́ не во устна́х льсти́вых. От лица́ Твоего́ судьба́ моя́ изы́дет, о́чи мои́ да ви́дита правоты́. Искуси́л еси́ се́рдце мое́, посети́л еси́ но́щию, искуси́л мя еси́, и не обре́теся во мне непра́вда. Я́ко да не возглаго́лют уста́ моя́ дел челове́ческих, за словеса́ усте́н Твои́х аз сохрани́х пути́ же́стоки. Соверши́ стопы́ моя́ во стезя́х Твои́х, да не подви́жутся стопы́ моя́. Аз воззва́х, я́ко услы́шал мя еси́, Бо́же: приклони́ у́хо Твое́ мне и услы́ши глаго́лы моя́. Удиви́ ми́лости Твоя́, спаса́яй упова́ющия на Тя от проти́вящихся десни́це Твое́й. Сохрани́ мя, Го́споди, я́ко зе́ницу о́ка, в кро́ве крилу́ Твое́ю покры́еши мя, от лица́ нечести́вых, остра́стших мя. Врази́ мои́ ду́шу мою́ одержа́ша, тук свой затвори́ша, уста́ их глаго́лаша горды́ню. Изгоня́щии мя ны́не обыдо́ша мя, о́чи свои́ возложи́ша уклони́ти на зе́млю. Объя́ша мя я́ко лев гото́в на лов и я́ко ски́мен обита́яй в та́йных. Воскресни́, Го́споди, предвари́ я и запни́ им, изба́ви ду́шу мою́ от нечести́ваго, ору́жие Твое́ от враг руки́ Твоея́. Го́споди, от ма́лых от земли́ раздели́ я в животе́ их, и сокрове́нных Твои́х испо́лнися чре́во их; насы́тишася сыно́в и оста́виша оста́нки младе́нцем свои́м. Аз же пра́вдою явлю́ся лицу́ Твоему́, насы́щуся, внегда́ яви́ти ми ся сла́ве Твое́й.`,
  "24": `К Тебе́, Го́споди, воздвиго́х ду́шу мою́. Бо́же мой, на Тя упова́х, да не постыжу́ся во век, ниже́ да посмею́т ми ся врази́ мои́. И́бо вси терпя́щии Тя не постыдя́тся. Да постыдя́тся беззако́ннующии вотще́. Пути́ Твоя́, Го́споди, скажи́ ми и стезя́м Твои́м научи́ мя. Наста́ви мя на и́стину Твою́ и научи́ мя, я́ко Ты еси́ Бог Спас мой, и Тебе́ терпе́х весь день. Помяни́ щедро́ты Твоя́, Го́споди, и ми́лости Твоя́, я́ко от ве́ка суть. Грех ю́ности моея́ и неве́дения моего́ не помяни́; по ми́лости Твое́й помяни́ мя Ты, ра́ди бла́гости Твоея́, Го́споди. Благ и прав Госпо́дь, сего́ ра́ди законоположи́т согреша́ющим на пути́. Наста́вит кро́ткия на суд, научи́т кро́ткия путе́м Свои́м. Вси путие́ Госпо́дни ми́лость и и́стина взыска́ющим заве́та Его́ и свиде́ния Его́. Ра́ди и́мене Твоего́, Го́споди, и очи́сти грех мой, мног бо есть. Кто есть челове́к боя́йся Го́спода? Законоположи́т ему́ на пути́, его́же изво́ли. Душа́ его́ во благи́х водвори́тся, и се́мя его́ насле́дит зе́млю. Держа́ва Госпо́дь боя́щихся Его́, и заве́т Его́ яви́т им. О́чи мои́ вы́ну ко Го́споду, я́ко Той исто́ргнет от се́ти но́зе мои́. При́зри на мя и поми́луй мя, я́ко единоро́д и нищ есмь аз. Ско́рби се́рдца моего́ умно́жишася, от нужд мои́х изведи́ мя. Виждь смире́ние мое́ и труд мой, и оста́ви вся грехи́ моя́. Виждь враги́ моя́, я́ко умно́жишася и ненавиде́нием непра́ведным возненави́деша мя. Сохрани́ ду́шу мою́ и изба́ви мя, да не постыжу́ся, я́ко упова́х на Тя. Незло́бивии и пра́вии прилепля́хуся мне, я́ко потерпе́х Тя, Го́споди. Изба́ви, Бо́же, Изра́иля от всех скорбе́й его́.`,
  "50": `Поми́луй мя, Бо́же, по вели́цей ми́лости Твое́й, и по мно́жеству щедро́т Твои́х очи́сти беззако́ние мое́. Наипа́че омы́й мя от беззако́ния моего́ и от греха́ моего́ очи́сти мя. Я́ко беззако́ние мое́ аз зна́ю и грех мой предо мно́ю есть вы́ну. Тебе́ Еди́ному согреши́х и лука́вое пред Тобо́ю сотвори́х, я́ко да оправди́шися во словесе́х Твои́х и победи́ши, внегда́ суди́ти Ти. Се бо в беззако́ниих зача́т есмь, и во гресе́х роди́ мя ма́ти моя́. Се бо и́стину возлюби́л еси́, безве́стная и та́йная прему́дрости Твоея́ яви́л ми еси́. Окропи́ши мя иссо́пом, и очи́щуся; омы́еши мя, и па́че сне́га убелю́ся. Слу́ху моему́ да́си ра́дость и весе́лие, возра́дуются ко́сти смире́нныя. Отврати́ лице́ Твое́ от грех мои́х и вся беззако́ния моя́ очи́сти. Се́рдце чи́сто сози́жди во мне, Бо́же, и дух прав обнови́ во утро́бе мое́й. Не отве́ржи мене́ от лица́ Твоего́ и Ду́ха Твоего́ Свята́го не отыми́ от мене́. Возда́ждь ми ра́дость спасе́ния Твоего́ и Ду́хом Влады́чним утверди́ мя. Научу́ беззако́нныя путе́м Твои́м, и нечести́вии к Тебе́ обратя́тся. Изба́ви мя от крове́й, Бо́же, Бо́же спасе́ния моего́, возра́дуется язы́к мой пра́вде Твое́й. Го́споди, устне́ мои́ отве́рзеши, и уста́ моя́ возвестя́т хвалу́ Твою́. Я́ко а́ще бы восхоте́л еси́ же́ртвы, дал бых у́бо; всесожже́ния не благоволи́ши. Же́ртва Бо́гу дух сокруше́н, се́рдце сокруше́нно и смире́нно Бог не уничижи́т. Ублажи́, Го́споди, благоволе́нием Твои́м Сио́на, и да сози́ждутся сте́ны Иерусали́мския. Тогда́ благоволи́ши же́ртву пра́вды, возноше́ние и всесожега́емая; тогда́ возложа́т на олта́рь Твой тельцы́.`,
  "53": `Бо́же, во и́мя Твое́ спаси́ мя и в си́ле Твое́й суди́ ми. Бо́же, услы́ши моли́тву мою́, внуши́ глаго́лы уст мои́х. Я́ко чу́ждии воста́ша на мя и кре́пцыи взыска́ша ду́шу мою́, и не предложи́ша Бо́га пред собо́ю. Се бо Бог помога́ет ми, и Госпо́дь Засту́пник души́ мое́й. Отврати́т зла́я враго́м мои́м; и́стиною Твое́ю потреби́ их. Во́лею пожру́ Тебе́, испове́мся и́мени Твоему́, Го́споди, я́ко бла́го. Я́ко от вся́кия печа́ли изба́вил мя еси́, и на враги́ моя́ воззре́ о́ко мое́.`,
  "54": `Внуши́, Бо́же, моли́тву мою́ и не пре́зри моле́ния моего́. Вонми́ ми и услы́ши мя. Возскорбе́х печа́лию мое́ю и смято́хся от гла́са вра́жия и от стуже́ния гре́шнича. Я́ко уклони́ша на мя беззако́ние и во гне́ве враждова́ху ми. Се́рдце мое́ смяте́ся во мне, и боя́знь сме́рти нападе́ на мя. Страх и тре́пет прии́де на мя, и покры́ мя тьма. И рех: кто даст ми криле́ я́ко голуби́не? И полещу́, и почи́ю. Се удали́хся бе́гая и водвори́хся в пусты́ни. Ча́ях Бо́га, спаса́ющаго мя от малоду́шия и от бу́ри. Потопи́, Го́споди, и раздели́ язы́ки их, я́ко ви́дех беззако́ние и пререка́ние во гра́де. Днем и но́щию обы́дет и по стена́м его́; беззако́ние и труд посреде́ его́ и непра́вда. И не оскуде́ от стогн его́ ли́хва и лесть. Я́ко а́ще бы враг поноси́л ми, претерпе́л бых у́бо; и а́ще бы ненави́дяй мя на мя велере́чевал, укры́л бых ся от него́. Ты же, челове́че равноду́шне, влады́ко мой и зна́емый мой, и́же ку́пно наслажда́лся еси́ со мно́ю бра́шен, в дому́ Бо́жии ходи́хом единомышле́нием. Да прии́дет же смерть на ня, и да сни́дут во ад жи́ви, я́ко лука́вство в жили́щах их, посреде́ их. Аз к Бо́гу воззва́х, и Госпо́дь услы́ша мя. Ве́чер и зау́тра и полу́дне пове́м и возвещу́, и услы́шит глас мой. Изба́вит ми́ром ду́шу мою́ от приближа́ющихся мне, я́ко во мно́зе бя́ху со мно́ю. Услы́шит Бог и смири́т я, Сый пре́жде век. Несть бо им измене́ния, я́ко не убоя́шася Бо́га. Простре́ ру́ку Свою́ на воздая́ние, оскверни́ша заве́т Его́. Раздели́шася от гне́ва лица́ Его́, и прибли́жишася сердца́ их; умя́кнуша словеса́ их па́че еле́а, и та суть стре́лы. Возве́рзи на Го́спода печа́ль твою́, и Той тя препита́ет; не даст в век молвы́ пра́веднику. Ты же, Бо́же, низведе́ши их во студене́ц истле́ния. Му́жие крове́й и льсти не преполовя́т дней свои́х; аз же, Го́споди, упова́ю на Тя.`,
  "90": `Живы́й в по́мощи Вы́шняго, в кро́ве Бо́га Небе́снаго водвори́тся. Рече́т Го́сподеви: Засту́пник мой еси́ и Прибе́жище мое́, Бог мой, и упова́ю на Него́. Я́ко Той изба́вит тя от се́ти ло́вчи и от словесе́ мяте́жна. Плещма́ Свои́ма осени́т тя, и под криле́ Его́ наде́ешися; ору́жием обы́дет тя и́стина Его́. Не убои́шися от стра́ха нощна́го, от стрелы́ летя́щия во дни, от ве́щи во тме́ преходя́щия, от сря́ща и бе́са полу́деннаго. Паде́т от страны́ твоея́ ты́сяща, и тма́ одесну́ю тебе́, к тебе́ же не прибли́жится. Оба́че очи́ма твои́ма смо́триши и воздая́ние гре́шников у́зриши. Я́ко Ты, Го́споди, упова́ние мое́; Вы́шняго положи́л еси́ прибе́жище твое́. Не прии́дет к тебе́ зло, и ра́на не прибли́жится телеси́ твоему́. Я́ко А́нгелом Свои́м запове́сть о тебе́, сохрани́ти тя во всех путе́х твои́х. На рука́х во́змут тя, да не когда́ преткне́ши о ка́мень но́гу твою́. На а́спида и васили́ска насту́пиши и попере́ши льва и зми́я. Я́ко на Мя упова́, и изба́влю и; покры́ю и, я́ко позна́ и́мя Мое́. Воззове́т ко Мне, и услы́шу его́; с ним есмь в ско́рби, изму́ его́ и просла́влю его́. Долгото́ю дней испо́лню его́ и явлю́ ему́ спасе́ние Мое́.`,
};

const PRAYERS: Record<string, string> = {
  "sixpsalms-opening": `Сла́ва в вы́шних Бо́гу, и на земли́ мир, в челове́цех благоволе́ние. Три́жды.\n\nГо́споди, устне́ мои́ отве́рзеши, и уста́ моя́ возвестя́т хвалу́ Твою́. Два́жды.`,
  "1-theotokion": `Что Тя нарече́м, о Благода́тная? Не́бо, я́ко возсия́ла еси́ Со́лнце Пра́вды; рай, я́ко прозябла́ еси́ Цвет нетле́ния; Де́ву, я́ко пребы́ла еси́ нетле́нна; Чи́стую Ма́терь, я́ко име́ла еси́ на святы́х Твои́х объя́тиях Сы́на, всех Бо́га. Того́ моли́ спасти́ся душа́м на́шим.`,
  "1-verses": `Стопы́ моя́ напра́ви по словеси́ Твоему́, и да не облада́ет мно́ю вся́кое беззако́ние. Изба́ви мя от клеветы́ челове́ческия, и сохраню́ за́поведи Твоя́. Лице́ Твое́ просвети́ на раба́ Твоего́, и научи́ мя оправда́нием Твои́м.\n\nДа испо́лнятся уста́ моя́ хвале́ния Твоего́, Го́споди, я́ко да воспою́ сла́ву Твою́, весь день великоле́пие Твое́.`,
  "common-ending": `Честне́йшую Херуви́м и сла́внейшую без сравне́ния Серафи́м, без истле́ния Бо́га Сло́ва ро́ждшую, су́щую Богоро́дицу, Тя велича́ем.\n\nИ́менем Госпо́дним благослови́, о́тче.`,
  "1-final": `Христе́, Све́те и́стинный, просвеща́яй и освяща́яй вся́каго челове́ка, гряду́щаго в мир, да зна́менается на нас свет лица́ Твоего́, да в нем у́зрим Свет непристу́пный, и испра́ви стопы́ на́ша к де́ланию за́поведей Твои́х, моли́твами Пречи́стыя Твоея́ Ма́тере и всех Твои́х святы́х. Ами́нь.`,
  "3-theotokion": `Богоро́дице, Ты еси́ лоза́ и́стинная, возрасти́вшая нам Плод живота́; Тебе́ мо́лимся: моли́ся, Влады́чице, со святы́ми апо́столы поми́ловати ду́ши на́ша.\n\nГоспо́дь Бог благослове́н, благослове́н Госпо́дь день дне, поспе́шит нам Бог спасе́ний на́ших, Бог наш, Бог спаса́ти.`,
  "common-hour": `И́же на вся́кое вре́мя и на вся́кий час, на Небеси́ и на земли́ покланя́емый и сла́вимый, Христе́ Бо́же, Долготерпели́ве, Многоми́лостиве, Многоблагоутро́бне, И́же пра́ведныя любя́й и гре́шныя ми́луяй, И́же вся зовы́й ко спасе́нию обеща́ния ра́ди бу́дущих благ. Сам, Го́споди, приими́ и на́ша в час сей моли́твы и испра́ви живо́т наш к за́поведем Твои́м; ду́ши на́ша освяти́, телеса́ очи́сти, помышле́ния испра́ви, мы́сли очи́сти и изба́ви нас от вся́кия ско́рби, зол и боле́зней; огради́ нас святы́ми Твои́ми А́нгелы, да ополче́нием их соблюда́еми и наставля́еми, дости́гнем в соедине́ние ве́ры и в ра́зум непристу́пныя Твоея́ сла́вы, я́ко благослове́н еси́ во ве́ки веко́в. Ами́нь.`,
  "3-mardarius": `Влады́ко Бо́же О́тче Вседержи́телю, Го́споди Сы́не Единоро́дный Иису́се Христе́ и Святы́й Ду́ше, Еди́но Божество́, Еди́на Си́ла, поми́луй мя, гре́шнаго, и и́миже ве́си судьба́ми спаси́ мя, недосто́йнаго раба́ Твоего́, я́ко благослове́н еси́ во ве́ки веко́в. Ами́нь.`,
  "6-theotokion": `Я́ко не и́мамы дерзнове́ния за премно́гия грехи́ на́ша, Ты, И́же от Тебе́ Ро́ждшагося, моли́, Богоро́дице Де́во: мно́го бо мо́жет моле́ние Ма́тернее ко благосе́рдию Влады́ки. Не пре́зри гре́шных мольбы́, Всечи́стая, я́ко Ми́лостив есть и спасти́ моги́й, И́же и страда́ти о нас изво́ливый.\n\nСко́ро да предваря́т ны щедро́ты Твоя́, Го́споди, я́ко обнища́хом зело́: помози́ нам, Бо́же Спа́се наш, сла́вы ра́ди и́мене Твоего́; Го́споди, изба́ви нас и очи́сти грехи́ на́ша, и́мене ра́ди Твоего́.`,
  "6-basil": `Бо́же и Го́споди сил и всея́ тва́ри Соде́телю, И́же за милосе́рдие безприкла́дныя ми́лости Твоея́ Единоро́днаго Сы́на Твоего́, Го́спода на́шего Иису́са Христа́, низпосла́вый на спасе́ние ро́да на́шего и честны́м Его́ Кресто́м рукописа́ние грех на́ших растерза́вый, и победи́вый тем нача́ла и вла́сти тьмы́. Сам, Влады́ко Человеколю́бче, приими́ и нас, гре́шных, благода́рственныя сия́ и моле́бныя моли́твы, и изба́ви нас от вся́каго всегуби́тельнаго и мра́чнаго прегреше́ния и всех озло́бити нас и́щущих ви́димых и неви́димых враг. Пригвозди́ стра́ху Твоему́ пло́ти на́ша и не уклони́ серде́ц на́ших в словеса́ или́ помышле́ния лука́вствия, но любо́вию Твое́ю уязви́ ду́ши на́ша, да к Тебе́ всегда́ взира́юще и от Тебе́ све́том наставля́еми, Тебе́, непристу́пнаго и присносу́щнаго зря́ще Све́та, непреста́нное испове́дание и благодаре́ние возсыла́ем, Безнача́льному Отцу́ со Единоро́дным Твои́м Сы́ном и Всесвяты́м, и Благи́м, и Животворя́щим Твои́м Ду́хом, ны́не и при́сно и во ве́ки веко́в. Ами́нь.`,
  "9-theotokion": `И́же нас ра́ди Рожде́йся от Де́вы и распя́тие претерпе́в, Благи́й, испроверги́й сме́ртию смерть и воскресе́ние явле́й я́ко Бог, не пре́зри, я́же созда́л еси́ руко́ю Твое́ю; яви́ человеколю́бие Твое́, Ми́лостиве; приими́ ро́ждшую Тя Богоро́дицу, моля́щуюся за ны, и спаси́, Спа́се наш, лю́ди отчая́нныя.\n\nНе преда́ждь нас до конца́ и́мене Твоего́ ра́ди, и не разори́ заве́та Твоего́, и не отста́ви ми́лости Твоея́ от нас, Авраа́ма ра́ди возлю́бленнаго от Тебе́, и за Исаа́ка, раба́ Твоего́, и Изра́иля, свята́го Твоего́.`,
  "9-basil": `Влады́ко Го́споди Иису́се Христе́, Бо́же наш, долготерпели́вый о на́ших согреше́ниих и да́же до ны́нешняго часа́ приведы́й нас, в о́ньже на животворя́щем Дре́ве ви́ся, благоразу́мному разбо́йнику, и́же в рай, сотвори́л еси́ вход, и сме́ртию смерть разруши́л еси́: очи́сти нас, гре́шных и недосто́йных раб Твои́х. Согреши́хом бо и беззако́нновахом и не́смы досто́йни возвести́ очеса́ на́ша и воззре́ти на высоту́ Небе́сную, зане́ оста́вихом путь пра́вды Твоея́ и ходи́хом в во́лях серде́ц на́ших. Но мо́лим Твою́ безме́рную бла́гость: пощади́ нас, Го́споди, по мно́жеству ми́лости Твоея́ и спаси́ нас и́мене Твоего́ ра́ди свята́го, я́ко исчезо́ша в суете́ дни́е на́ши. Изми́ нас из руки́ сопроти́внаго, оста́ви нам грехи́ на́ша и умертви́ плотско́е на́ше мудрова́ние, да, ве́тхаго отло́жше челове́ка, в но́ваго облече́мся и Тебе́ поживе́м, на́шему Влады́це и Благоде́телю, и та́ко Твои́м после́дующе повеле́нием, в ве́чный поко́й дости́гнем, иде́же есть всех веселя́щихся жили́ще. Ты бо еси́ вои́стинну и́стинное весе́лие и ра́дость лю́бящих Тя, Христе́ Бо́же наш, и Тебе́ сла́ву возсыла́ем, со Безнача́льным Твои́м Отце́м и Пресвяты́м, и Благи́м, и Животворя́щим Твои́м Ду́хом, ны́не и при́сно и во ве́ки веко́в. Ами́нь.`,
};

const markedWords = (words:string[],letter:string) => `<ul class="commonWordList">${words.map(word=>`<li>${word.replace(new RegExp(letter,"gi"),match=>`<span class="rich-replacement">${match}</span>`)}</li>`).join("")}</ul>`;
const commonTopic=(title:string,body:string)=>`<details class="commonTopic"><summary>${title}</summary><div>${body}</div></details>`;
const DEFAULT_COMMON_ERRORS = `${commonTopic("Замена «о» на «а»",`<p><strong>Вы часто ошибаетесь в этих словах: «о» читаете как «а».</strong></p>${markedWords(["бо","Господь","ко","от","Сохрани","Помилуй","Отврати","очисти","отвержи","Твоего","отыми","Воздаждь","обратятся","благоволиши","сокрушен","сокрушенно","благоволением","олтарь","собою","помогает","Твоею","моя","воззре","молитву","мою","моления","моего","Вонми","Возскорбех","моею","голубине","Потопи","яко","воззвах","полудне","со","Простре","Свою","молвы","нощнаго"],"о")}`)}${commonTopic("Замена «а» на «о»",`<p><strong>В этих словах «а» читаете как «о».</strong></p>${markedWords(["Святаго"],"а")}`)}${commonTopic("Ударения",`<p>Читать по знакам ударения в тексте и не переносить ударение на другой слог.</p>`)}`;
const TAGS: Record<string,{label:string;tip:string}> = {
  stress:{label:"Ударение",tip:"Ударение поставлено на другой слог"}, pronunciation:{label:"Произношение",tip:"Буква или сочетание букв произнесены иначе"},
  omission:{label:"Пропуск",tip:"Буква, слог или слово пропущены"}, replacement:{label:"Замена",tip:"Прочитано другое слово или другая форма"},
  ending:{label:"Окончание",tip:"Неверно прочитано окончание слова"}, extra:{label:"Лишнее",tip:"Добавлена лишняя буква, слог или слово"},
};
const BUILTIN_TAGS = ["stress","pronunciation","omission","replacement","ending","extra"];
const tagMeta = (tag:string) => TAGS[tag] || {label:tag,tip:`Пользовательская категория: ${tag}`};

const INITIAL: Store = {
  "sixpsalms": [
    {id:"sixpsalms-opening",number:"",title:"Начало Шестопсалмия",kind:"prayer",text:PRAYERS["sixpsalms-opening"],notes:[]},
    ...["3","37","62","87","102","142"].map(number=>({id:`sixpsalms-${number}`,number,kind:"psalm" as const,text:HOUR_PSALMS[number],notes:[]})),
  ],
  "1": [
    ...["5","89","100"].map(number=>({id:`1-${number}`,number,kind:"psalm" as const,text:HOUR_PSALMS[number],notes:[]})),
    {id:"1-theotokion",number:"",title:"Богородичен",kind:"prayer",text:PRAYERS["1-theotokion"],notes:[]},
    {id:"1-verses",number:"",title:"Стопы моя направи",kind:"prayer",text:PRAYERS["1-verses"],notes:[]},
    {id:"1-common-hour",number:"",title:"Иже на всякое время",kind:"prayer",text:PRAYERS["common-hour"],notes:[]},
    {id:"1-ending",number:"",title:"Окончание часа",kind:"prayer",text:PRAYERS["common-ending"],notes:[]},
    {id:"1-final",number:"",title:"Молитва первого часа",kind:"prayer",text:PRAYERS["1-final"],notes:[]},
  ],
  "3": [
    ...["16", "24", "50"].map((number) => ({ id: `3-${number}`, number, kind: "psalm" as const, text: TEXTS[number], notes: [] })),
    {id:"3-theotokion",number:"",title:"Богородичен",kind:"prayer",text:PRAYERS["3-theotokion"],notes:[]},
    {id:"3-common-hour",number:"",title:"Иже на всякое время",kind:"prayer",text:PRAYERS["common-hour"],notes:[]},
    {id:"3-ending",number:"",title:"Окончание часа",kind:"prayer",text:PRAYERS["common-ending"],notes:[]},
    {id:"3-mardarius",number:"",title:"Молитва святого Мардария",kind:"prayer",text:PRAYERS["3-mardarius"],notes:[]},
  ],
  "6": [
    ...["53", "54", "90"].map((number) => ({ id: `6-${number}`, number, kind: "psalm" as const, text: TEXTS[number], notes: [] })),
    {id:"6-theotokion",number:"",title:"Богородичен",kind:"prayer",text:PRAYERS["6-theotokion"],notes:[]},
    {id:"6-common-hour",number:"",title:"Иже на всякое время",kind:"prayer",text:PRAYERS["common-hour"],notes:[]},
    {id:"6-ending",number:"",title:"Окончание часа",kind:"prayer",text:PRAYERS["common-ending"],notes:[]},
    {id:"6-basil",number:"",title:"Молитва святого Василия Великого",kind:"prayer",text:PRAYERS["6-basil"],notes:[]},
  ],
  "9": [
    ...["83","84","85"].map(number=>({id:`9-${number}`,number,kind:"psalm" as const,text:HOUR_PSALMS[number],notes:[]})),
    {id:"9-theotokion",number:"",title:"Богородичен",kind:"prayer",text:PRAYERS["9-theotokion"],notes:[]},
    {id:"9-common-hour",number:"",title:"Иже на всякое время",kind:"prayer",text:PRAYERS["common-hour"],notes:[]},
    {id:"9-ending",number:"",title:"Окончание часа",kind:"prayer",text:PRAYERS["common-ending"],notes:[]},
    {id:"9-basil",number:"",title:"Молитва святого Василия Великого",kind:"prayer",text:PRAYERS["9-basil"],notes:[]},
  ],
};

const withoutStress = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

function accentedOffset(text: string, plainOffset: number) {
  if (plainOffset <= 0) return 0;
  let plainCursor = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (!/[\u0300-\u036f]/.test(text[index])) plainCursor += 1;
    if (plainCursor === plainOffset) {
      while (index + 1 < text.length && /[\u0300-\u036f]/.test(text[index + 1])) index += 1;
      return index + 1;
    }
  }
  return text.length;
}

function safeStore(value: unknown): Store {
  if (!value || typeof value !== "object") return INITIAL;
  const parsed = value as Store;
  if (!parsed["3"] || !parsed["6"]) return INITIAL;
  const restorePsalm = (p: Psalm): Psalm => {
    const migrateNote = (note:Note):Note => {
      const tags=(note.tags||[]).filter(tag=>tag!=="mixed");
      if((note.tags||[]).includes("mixed")){
        if(/ударен/i.test(note.text)&&!tags.includes("stress"))tags.push("stress");
        if(/произнош|прочитал/i.test(note.text)&&!tags.includes("pronunciation"))tags.push("pronunciation");
        if(/пропущ|нет гласн/i.test(note.text)&&!tags.includes("omission"))tags.push("omission");
        if(/добавил|лишн/i.test(note.text)&&!tags.includes("extra"))tags.push("extra");
      }
      if(note.id==="36e44ddf-25b5-4ff7-ab45-8d1111eb1d01")return {...note,text:"Лишнее: перед словом добавлен союз **и**.",tags:["extra"]};
      return {...note,tags};
    };
    const retainedNotes=(p.notes||[]).filter(note=>note.id!=="825f922d-c165-4e00-86be-a734424a7f4e");
    const savedText = p.text || TEXTS[p.number] || "";
    const accentedText = TEXTS[p.number] || savedText;
    if (savedText !== accentedText && withoutStress(savedText) === withoutStress(accentedText)) {
      return {
        ...p,
        text: accentedText,
        notes: retainedNotes.map(migrateNote).map(note => ({
          ...note,
          start: accentedOffset(accentedText, note.start),
          end: accentedOffset(accentedText, note.end),
        })),
      };
    }
    return {...p, text: savedText, notes: retainedNotes.map(migrateNote)};
  };
  const merge = (h: Hour) => INITIAL[h].map(base => {
    const saved = parsed[h]?.find(item => item.id === base.id);
    if (!saved) return base;
    const restored = restorePsalm({...base, ...saved});
    return base.kind === "prayer" ? {...restored, text: base.text} : restored;
  });
  const restored=Object.fromEntries(HOURS.map(h=>[h,merge(h)])) as Store;
  for(const [key,items] of Object.entries(parsed))if(!restored[key]&&Array.isArray(items))restored[key]=items.map(restorePsalm);
  return restored;
}

export default function Home() {
  const [data, setData] = useState<Store>(INITIAL);
  const [serviceTitles,setServiceTitles]=useState<Record<string,string>>({});
  const [hour, setHour] = useState<Hour>("3");
  const [openPsalm, setOpenPsalm] = useState<Record<string, string>>({sixpsalms:"sixpsalms-opening","1":"1-5","3":"3-16","6":"6-53","9":"9-83"});
  const [builderOpen,setBuilderOpen]=useState(false);
  const [newServiceTitle,setNewServiceTitle]=useState("");
  const [newTextTitle,setNewTextTitle]=useState("");
  const [newTextBody,setNewTextBody]=useState("");
  const [exportPickerOpen,setExportPickerOpen]=useState(false);
  const [exportSelection,setExportSelection]=useState<Set<string>>(new Set());
  const [includeCommonInReport,setIncludeCommonInReport]=useState(true);
  const [resetOpen,setResetOpen]=useState(false);
  const [resetScope,setResetScope]=useState<"all"|"service"|"text">("text");
  const [resetCommon,setResetCommon]=useState(false);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [selection, setSelection] = useState<{ psalmId: string; start: number; end: number; quote: string } | null>(null);
  const [comment, setComment] = useState("");
  const [activeTags, setActiveTags] = useState<ErrorTag[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [lastTag, setLastTag] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<{psalmId:string; noteId:string; quote:string} | null>(null);
  const [commonErrors, setCommonErrors] = useState(DEFAULT_COMMON_ERRORS);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const commonRef = useRef<HTMLDivElement>(null);
  const commonRangeRef = useRef<Range | null>(null);
  const commonHistoryRef = useRef<string[]>([DEFAULT_COMMON_ERRORS]);
  const commonHistoryIndexRef = useRef(0);
  const commonValueRef = useRef(DEFAULT_COMMON_ERRORS);
  const commentHistoryRef = useRef<{value:string;start:number;end:number}[]>([{value:"",start:0,end:0}]);
  const commentHistoryIndexRef = useRef(0);
  const commonCaretHistoryRef = useRef<number[]>([0]);
  const noteDraftOriginRef = useRef<{text:string;tags:string[]}|null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const draftRef=useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Однократно восстанавливаем клиентское состояние после гидратации.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { const saved = localStorage.getItem("psalm-review-v1"); if (saved) {const parsed=validateImportedProject(JSON.parse(saved),new Blob([saved]).size);setData(safeStore(parsed.data));setServiceTitles(parsed.serviceTitles)} const stored=localStorage.getItem("psalm-common-errors-v1"); const common=stored&&/Буква «о»|Гласные: не заменять/.test(stored)?DEFAULT_COMMON_ERRORS:sanitizeRichHtml(stored); if(common!==null){setCommonErrors(common);commonValueRef.current=common;commonHistoryRef.current=[common];commonHistoryIndexRef.current=0} } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) safeStorageSet(localStorage,"psalm-review-v1",JSON.stringify({data,serviceTitles})); }, [data,serviceTitles,ready]);
  useEffect(() => { if (ready) safeStorageSet(localStorage,"psalm-common-errors-v1",sanitizeRichHtml(commonErrors)); }, [commonErrors, ready]);
  useEffect(() => { if(ready&&commonRef.current) commonRef.current.innerHTML=commonValueRef.current; }, [ready]);
  useEffect(()=>{
    if(!ready)return;const holder=document.createElement("div");holder.innerHTML=commonValueRef.current;let changed=false;
    holder.querySelectorAll("p").forEach(row=>{if(/^Произношение:\s*\p{L}\s*→\s*\p{L}$/u.test(row.textContent?.trim()||"")){row.remove();changed=true}});
    holder.querySelectorAll(":scope > section").forEach(section=>{const title=section.querySelector("p,strong")?.textContent?.trim()||"Тематический раздел";const details=document.createElement("details");details.className="commonTopic";details.innerHTML=`<summary>${title}</summary><div>${section.innerHTML}</div>`;section.replaceWith(details);changed=true});
    if(!holder.querySelector(":scope > details.commonTopic")){const children=[...holder.children];let current:HTMLDetailsElement|null=null;for(const child of children){const heading=child.matches("p")?child.querySelector("strong")?.textContent?.trim():"";if(heading){current=document.createElement("details");current.className="commonTopic";current.innerHTML=`<summary>${heading.replace(/[.:]$/,"")}</summary><div></div>`;holder.insertBefore(current,child);child.remove();changed=true}else if(current)current.querySelector("div")?.appendChild(child)}}
    // Однократная миграция сохранённого HTML в актуальный формат.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if(changed){commonValueRef.current=holder.innerHTML;setCommonErrors(holder.innerHTML);if(commonRef.current)commonRef.current.innerHTML=holder.innerHTML}
  },[ready]);

  const serviceIds=useMemo(()=>[...HOURS,...Object.keys(data).filter(h=>!HOURS.includes(h))],[data]);
  const hourTitle=(key:string)=>serviceTitles[key]||defaultHourTitle(key);
  const noteCount = useMemo(() => serviceIds.flatMap(h=>data[h]||[]).reduce((sum, p) => sum + p.notes.length, 0), [data,serviceIds]);
  const knownCustomTags = useMemo(() => Array.from(new Set(serviceIds.flatMap(h=>data[h]||[]).flatMap(p=>p.notes.flatMap(n=>n.tags||[])).filter(tag=>!TAGS[tag]))).sort(),[data,serviceIds]);
  const updatePsalm = (id: string, fn: (p: Psalm) => Psalm) => setData((old) => ({ ...old, [hour]: old[hour].map((p) => p.id === id ? fn(p) : p) }));
  function startComment(value:string){setComment(value);commentHistoryRef.current=[{value,start:value.length,end:value.length}];commentHistoryIndexRef.current=0}
  function changeComment(value:string,start=commentRef.current?.selectionStart??value.length,end=commentRef.current?.selectionEnd??start){
    setComment(value);const history=commentHistoryRef.current,index=commentHistoryIndexRef.current;
    if(history[index]?.value===value){history[index]={value,start,end};return}commentHistoryRef.current=[...history.slice(0,index+1),{value,start,end}].slice(-150);commentHistoryIndexRef.current=commentHistoryRef.current.length-1;
  }
  function commentUndo(direction:-1|1){
    const next=Math.max(0,Math.min(commentHistoryRef.current.length-1,commentHistoryIndexRef.current+direction));if(next===commentHistoryIndexRef.current)return;
    commentHistoryIndexRef.current=next;const entry=commentHistoryRef.current[next];setComment(entry.value);requestAnimationFrame(()=>{commentRef.current?.focus();commentRef.current?.setSelectionRange(entry.start,entry.end)});
  }

  function saveText(psalm: Psalm) {
    const remapped=psalm.notes.flatMap(note=>{
      const quote=psalm.text.slice(note.start,note.end);if(!quote)return [];
      const positions:number[]=[];let at=draft.indexOf(quote);while(at>=0){positions.push(at);at=draft.indexOf(quote,at+1)}
      if(!positions.length)return [];
      const expected=Math.round(note.start*Math.max(1,draft.length)/Math.max(1,psalm.text.length));const start=positions.reduce((best,pos)=>Math.abs(pos-expected)<Math.abs(best-expected)?pos:best,positions[0]);
      return [{...note,start,end:start+quote.length,quote}];
    });
    const lost=psalm.notes.length-remapped.length;
    if(lost&&!window.confirm(`Не удалось найти в новом тексте ${lost} отмеченных фрагментов. Эти замечания будут удалены, остальные сохранятся. Продолжить?`))return;
    updatePsalm(psalm.id, (p) => ({ ...p, text: draft, notes: draft === p.text ? p.notes : remapped }));
    setEditing(null);
  }
  function captureSelection(psalm: Psalm, element: HTMLDivElement, target:EventTarget|null) {
    if(target instanceof Element&&target.closest(".annotated"))return;
    const selected = window.getSelection();
    if (!selected || selected.isCollapsed || !selected.rangeCount || !element.contains(selected.anchorNode) || !element.contains(selected.focusNode)) return;
    const range = selected.getRangeAt(0);
    const cleanText = (source: Range) => {
      const fragment = source.cloneContents();
      const holder = document.createElement("div");
      holder.appendChild(fragment);
      holder.querySelectorAll(".tooltip").forEach((node) => node.remove());
      return holder.textContent || "";
    };
    const before = range.cloneRange(); before.selectNodeContents(element); before.setEnd(range.startContainer, range.startOffset);
    const start = cleanText(before).length, quote = cleanText(range);
    if (quote.trim()) { setSelection({ psalmId: psalm.id, start, end: start + quote.length, quote }); startComment(""); setActiveTags([]); setLastTag(null); setCustomTag(""); }
  }
  function cancelSelection() {
    setSelection(null);
    startComment("");
    setActiveTags([]);
    setLastTag(null); setCustomTag("");
    window.getSelection()?.removeAllRanges();
  }
  function openNoteEditor(psalm:Psalm,note:Note){
    const quote=psalm.text.slice(note.start,note.end);noteDraftOriginRef.current={text:note.text,tags:[...(note.tags||[])]};
    setSelection(null);setEditingNote({psalmId:psalm.id,noteId:note.id,quote});startComment(note.text);setActiveTags(note.tags||[]);setLastTag((note.tags||[]).at(-1)||null);setCustomTag("");
  }
  function closeNoteEditor(){
    setEditingNote(null);setSelection(null);startComment("");setActiveTags([]);setLastTag(null);setCustomTag("");noteDraftOriginRef.current=null;window.getSelection()?.removeAllRanges();
  }
  function addNote() {
    if (!selection || !comment.trim()) return;
    updatePsalm(selection.psalmId, (p) => ({ ...p, notes: [...p.notes.filter((n) => selection.end <= n.start || selection.start >= n.end), { id: crypto.randomUUID(), start: selection.start, end: selection.end, text: comment.trim(), quote: selection.quote, tags: activeTags }].sort((a,b) => a.start-b.start) }));
    cancelSelection();
  }
  function saveEditedNote() {
    if (!editingNote || !comment.trim()) return;
    updatePsalm(editingNote.psalmId, p => ({...p, notes:p.notes.map(n=>n.id===editingNote.noteId?{...n,text:comment.trim(),tags:activeTags}:n)}));
    closeNoteEditor();
  }
  function promoteToCommon(psalm:Psalm,note:Note){
    const quoted=[...note.text.matchAll(/«([^»]+)»/gs)].map(match=>match[1]);
    const badWord=quoted.find(value=>value.includes("~~"));
    const goodWord=quoted.find(value=>value.includes("[["));
    const badLetter=note.text.match(/~~(.+?)~~/s)?.[1],goodLetter=[...note.text.matchAll(/\[\[(.+?)\]\]/gs)].at(-1)?.[1];
    if(!badWord||!goodWord||!badLetter||!goodLetter){alert("Для переноса в общие замечания заключите ошибочное и правильное слово в кавычки «…», ошибочную букву отметьте как «Лишнее», а правильную — как «Замена».");return}
    const plain=(value:string)=>value.replace(/~~|\[\[|\]\]|\*\*/g,"").trim();
    const signature=`${plain(badWord)} → ${plain(goodWord)}`;
    const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]||char));
    const markedBad=escapeHtml(badWord).replace(/~~(.+?)~~/gs,'<del class="rich-extra">$1</del>');
    const markedGood=escapeHtml(goodWord).replace(/\[\[(.+?)\]\]/gs,'<span class="rich-replacement"><u>$1</u></span>');
    const holder=document.createElement("div");holder.innerHTML=commonValueRef.current;
    holder.querySelectorAll("p").forEach(row=>{if(row.textContent?.trim()===`Произношение: ${plain(badLetter)} → ${plain(goodLetter)}`)row.remove()});
    if(!holder.textContent?.includes(signature)){
      let list=holder.querySelector<HTMLUListElement>('[data-auto-common="pronunciation"]');
      if(!list){holder.insertAdjacentHTML("beforeend",'<details class="commonTopic"><summary>Частые ошибки произношения</summary><div><ul data-auto-common="pronunciation"></ul></div></details>');list=holder.querySelector('[data-auto-common="pronunciation"]')}
      list?.insertAdjacentHTML("beforeend",`<li>${markedBad} → ${markedGood}</li>`);
    }
    rememberCommon(holder.innerHTML);setCommonErrors(holder.innerHTML);if(commonRef.current)commonRef.current.innerHTML=holder.innerHTML;
    updatePsalm(psalm.id,p=>({...p,notes:p.notes.filter(item=>item.id!==note.id)}));
  }
  function accentDraft(){
    const el=draftRef.current;if(!el)return;const start=el.selectionStart,end=el.selectionEnd,selected=draft.slice(start,end),insertion=selected?selected+"\u0301":"́";
    setDraft(draft.slice(0,start)+insertion+draft.slice(end));requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+insertion.length,start+insertion.length)});
  }
  function formatComment(mode: "stress" | "bold" | "missingSlot" | "missingLeft" | "missingBoth" | "missingRight" | "replace" | "extra") {
    const textarea = commentRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart, end = textarea.selectionEnd;
    const selected = comment.slice(start, end);
    let insertion = "";
    if (mode === "stress") insertion = selected ? `${selected}\u0301` : "Ударение: [прочитано → правильно].";
    if (mode === "bold") insertion = `**${selected || "текст"}**`;
    if (mode === "missingSlot") insertion = "·";
    if (mode === "missingLeft") insertion = `[+${selected || "пропущено"}]`;
    if (mode === "missingBoth") insertion = `[+${selected || "пропущено"}+]`;
    if (mode === "missingRight") insertion = `[${selected || "пропущено"}+]`;
    if (mode === "replace") insertion = selected ? `[[${selected}]]` : "[[прочитано]] → [[правильно]]";
    if (mode === "extra") insertion = `~~${selected || "лишнее"}~~`;
    changeComment(comment.slice(0,start)+insertion+comment.slice(end),start+insertion.length,start+insertion.length);
    requestAnimationFrame(()=>{textarea.focus();textarea.setSelectionRange(start+insertion.length,start+insertion.length)});
  }
  function renderFormattedComment(value: string) {
    const parse=(source:string,path="r"):React.ReactNode[]=>{
      const output:React.ReactNode[]=[];let cursor=0,index=0;
      const plain=(end:number)=>{if(end>cursor)output.push(<span key={`${path}-t${index++}`}>{source.slice(cursor,end)}</span>)};
      while(cursor<source.length){
        const candidates=[source.indexOf("**",cursor),source.indexOf("~~",cursor),source.indexOf("[",cursor),source.indexOf("▯",cursor),source.indexOf("·",cursor)].filter(pos=>pos>=0);
        if(!candidates.length){plain(source.length);break}const start=Math.min(...candidates);plain(start);
        if(source.startsWith("**",start)){const end=source.indexOf("**",start+2);if(end>=0){output.push(<strong key={`${path}-b${index++}`}>{parse(source.slice(start+2,end),`${path}b${index}`)}</strong>);cursor=end+2;continue}}
        if(source.startsWith("~~",start)){const end=source.indexOf("~~",start+2);if(end>=0){output.push(<del className="diagonalStrike" key={`${path}-d${index++}`}>{parse(source.slice(start+2,end),`${path}d${index}`)}</del>);cursor=end+2;continue}}
        if(source[start]==="▯"||source[start]==="·"){output.push(<span className="missingSlot" title="Здесь пропущена буква" key={`${path}-s${index++}`}>·</span>);cursor=start+1;continue}
        if(source.startsWith("[[",start)){const end=source.indexOf("]]",start+2);if(end>=0){output.push(<span className="replaceMark" key={`${path}-m${index++}`}>{parse(source.slice(start+2,end),`${path}m${index}`)}</span>);cursor=end+2;continue}}
        if(source[start]==="["){const end=source.indexOf("]",start+1);if(end>=0){const raw=source.slice(start+1,end);let body=raw,left="",right="",kind="";if(raw.startsWith("+")||raw.endsWith("+")){left=raw.startsWith("+")?"＋ ":"";right=raw.endsWith("+")?" ＋":"";body=raw.replace(/^\+|\+$/g,"");kind="missingMark"}else if(raw.includes("→"))kind="replaceMark";if(kind){output.push(<span className={kind} key={`${path}-m${index++}`}>{left}{parse(body,`${path}m${index}`)}{right}</span>);cursor=end+1;continue}}}
        output.push(<span key={`${path}-x${index++}`}>{source[start]}</span>);cursor=start+1;
      }
      return output;
    };
    return parse(value);
  }
  function renderText(psalm: Psalm) {
    const parts: React.ReactNode[] = []; let cursor = 0;
    psalm.notes.forEach((note) => {
      if (note.start > cursor) parts.push(psalm.text.slice(cursor, note.start));
      parts.push(<mark key={note.id} className="annotated" tabIndex={0} onMouseUp={event=>event.stopPropagation()} onClick={(event)=>{event.stopPropagation();openNoteEditor(psalm,note)}}>{psalm.text.slice(note.start, note.end)}<span className="tooltip" role="tooltip"><span className="tagRow">{(note.tags||[]).map(tag=><span className={`tag tag-${tag}`} title={tagMeta(tag).tip} key={tag}>{tagMeta(tag).label}</span>)}</span>{renderFormattedComment(note.text)}</span></mark>);
      cursor = note.end;
    });
    parts.push(psalm.text.slice(cursor)); return parts;
  }
  function commonCommand(command:string, value?:string) {
    const editor=commonRef.current; if(!editor)return;
    editor.focus();
    if(commonRangeRef.current){const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(commonRangeRef.current)}
    document.execCommand(command, false, value);
    rememberCommon(editor.innerHTML);
  }
  function commonSemanticMark(kind:"stress"|"omission"|"replacement"|"extra"){
    const editor=commonRef.current,range=commonRangeRef.current;if(!editor||!range||range.collapsed)return;
    editor.focus();const selected=range.toString();let node:Node;
    if(kind==="stress")node=document.createTextNode(selected+"\u0301");
    else {const element=document.createElement(kind==="extra"?"del":"span");element.className=`rich-${kind}`;element.title=tagMeta(kind).tip;element.textContent=selected;node=element}
    range.deleteContents();range.insertNode(node);range.collapse(false);rememberCommon(editor.innerHTML);saveCommonRange();
  }
  function rememberCommon(html:string){
    const sanitized=sanitizeRichHtml(html);commonValueRef.current=sanitized;if(commonRef.current&&sanitized!==html)commonRef.current.innerHTML=sanitized;if(ready)safeStorageSet(localStorage,"psalm-common-errors-v1",sanitized);
    const history=commonHistoryRef.current,index=commonHistoryIndexRef.current;
    if(history[index]===sanitized)return;
    commonHistoryRef.current=[...history.slice(0,index+1),sanitized].slice(-100);
    commonCaretHistoryRef.current=[...commonCaretHistoryRef.current.slice(0,index+1),getCommonCaretOffset()].slice(-100);
    commonHistoryIndexRef.current=commonHistoryRef.current.length-1;
  }
  function commonUndo(direction:-1|1){
    const next=Math.max(0,Math.min(commonHistoryRef.current.length-1,commonHistoryIndexRef.current+direction));
    if(next===commonHistoryIndexRef.current)return;
    commonHistoryIndexRef.current=next; const html=commonHistoryRef.current[next];
    commonValueRef.current=html;if(commonRef.current){commonRef.current.innerHTML=html;restoreCommonCaret(commonCaretHistoryRef.current[next]??0)}if(ready)safeStorageSet(localStorage,"psalm-common-errors-v1",html);
  }
  function getCommonCaretOffset(){
    const editor=commonRef.current,selection=window.getSelection();if(!editor||!selection?.rangeCount||!editor.contains(selection.anchorNode))return 0;
    const range=document.createRange();range.selectNodeContents(editor);range.setEnd(selection.anchorNode!,selection.anchorOffset);return range.toString().length;
  }
  function restoreCommonCaret(offset:number){
    const editor=commonRef.current;if(!editor)return;editor.focus();const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);let remaining=offset,node:Node|null;
    while((node=walker.nextNode())){const length=node.textContent?.length||0;if(remaining<=length){const range=document.createRange();range.setStart(node,remaining);range.collapse(true);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range);commonRangeRef.current=range.cloneRange();return}remaining-=length}
    const range=document.createRange();range.selectNodeContents(editor);range.collapse(false);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range);commonRangeRef.current=range.cloneRange();
  }
  function saveCommonRange(){
    const selection=window.getSelection();
    if(selection?.rangeCount&&commonRef.current?.contains(selection.anchorNode))commonRangeRef.current=selection.getRangeAt(0).cloneRange();
  }
  function templateFor(tag:string){
    const templates:Record<string,string>={stress:"Неправильное ударение: вы прочитали «…», а нужно «…».",pronunciation:"Ошибка произношения: вы прочитали «…», а нужно «…».",omission:"Пропущено: вы прочитали «…», а нужно «…·…».",replacement:"Вы прочитали «…», а нужно «…».",ending:"Неверное окончание: вы прочитали «…», а нужно «…».",extra:"Лишнее: добавлено «…»."};
    return templates[tag]||`${tag}: …`;
  }
  function addTagLine(tag:string) {
    const clean=tag.trim();if(!clean)return;
    setActiveTags(old=>old.includes(clean)?old:[...old,clean]);setLastTag(clean);
    changeComment(`${comment.trimEnd()}${comment.trim()?"\n":""}${templateFor(clean)}`);
    setCustomTag("");requestAnimationFrame(()=>commentRef.current?.focus());
  }
  function addService(){
    const title=newServiceTitle.trim();if(!title)return;const id=`custom-${crypto.randomUUID()}`;
    setData(old=>({...old,[id]:[]}));setServiceTitles(old=>({...old,[id]:title}));setOpenPsalm(old=>({...old,[id]:""}));setHour(id);setNewServiceTitle("");
  }
  function addTextToService(){
    const title=newTextTitle.trim(),text=newTextBody.trim();if(!title||!text)return;const id=`text-${crypto.randomUUID()}`;
    const item:Psalm={id,number:title,title,kind:"prayer",text,notes:[]};setData(old=>({...old,[hour]:[...(old[hour]||[]),item]}));setOpenPsalm(old=>({...old,[hour]:id}));setNewTextTitle("");setNewTextBody("");
  }
  function renameService(service:string){const title=window.prompt("Новое название службы",hourTitle(service))?.trim();if(title)setServiceTitles(old=>({...old,[service]:title}))}
  function deleteService(service:string){
    if(HOURS.includes(service)){alert("Встроенную службу нельзя удалить целиком, но можно удалить или переименовать её вкладки.");return}
    if(!window.confirm(`Удалить службу «${hourTitle(service)}» вместе со всеми текстами и замечаниями?`))return;
    setData(old=>{const next={...old};delete next[service];return next});setServiceTitles(old=>{const next={...old};delete next[service];return next});setHour(HOURS[0]);
  }
  function renameText(service:string,item:Psalm){const title=window.prompt("Новое название вкладки",item.title||item.number)?.trim();if(!title)return;setData(old=>({...old,[service]:old[service].map(entry=>entry.id===item.id?{...entry,title,number:title}:entry)}))}
  function deleteText(service:string,item:Psalm){
    if(!window.confirm(`Удалить вкладку «${item.title||`Псалом ${item.number}`}» вместе со всеми замечаниями?`))return;
    setData(old=>({...old,[service]:old[service].filter(entry=>entry.id!==item.id)}));if(openPsalm[service]===item.id)setOpenPsalm(old=>({...old,[service]:(data[service].find(entry=>entry.id!==item.id)?.id)||""}));
  }
  const currentText=(data[hour]||[]).find(item=>item.id===openPsalm[hour]);
  const resetCount=resetScope==="all"?noteCount:resetScope==="service"?(data[hour]||[]).reduce((sum,item)=>sum+item.notes.length,0):(currentText?.notes.length||0);
  function openReset(scope:"all"|"service"|"text"="text"){setResetScope(scope);setResetCommon(scope==="all");setResetOpen(true)}
  function resetServiceReview(service:string){setHour(service);setResetScope("service");setResetCommon(false);setResetOpen(true)}
  function resetTextReview(service:string,item:Psalm){setHour(service);setOpenPsalm(old=>({...old,[service]:item.id}));setResetScope("text");setResetCommon(false);setResetOpen(true)}
  function applyReset(){
    const target=resetScope==="all"?"во всей проверке":resetScope==="service"?`в службе «${hourTitle(hour)}»`:`во вкладке «${currentText?.title||currentText?.number||"текущей"}»`;
    const commonText=resetCommon?" Также будут удалены общие замечания.":" Общие замечания останутся.";
    if(!window.confirm(`Удалить ${resetCount} замечаний ${target}?${commonText}\n\nСлужбы и исходные тексты не изменятся.`))return;
    setData(old=>resetScope==="all"?Object.fromEntries(Object.entries(old).map(([service,items])=>[service,items.map(item=>({...item,notes:[]}))])):resetScope==="service"?{...old,[hour]:old[hour].map(item=>({...item,notes:[]}))}:{...old,[hour]:old[hour].map(item=>item.id===currentText?.id?{...item,notes:[]}:item)});
    if(resetCommon){setCommonErrors("");commonValueRef.current="";commonHistoryRef.current=[""];commonHistoryIndexRef.current=0;if(commonRef.current)commonRef.current.innerHTML=""}
    setResetOpen(false);
  }
  const exportKey=(service:string,item:string)=>`${service}::${item}`;
  function chooseReviewed(){setExportSelection(new Set(serviceIds.flatMap(service=>(data[service]||[]).filter(item=>item.notes.length).map(item=>exportKey(service,item.id)))))}
  function selectServiceForExport(service:string){setExportSelection(old=>{const next=new Set(old);for(const item of data[service]||[])next.add(exportKey(service,item.id));return next})}
  function toggleExport(service:string,item:string){const key=exportKey(service,item);setExportSelection(old=>{const next=new Set(old);if(next.has(key))next.delete(key);else next.add(key);return next})}
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({data,serviceTitles, commonErrors:commonValueRef.current}, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `obratnaya-svyaz-chtecu-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
  }
  function exportStandaloneHtml() {
    const chosen=exportSelection.size?exportSelection:new Set(serviceIds.flatMap(service=>(data[service]||[]).filter(item=>item.notes.length).map(item=>exportKey(service,item.id))));
    const exportServices=serviceIds.filter(service=>(data[service]||[]).some(item=>chosen.has(exportKey(service,item.id))));
    const exportDataFor=(service:string)=>(data[service]||[]).filter(item=>chosen.has(exportKey(service,item.id)));
    if(!exportServices.length){alert("Отметьте хотя бы один текст для результата или добавьте к нему замечание.");return}
    const created = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "long", year: "numeric" }).format(new Date());
    const formattedComment = (value:string):string => {
      let html="",cursor=0;
      while(cursor<value.length){const candidates=[value.indexOf("**",cursor),value.indexOf("~~",cursor),value.indexOf("[",cursor),value.indexOf("▯",cursor),value.indexOf("·",cursor)].filter(pos=>pos>=0);if(!candidates.length)return html+escapeHtml(value.slice(cursor));const start=Math.min(...candidates);html+=escapeHtml(value.slice(cursor,start));
        if(value.startsWith("**",start)){const end=value.indexOf("**",start+2);if(end>=0){html+=`<strong>${formattedComment(value.slice(start+2,end))}</strong>`;cursor=end+2;continue}}
        if(value.startsWith("~~",start)){const end=value.indexOf("~~",start+2);if(end>=0){html+=`<del class="diagonalStrike">${formattedComment(value.slice(start+2,end))}</del>`;cursor=end+2;continue}}
        if(value[start]==="▯"||value[start]==="·"){html+=`<span class="missingSlot" title="Здесь пропущена буква">·</span>`;cursor=start+1;continue}
        if(value.startsWith("[[",start)){const end=value.indexOf("]]",start+2);if(end>=0){html+=`<span style="display:inline-block;margin:2px 1px;padding:2px 7px;border-radius:999px;background:#e5eef5;color:#245e82;font-weight:700">${formattedComment(value.slice(start+2,end))}</span>`;cursor=end+2;continue}}
        if(value[start]==="["){const end=value.indexOf("]",start+1);if(end>=0){const raw=value.slice(start+1,end),missing=raw.startsWith("+")||raw.endsWith("+"),replacement=raw.includes("→");if(missing||replacement){const body=missing?raw.replace(/^\+|\+$/g,""):raw,left=raw.startsWith("+")?"＋ ":"",right=raw.endsWith("+")?" ＋":"",style=missing?"background:#e5f2ea;color:#246b48":"background:#e5eef5;color:#245e82";html+=`<span style="display:inline-block;margin:2px 1px;padding:2px 7px;border-radius:999px;${style};font-weight:700">${left}${formattedComment(body)}${right}</span>`;cursor=end+1;continue}}}
        html+=escapeHtml(value[start]);cursor=start+1;
      }return html;
    };
    const tagBadgesHtml = (tags:string[]|undefined) => tags?.length ? `<span class="badges">${tags.map(tag=>`<span title="${escapeHtml(tagMeta(tag).tip)}">${escapeHtml(tagMeta(tag).label)}</span>`).join("")}</span>` : "";
    const commonRulesHtml = buildCommonRulesHtml(commonValueRef.current,includeCommonInReport);
    const countForHour = (h: Hour) => exportDataFor(h).reduce((sum, psalm) => sum + psalm.notes.length, 0);
    const markedText = (psalm: Psalm) => {
      let result = "", cursor = 0;
      for (const note of [...psalm.notes].sort((a, b) => a.start - b.start)) {
        result += escapeHtml(psalm.text.slice(cursor, note.start));
        result += `<mark class="note" tabindex="0">${escapeHtml(psalm.text.slice(note.start, note.end))}<span class="tip" role="tooltip">${tagBadgesHtml(note.tags)}${formattedComment(note.text)}</span></mark>`;
        cursor = note.end;
      }
      return result + escapeHtml(psalm.text.slice(cursor));
    };
    const firstService=exportServices[0];
    const hoursHtml = exportServices.map((h) => `<button class="${h === firstService ? "active" : ""}" data-hour="${h}" aria-pressed="${h === firstService}"><strong>${escapeHtml(hourTitle(h))}</strong><span>${countForHour(h)} замечаний</span></button>`).join("");
    const label = (item: Psalm) => item.kind === "prayer" ? (item.title || "Молитва") : `Псалом ${item.number}`;
    const psalmTabsHtml = exportServices.map((h) => `<nav class="psalms" data-psalm-tabs="${h}"${h === firstService ? "" : " hidden"}>${exportDataFor(h).map((psalm, index) => `<button class="${index === 0 ? "active" : ""}" data-psalm="${escapeHtml(psalm.id)}" data-hour="${h}" aria-pressed="${index === 0}"><strong>${escapeHtml(label(psalm))}</strong><span>${psalm.notes.length ? `${psalm.notes.length} замеч.` : "Без замечаний"}</span></button>`).join("")}</nav>`).join("");
    const pagesHtml = exportServices.flatMap((h) => exportDataFor(h).map((psalm, index) => {
      const notes = psalm.notes.length ? `<details class="collapse notesCollapse"><summary><span><small>ЗАМЕЧАНИЯ К ТЕКСТУ</small><strong>${psalm.notes.length} ${psalm.notes.length===1?"замечание":"замечаний"}</strong></span><span class="collapseHint">Развернуть</span></summary><div class="list">${psalm.notes.map((note, noteIndex) => `<div class="item"><b>${noteIndex + 1}</b><p><strong>«${escapeHtml(psalm.text.slice(note.start,note.end))}»</strong>${tagBadgesHtml(note.tags)}<br>${formattedComment(note.text)}</p></div>`).join("")}</div></details>` : `<div class="empty">К этому тексту замечаний нет.</div>`;
      return `<article data-page="${escapeHtml(psalm.id)}" data-hour="${h}"${h === firstService && index === 0 ? "" : " hidden"}><div class="head"><h2>${escapeHtml(label(psalm))}</h2><span>${psalm.notes.length ? `${psalm.notes.length} замечаний` : "Без замечаний"}</span></div><div class="text">${markedText(psalm)}</div>${notes}</article>`;
    })).join("");
    const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Наглядная обратная связь чтецу — Часослов</title><style>
.diagonalStrike,.rich-extra{position:relative;display:inline-block;margin:1px;padding:1px 5px;border-radius:4px;background:#f4dfda;color:#8d372b;font-weight:400;text-decoration:none}.diagonalStrike:after,.rich-extra:after{content:"";position:absolute;z-index:1;left:-5px;right:-5px;top:50%;height:1px;background:#c53624;transform:rotate(-45deg) scaleX(1.12);transform-origin:center}.rich-replacement u{text-decoration-thickness:2px;text-underline-offset:3px}
.missingSlot{display:inline-block;margin:0 1px;color:#d03424!important;font-size:1.18em;font-weight:900;line-height:.8}.tip .missingSlot{color:#ff7765!important}
.commonWordList{columns:4 135px;column-gap:26px;margin:7px 0 18px;padding-left:28px}.commonWordList li{break-inside:avoid;margin:3px 0}.rich-replacement{display:inline-block;border-radius:4px;padding:0 3px;background:#e3edf5;color:#245e82;font-weight:800}.intro .commonWordList+p{margin-top:22px}.intro section>div>p{margin:8px 0;max-width:none;font-size:16px;font-weight:600;color:var(--ink)}
.commonTopic{margin:9px 0;border:1px solid var(--line);background:#faf8f2}.commonTopic>summary{cursor:pointer;list-style:none;padding:12px 15px;font-weight:800}.commonTopic>summary::-webkit-details-marker{display:none}.commonTopic>summary:before{content:"▶";display:inline-block;margin-right:9px;color:var(--red);font-size:10px}.commonTopic[open]>summary:before{content:"▼"}.commonTopic>div{padding:5px 15px 13px;border-top:1px solid var(--line)}
.collapse{margin-top:28px;border:1px solid var(--line);background:#faf8f2}.collapse summary{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px 22px;cursor:pointer;list-style:none;user-select:none}.collapse summary::-webkit-details-marker{display:none}.collapse summary span:first-child{display:grid;gap:4px}.collapse summary small{color:var(--red);font-size:9px;font-weight:800;letter-spacing:.18em}.collapse summary strong{font:25px Georgia,serif}.collapseHint{font-size:11px;font-weight:700;color:var(--red)}.collapseHint:before{content:"＋ ";font-size:16px}.collapse[open] .collapseHint:before{content:"− "}.collapse[open] .collapseHint{font-size:0}.collapse[open] .collapseHint:after{content:"Скрыть";font-size:11px}.commonBody{padding:15px 20px;border-top:1px solid var(--line);line-height:1.7}.notesCollapse{margin-top:0;border-width:1px 0 0}.notesCollapse summary{padding:14px 28px}.notesCollapse summary strong{font:18px Arial,sans-serif;font-weight:700}.notesCollapse .list{border-top:1px solid var(--line)}
:root{--ink:#17211f;--paper:#f4f1e8;--line:#d2ccbd;--red:#a43e2f;--green:#38564d}*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--paper);color:var(--ink);font-family:Arial,sans-serif}button{font:inherit;cursor:pointer}.badges{display:flex!important;flex-wrap:wrap;gap:5px;margin:6px 0!important}.badges span{display:inline-block!important;margin:0!important;border-radius:999px;padding:3px 7px;background:#f1d999;color:#26312e!important;font-size:9px!important;font-weight:800}.top{padding:28px clamp(20px,7vw,100px);display:flex;justify-content:space-between;align-items:end;border-bottom:1px solid var(--line);background:#f8f6ef}.eyebrow{margin:0 0 7px;color:var(--red);font-size:10px;font-weight:800;letter-spacing:.22em}.top h1{margin:0;font:700 clamp(25px,4vw,40px) Georgia,serif}.date{font-size:12px;color:#6f7874}.intro{padding:36px clamp(20px,7vw,100px) 28px}.intro p{max-width:720px;line-height:1.65;color:#59635f}.tabs{display:grid;grid-template-columns:1fr 1fr;padding:0 clamp(20px,7vw,100px);border-block:1px solid var(--line)}.tabs button,.psalms button{border:0;border-left:1px solid var(--line);background:transparent;padding:18px 24px;text-align:left}.tabs button:last-child{border-right:1px solid var(--line)}.tabs strong{font:38px Georgia}.tabs span{margin-left:16px;font-size:11px;color:#77807c}.tabs .active{background:var(--green);color:white}.tabs .active span{color:#dce5e1}.content{padding:42px clamp(20px,7vw,100px) 80px}.psalms{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);border-bottom:0}.psalms button{border-left:0;border-right:1px solid var(--line);background:#eee9dd}.psalms button:last-child{border-right:0}.psalms strong{font:31px Georgia;color:var(--red)}.psalms span{display:block;margin-top:4px;font-size:10px;color:#747d79}.psalms .active{background:#faf8f2;box-shadow:inset 0 4px var(--green)}article{background:#faf8f2;border:1px solid var(--line)}.head{padding:19px 28px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center}.head h2{font:34px Georgia;margin:0}.head span{font-size:11px;color:#737c78}.text{padding:34px clamp(22px,5vw,70px);font:19px/1.95 Georgia,serif;white-space:pre-wrap}.note{position:relative;background:#e8b55d;border-bottom:2px solid #9a4e2e;padding:1px 0}.tip{visibility:hidden;opacity:0;position:absolute;z-index:5;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);width:min(260px,80vw);padding:12px 14px;background:var(--ink);color:#fff;font:12px/1.5 Arial;border-radius:2px;transition:.15s;white-space:pre-line}.note:hover .tip,.note:focus .tip,.note.open .tip{visibility:visible;opacity:1}.list{border-top:1px solid var(--line);padding:16px 28px 24px}.item{display:grid;grid-template-columns:25px 1fr;gap:10px;padding:11px 0;border-bottom:1px solid #e2ded4;font-size:13px;line-height:1.55}.item b{color:var(--red)}.item p{margin:0;white-space:pre-line}.empty{padding:42px;color:#78817d;text-align:center}footer{padding:22px;text-align:center;border-top:1px solid var(--line);font-size:11px;color:#77807c}@media(max-width:600px){.top{display:block}.date{margin-top:14px}.tabs{padding:0}.tabs button{padding:15px}.tabs strong{font-size:30px}.tabs span{display:block;margin:4px 0 0}.content{padding:28px 12px 55px}.psalms button{padding:13px 10px}.text{padding:25px 19px;font-size:18px}.tip{position:fixed;left:16px;right:16px;bottom:18px;transform:none;width:auto}.head{padding:16px 20px}}
.collapse summary{justify-content:flex-start!important;gap:16px!important;transition:background .15s}.collapse summary:hover,.collapse summary:focus-visible{background:#eee9dd;outline:none}.collapseHint{display:inline-flex!important;align-items:center;border:1px solid var(--red);border-radius:999px;padding:7px 11px;background:#fff4e8;color:var(--red);font-size:11px!important;font-weight:800;white-space:nowrap}.collapseHint:before{content:"▶"!important;margin-right:6px;font-size:9px!important}.collapse[open] .collapseHint:before{content:"▼"!important}.collapse[open] .collapseHint{font-size:0!important}.collapse[open] .collapseHint:after{content:"Свернуть"!important;font-size:11px}html,body{max-width:100%;overflow-x:hidden}.top,.intro,.tabs,.content{width:min(100%,1600px);margin-left:auto;margin-right:auto}.text{overflow:visible}.tip{width:min(440px,80vw);max-height:none;overflow:visible}
@media(max-width:700px){.top{display:block;padding:22px 16px}.date{margin-top:10px}.intro{padding:24px 14px}.collapse summary{align-items:flex-start;flex-wrap:wrap;padding:15px}.collapse summary span:first-child{width:100%}.collapse summary strong{font-size:22px}.commonBody{padding:13px}.tabs{padding:0}.tabs button{padding:13px 10px}.tabs strong{font-size:28px}.tabs span{display:block;margin:5px 0 0}.content{padding:25px 10px 48px}.psalms{grid-template-columns:1fr}.psalms button{border-right:0;border-bottom:1px solid var(--line);padding:12px}.psalms strong{font-size:24px}.head{padding:15px}.head h2{font-size:28px}.text{padding:22px 15px;font-size:18px;line-height:1.8}.notesCollapse summary{padding:13px 15px}.list{padding:10px 14px 18px}.item{grid-template-columns:21px minmax(0,1fr)}.commonWordList{columns:2 115px;padding-left:23px}.tip{position:fixed;left:12px;right:12px;bottom:12px;transform:none;width:auto}}
@media(max-width:420px){.commonWordList{columns:1}.tabs strong{font-size:25px}}
</style></head><body><header class="top"><div><p class="eyebrow">ОБРАТНАЯ СВЯЗЬ ЧТЕЦУ</p><h1>Молитвословия Часослова</h1></div><div class="date">Подготовлено: ${created}</div></header><section class="intro"><p>В тексте отмечены фрагменты, к которым оставлены замечания. Наведите указатель на выделение или нажмите на него, чтобы прочитать комментарий.</p>${commonRulesHtml}</section><nav class="tabs" id="hours">${hoursHtml}</nav><main class="content">${psalmTabsHtml}<section id="pages">${pagesHtml}</section></main><footer>Автономный документ · подключение к интернету не требуется</footer>
<script>(()=>{const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];const showPsalm=(id,h)=>{const tabs=q('[data-psalm-tabs="'+h+'"]');if(!tabs)return;qa("button",tabs).forEach(el=>{const on=el.dataset.psalm===id;el.classList.toggle("active",on);el.setAttribute("aria-pressed",String(on))});qa("[data-page]").forEach(el=>{el.hidden=el.dataset.page!==id})};const showHour=h=>{qa(".tabs button[data-hour]").forEach(el=>{const on=el.dataset.hour===h;el.classList.toggle("active",on);el.setAttribute("aria-pressed",String(on))});qa("[data-psalm-tabs]").forEach(el=>{el.hidden=el.dataset.psalmTabs!==h});const tabs=q('[data-psalm-tabs="'+h+'"]');const selected=q("button.active",tabs)||q("button",tabs);if(selected)showPsalm(selected.dataset.psalm,h)};document.addEventListener("click",e=>{const target=e.target instanceof Element?e.target:null;if(!target)return;const hourButton=target.closest(".tabs [data-hour]");const psalmButton=target.closest("[data-psalm]");const note=target.closest(".note");if(hourButton)showHour(hourButton.dataset.hour);if(psalmButton)showPsalm(psalmButton.dataset.psalm,psalmButton.dataset.hour);if(note){qa(".note.open").forEach(el=>{if(el!==note)el.classList.remove("open")});note.classList.toggle("open")}});showHour(${JSON.stringify(firstService)})})();<\/script></body></html>`;
    const url = URL.createObjectURL(new Blob(["\ufeff", html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `teksty-3-i-6-chasa-s-zamechaniyami-${new Date().toISOString().slice(0,10)}.html`;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 5000);
  }
  async function importData(file?: File) {
    if (!file) return;
    try { if(file.size>MAX_IMPORT_BYTES)throw new Error("Файл превышает допустимый размер 2 МБ"); const imported=validateImportedProject(JSON.parse(await file.text()),file.size); setData(safeStore(imported.data)); setServiceTitles(imported.serviceTitles); setCommonErrors(imported.commonErrors);commonValueRef.current=imported.commonErrors;commonHistoryRef.current=[imported.commonErrors];commonHistoryIndexRef.current=0;if(commonRef.current)commonRef.current.innerHTML=imported.commonErrors } catch(error) { alert(error instanceof Error?error.message:"Не удалось прочитать файл. Выберите резервную копию JSON."); }
  }

  return <main>
    <header className="topbar"><div><p className="eyebrow">ОБРАТНАЯ СВЯЗЬ ЧТЕЦУ</p><h1>Молитвословия Часослова</h1></div><div className="actions"><span className="saved"><i/> Сохранено · {noteCount} замечаний</span><button className="ghost" onClick={()=>setBuilderOpen(true)}>Конструктор</button><button className="ghost" onClick={()=>{chooseReviewed();setExportPickerOpen(true)}} title="Выбрать службы и тексты, которые войдут в отчёт">Состав отчёта</button><button className="ghost" onClick={() => fileRef.current?.click()} title="Загрузить ранее сохранённый проект JSON">Импортировать проект</button><button className="ghost" onClick={exportData} title="Сохранить все службы, тексты и замечания в JSON">Экспортировать проект</button><button className="dark" onClick={exportStandaloneHtml} title="Создать автономный HTML для передачи чтецу">Сформировать отчёт</button><input ref={fileRef} hidden type="file" accept="application/json" onChange={(e) => importData(e.target.files?.[0])}/></div></header>
    <section className="hero"><div><p className="kicker">Рабочая тетрадь проверяющего</p><h2>Наглядная обратная<br/><em>связь чтецу</em></h2><p className="lead">Начинающий чтец записывает чтение на диктофон, а проверяющий отмечает ошибки непосредственно в молитвословиях Часослова.</p></div><div className="steps"><span>01</span><p><b>Выберите службу</b><br/>и откройте нужное молитвословие</p><span>02</span><p><b>Выделите ошибочно прочитанный фрагмент</b><br/>и добавьте наглядное замечание</p><span>03</span><p><b>Скачайте заполненный HTML</b><br/>и передайте обратную связь чтецу</p></div></section>
    <nav className="hourTabs" aria-label="Выбор службы">{serviceIds.map((h) => <button key={h} className={hour===h?"active":""} onClick={() => {setHour(h);setSelection(null)}}><small>{h==="sixpsalms"?"УТРЕНЯ":HOURS.includes(h)?"ЧАС":"СЛУЖБА"}</small><strong>{h==="sixpsalms"?"6 пс.":HOURS.includes(h)?h:"＋"}</strong><span>{hourTitle(h)} · {(data[h]||[]).reduce((s,p)=>s+p.notes.length,0)} замечаний</span></button>)}</nav>
    <details className="commonErrors commonErrorsCollapse"><summary><span><span className="kicker">ОБЩИЕ ЗАМЕЧАНИЯ</span><strong>Общие замечания к чтению</strong></span><span className="collapseToggle">Развернуть</span></summary><div className="commonErrorsContent"><div><p>То, что относится сразу ко всему чтению. Получатель увидит текст именно в таком виде.</p></div><div className="richWrap"><div className="richToolbar" aria-label="Оформление общих замечаний"><button title="Отменить (Ctrl+Z)" onMouseDown={e=>{e.preventDefault();commonUndo(-1)}}>↶</button><button title="Вернуть (Ctrl+Shift+Z)" onMouseDown={e=>{e.preventDefault();commonUndo(1)}}>↷</button>{[["bold","B","Жирный"],["italic","I","Курсив"],["underline","U","Подчёркивание"],["strikeThrough","S","Зачёркивание"],["insertUnorderedList","•","Маркерованный список"],["insertOrderedList","1.","Нумерованный список"]].map(([cmd,caption,title])=><button key={cmd} title={title} onMouseDown={e=>{e.preventDefault();commonCommand(cmd)}}>{caption}</button>)}<span className="toolbarDivider"/>{(["stress","omission","replacement","extra"] as const).map(tag=><button className={`semanticTool tag-${tag}`} key={tag} title={`${tagMeta(tag).tip}. Сначала выделите фрагмент.`} onMouseDown={e=>{e.preventDefault();commonSemanticMark(tag)}}>{tagMeta(tag).label}</button>)}</div><div ref={commonRef} className="richEditor" contentEditable suppressContentEditableWarning aria-label="Общие замечания к чтению" onMouseUp={saveCommonRange} onKeyUp={saveCommonRange} onInput={e=>rememberCommon(e.currentTarget.innerHTML)} onBlur={()=>setCommonErrors(commonValueRef.current)} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.code==="KeyZ"){e.preventDefault();commonUndo(e.shiftKey?1:-1)}}} /></div></div></details>
    <section className="workspace"><div className="sectionTitle"><span>{hour==="sixpsalms"?"☦":`0${hour}`}</span><div><p>ТЕКСТЫ СЛУЖБЫ</p><h3>{hourTitle(hour)}</h3></div></div>
    <nav className="psalmTabs" aria-label={`Тексты службы «${hourTitle(hour)}»`}>{data[hour].map((item) => <button key={item.id} className={openPsalm[hour]===item.id?"active":""} onClick={()=>{setOpenPsalm(old=>({...old,[hour]:item.id}));setSelection(null)}}><span>{item.kind==="prayer"?"Молитва":"Псалом"}</span><strong>{item.kind==="prayer"?item.title:item.number}</strong><small>{item.notes.length ? `${item.notes.length} замеч.` : "Без замечаний"}</small></button>)}</nav>
    <div className="psalms">{data[hour].filter(psalm=>psalm.id===openPsalm[hour]).map((psalm) => <article className="psalmCard" key={psalm.id}>
      <div className="cardHead"><div><p>{psalm.kind==="prayer"?"МОЛИТВА":"ПСАЛОМ"}</p><h4>{psalm.kind==="prayer"?psalm.title:psalm.number}</h4></div><span>{psalm.notes.length?`${psalm.notes.length} замеч.`:"Без замечаний"}</span></div>
      {editing===psalm.id ? <div className="editor"><textarea ref={draftRef} autoFocus value={draft} onChange={(e)=>setDraft(e.target.value)} placeholder="Введите полный текст…"/><div><button className="ghost" onClick={accentDraft}>◌́ Поставить ударение</button><button className="ghost" onClick={()=>setEditing(null)}>Отмена</button><button className="dark" onClick={()=>saveText(psalm)}>Сохранить текст</button></div><p>Замечания сохранятся, если отмеченные фрагменты останутся в новом тексте. Перед удалением непривязанных замечаний появится подтверждение.</p></div> : <><div className="psalmText" onMouseUp={(e)=>captureSelection(psalm,e.currentTarget,e.target)}>{renderText(psalm)}</div><div className="cardFoot"><button onClick={()=>{setEditing(psalm.id);setDraft(psalm.text)}}>Изменить текст</button><span>Выделите фразу, чтобы оставить замечание</span></div></>}
      {psalm.notes.length>0 && <details className="notesDetails"><summary><span><small>ЗАМЕЧАНИЯ К ТЕКСТУ</small><strong>{psalm.notes.length} замечаний</strong></span><span className="collapseToggle">Развернуть</span></summary><div className="notesList">{psalm.notes.map((n,i)=><div key={n.id}><b>{i+1}</b><p><strong>«{psalm.text.slice(n.start,n.end)}»</strong><span className="tagRow">{(n.tags||[]).map(tag=><span className={`tag tag-${tag}`} title={tagMeta(tag).tip} key={tag}>{tagMeta(tag).label}</span>)}</span><span className="noteDescription">{renderFormattedComment(n.text)}</span></p><button className="promoteNote" title="Перенести размеченную пару в общие ошибки" onClick={()=>promoteToCommon(psalm,n)}>В общие</button><button className="editNote" aria-label="Редактировать замечание" onClick={()=>openNoteEditor(psalm,n)}>Изменить</button><button aria-label="Удалить замечание" onClick={()=>updatePsalm(psalm.id,p=>({...p,notes:p.notes.filter(x=>x.id!==n.id)}))}>×</button></div>)}</div></details>}
    </article>)}</div><div className="resetBar"><button className="danger" onClick={()=>openReset("text")}>Управление сбросом…</button><span>Вкладка · служба · вся проверка</span></div></section>
    {resetOpen&&<div className="modalShade" onMouseDown={()=>setResetOpen(false)}><section className="modal resetModal" onMouseDown={e=>e.stopPropagation()}><p>СБРОС ЗАМЕЧАНИЙ</p><h3>Что именно сбросить?</h3><div className="resetChoices"><label><input type="radio" name="reset-scope" checked={resetScope==="text"} onChange={()=>setResetScope("text")}/><span><strong>Текущую вкладку</strong><small>{currentText?.title||currentText?.number||"Нет выбранной вкладки"} · {currentText?.notes.length||0} замечаний</small></span></label><label><input type="radio" name="reset-scope" checked={resetScope==="service"} onChange={()=>setResetScope("service")}/><span><strong>Текущую службу</strong><small>{hourTitle(hour)} · {(data[hour]||[]).reduce((sum,item)=>sum+item.notes.length,0)} замечаний</small></span></label><label><input type="radio" name="reset-scope" checked={resetScope==="all"} onChange={()=>setResetScope("all")}/><span><strong>Всю проверку</strong><small>Все службы · {noteCount} замечаний</small></span></label></div><label className="resetCommon"><input type="checkbox" checked={resetCommon} onChange={e=>setResetCommon(e.target.checked)}/><span>Также удалить общие замечания</span></label><div className="resetWarning"><strong>Будет удалено: {resetCount} замечаний.</strong><br/>Службы, вкладки и исходные тексты останутся.</div><div><button className="ghost" onClick={()=>setResetOpen(false)}>Отмена</button><button className="danger" disabled={!resetCount&&!resetCommon} onClick={applyReset}>Перейти к подтверждению</button></div></section></div>}
    {builderOpen&&<div className="modalShade" onMouseDown={()=>setBuilderOpen(false)}><section className="modal builderModal" onMouseDown={e=>e.stopPropagation()}><p>КОНСТРУКТОР СЛУЖБ</p><h3>Службы и вкладки</h3><div className="structureManager">{serviceIds.map(service=><section key={service}><header><strong>{hourTitle(service)}</strong><span><button className="ghost" onClick={()=>resetServiceReview(service)}>Сбросить замечания</button><button className="ghost" onClick={()=>renameService(service)}>Переименовать</button><button className="danger" onClick={()=>deleteService(service)}>Удалить</button></span></header>{(data[service]||[]).map(item=><div key={item.id}><span>{item.title||`Псалом ${item.number}`}</span><span><button onClick={()=>resetTextReview(service,item)}>Сбросить замечания</button><button onClick={()=>renameText(service,item)}>Переименовать</button><button className="danger" onClick={()=>deleteText(service,item)}>Удалить</button></span></div>)}</section>)}</div><hr/><label>Новая служба</label><div className="inlineForm"><input value={newServiceTitle} onChange={e=>setNewServiceTitle(e.target.value)} placeholder="Например, Вечерня"/><button className="dark" onClick={addService}>Добавить службу</button></div><hr/><label>Новая вкладка в разделе «{hourTitle(hour)}»</label><input value={newTextTitle} onChange={e=>setNewTextTitle(e.target.value)} placeholder="Название молитвы или псалма"/><div className="editorTools"><button className="ghost" onClick={()=>{const el=document.querySelector<HTMLTextAreaElement>('.builderText');if(!el)return;const pos=el.selectionStart;setNewTextBody(newTextBody.slice(0,pos)+'́'+newTextBody.slice(pos));requestAnimationFrame(()=>el.focus())}}>◌́ Ударение</button></div><textarea className="builderText" value={newTextBody} onChange={e=>setNewTextBody(e.target.value)} placeholder="Полный текст…"/><div><button className="ghost" onClick={()=>setBuilderOpen(false)}>Закрыть</button><button className="dark" onClick={addTextToService}>Добавить вкладку</button></div></section></div>}
    {exportPickerOpen&&<div className="modalShade" onMouseDown={()=>setExportPickerOpen(false)}><section className="modal exportModal" onMouseDown={e=>e.stopPropagation()}><p>СОСТАВ ОТЧЁТА</p><h3>Что увидит чтец</h3><label className="commonExportChoice"><input type="checkbox" checked={includeCommonInReport} onChange={e=>setIncludeCommonInReport(e.target.checked)}/><span>Включить общие замечания</span></label><div className="pickerActions"><button className="ghost" onClick={chooseReviewed}>Выбрать только с замечаниями</button><button className="ghost" onClick={()=>setExportSelection(new Set(serviceIds.flatMap(service=>(data[service]||[]).map(item=>exportKey(service,item.id)))))}>Выбрать всё</button><button className="ghost" onClick={()=>setExportSelection(new Set())}>Снять всё</button></div><div className="exportTree">{serviceIds.map(service=><fieldset key={service}><legend><span>{hourTitle(service)}</span><button type="button" onClick={()=>selectServiceForExport(service)}>Выбрать весь раздел</button></legend>{(data[service]||[]).map(item=><label key={item.id}><input type="checkbox" checked={exportSelection.has(exportKey(service,item.id))} onChange={()=>toggleExport(service,item.id)}/><span>{item.title||`Псалом ${item.number}`}</span><small>{item.notes.length} замеч.</small></label>)}</fieldset>)}</div><div><button className="ghost" onClick={()=>setExportPickerOpen(false)}>Готово</button><button className="dark" onClick={()=>{setExportPickerOpen(false);exportStandaloneHtml()}}>Сформировать выбранный отчёт</button></div></section></div>}
    {(selection||editingNote) && <div className="modalShade" onMouseDown={editingNote?closeNoteEditor:cancelSelection}>
      <section className="modal" onMouseDown={(e)=>e.stopPropagation()}>
        <p>{editingNote?"РЕДАКТИРОВАНИЕ ЗАМЕЧАНИЯ":"НОВОЕ ЗАМЕЧАНИЕ"}</p>
        <h3>«{selection?.quote || editingNote?.quote}»</h3>
        <label>Добавьте один или несколько типов ошибки</label>
        <div className="tagPicker">{BUILTIN_TAGS.map(tag=><span role="button" tabIndex={0} key={tag} className={`tagChoice ${activeTags.includes(tag)?"active":""}`} title={tagMeta(tag).tip} onClick={()=>addTagLine(tag)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" ")addTagLine(tag)}}>{tagMeta(tag).label}</span>)}</div>
        <div className="selectedTags">{activeTags.map(tag=><span className="tag" title={tagMeta(tag).tip} key={tag}>{tagMeta(tag).label}<button type="button" aria-label={`Убрать ${tagMeta(tag).label}`} onClick={()=>setActiveTags(old=>old.filter(x=>x!==tag))}>×</button></span>)}</div>
        <div className="customTag"><input list="known-error-tags" value={customTag} onChange={e=>setCustomTag(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addTagLine(customTag)}}} placeholder="Свой тип ошибки…"/><datalist id="known-error-tags">{knownCustomTags.map(tag=><option value={tag} key={tag}/>)}</datalist><button type="button" onClick={()=>addTagLine(customTag)} disabled={!customTag.trim()}>Добавить</button></div>
        <div className="formatBar" aria-label="Оформление замечания"><button type="button" onClick={()=>formatComment("stress")}>◌́ Ударение</button><button type="button" onClick={()=>formatComment("bold")}><b>Жирный</b></button><button type="button" className="missingSlotTool" title="Поставить красную точку на месте пропущенной буквы" onClick={()=>formatComment("missingSlot")}>· Пропуск</button><span className="missingGroup" aria-label="Положение пропуска"><button type="button" className="missingTool" title="Вставить перед выделенным" onClick={()=>formatComment("missingLeft")}>＋ буква</button><button type="button" className="missingTool" title="Вставить между частями слова" onClick={()=>formatComment("missingBoth")}>＋ буква ＋</button><button type="button" className="missingTool" title="Вставить после выделенного" onClick={()=>formatComment("missingRight")}>буква ＋</button></span><button type="button" className="replaceTool" onClick={()=>formatComment("replace")}>↔ Замена</button><button type="button" className="extraTool" onClick={()=>formatComment("extra")}><s>Лишнее</s></button></div>
        <p className="formatHint">{lastTag?<>Строка для бейджа «{tagMeta(lastTag).label}»: {templateFor(lastTag)}</>:"Нажмите бейдж — соответствующая строка добавится в комментарий. Следующий бейдж добавит ещё одну строку."}</p>
        <textarea ref={commentRef} autoFocus value={comment} onChange={(e)=>changeComment(e.target.value,e.target.selectionStart,e.target.selectionEnd)} onKeyDown={(e)=>{if((e.ctrlKey||e.metaKey)&&e.code==="KeyZ"){e.preventDefault();commentUndo(e.shiftKey?1:-1);return}if(e.key==="Escape"){if(editingNote)closeNoteEditor();else cancelSelection();return}if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))(editingNote?saveEditedNote:addNote)()}} placeholder="Краткое замечание…"/>
        {comment.trim() && <div className="commentPreview"><small>ТАК УВИДИТ ПОЛУЧАТЕЛЬ</small><p>{renderFormattedComment(comment)}</p></div>}
        <div><button className="ghost" onClick={editingNote?closeNoteEditor:cancelSelection}>Отмена</button><button className="dark" onClick={editingNote?saveEditedNote:addNote} disabled={!comment.trim()}>{editingNote?"Сохранить изменения":"Добавить комментарий"}</button></div>
        <small>Выделите часть комментария и нажмите нужную кнопку · Ctrl / ⌘ + Enter — сохранить</small>
      </section>
    </div>}
    <footer>Данные хранятся в этом браузере. Для переноса на другое устройство скачайте копию.</footer>
  </main>;
}
