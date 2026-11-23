/** Word lists for the typing trainer: common, short words that kids actually type. */

export const UZ_WORDS = `
va bu u men sen biz siz ular bor yo'q ha emas uchun bilan lekin ham endi bugun ertaga kecha
kitob maktab sinf dars ustoz o'quvchi daftar qalam ruchka doska parta savol javob test baho
uy oila ota ona aka uka opa singil bobo buvi do'st qo'shni mehmon bola qiz o'g'il inson odam
non suv choy osh palov olma anor uzum gilos qovun tarvuz sut tuxum go'sht shakar tuz guruch
kun tun ertalab kechqurun hafta oy yil soat daqiqa vaqt bahor yoz kuz qish yomg'ir qor quyosh
katta kichik yangi eski yaxshi yomon tez sekin uzun qisqa oq qora qizil yashil ko'k sariq
borib kelib qilib yozib o'qib aytib ko'rib bilib o'ylab ishlab o'ynab yugurib sakrab kulib
bormoq kelmoq yozmoq o'qimoq aytmoq ko'rmoq bilmoq ishlamoq o'ynamoq o'rganmoq tushunmoq
kompyuter telefon internet sayt dastur kod fayl papka rasm video ovoz tugma ekran klaviatura
shahar qishloq ko'cha yo'l bozor do'kon bog' daryo tog' dengiz osmon yer daraxt gul o'simlik
mushuk it ot qush baliq sigir qo'y tovuq sher bo'ri tulki quyon ayiq fil maymun ilon
bir ikki uch to'rt besh olti yetti sakkiz to'qqiz o'n yuz ming birinchi oxirgi har hamma
qanday qayerda qachon nima kim nega qancha qaysi shunday bunday hech hali doim ba'zan
fikr g'oya bilim ilm tajriba harakat natija maqsad reja vazifa loyiha xato yutuq orzu
sport futbol shaxmat suzish yugurish musobaqa jamoa g'olib o'yin to'p darvoza ochko
sun'iy intellekt algoritm o'zgaruvchi shart sikl funksiya prompt model ma'lumot tarmoq
`
  .trim()
  .split(/\s+/)
  .map((w) => w.replace(/[^\p{L}'’]/gu, ""))
  .filter((w) => w.length > 0);

export const EN_WORDS = `
the be to of and a in that have it for not on with he as you do at this but his by from they we
say her she or an will my one all would there their what so up out if about who get which go me
when make can like time no just him know take people into year your good some could them see
other than then now look only come its over think also back after use two how our work first
well way even new want because any these give day most us is was are been has had were said
make find long down call where water side made part over world live place little sound name
very through just form great think help line turn move right boy old too same tell does set
three want air well also play small end put home read hand port large spell add land here must
big high such follow act why ask men change went light kind off need house picture try again
animal point mother father page letter answer school grow study learn plant cover food sun four
between state keep eye never last let thought city tree cross farm hard start might story saw
far sea draw left late run while press close night real life few north open seem together next
white children begin got walk example ease paper group always music those both mark often until
computer code game data robot smart idea think solve build test`
  .trim()
  .split(/\s+/);

export type TypingLang = "uz" | "en";

/** A random run of words long enough for the test (fast typists never run out). */
export function randomWords(lang: TypingLang, count = 250) {
  const list = lang === "uz" ? UZ_WORDS : EN_WORDS;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let w = list[Math.floor(Math.random() * list.length)];
    if (w === out[out.length - 1]) w = list[(list.indexOf(w) + 1) % list.length];
    out.push(w);
  }
  return out;
}
