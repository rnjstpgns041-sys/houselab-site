const CASES = [
  { f:"appliance", tex:"tex-rack", region:"용인", space:"다용도실", scope:"세탁기 위 렉 설치, 전동 리프트로 건조기 상부 적재", date:"2026.10", complex:"신동백서해그랑블 2단지",
    title:"좁은 다용도실 세탁기 위 렉 설치 후 건조기 올리기", quote:"기존 세탁기는 그대로 사용하고 새로 구입한 건조기를 위에 올리고 싶어요.", url:"https://blog.naver.com/psb-7/224457416129" },
  { f:"removal", tex:"tex-small", region:"송파", space:"세탁 공간 벽면", scope:"벽걸이 미니세탁기 철거, 앙카볼트 제거, 타공 구멍 복원", date:"2026.11",
    title:"벽걸이 미니세탁기 철거와 벽면 복원", quote:"세탁기만 떼는 게 아니라 고정 볼트와 남는 구멍까지 정리해 주세요.", url:"https://blog.naver.com/psb-7/224463093778" },
  { f:"bathroom", tex:"tex-tile", region:"강동", space:"거실 벽", scope:"들뜬 벽타일 무파손 철거 후 기존 타일 재부착", date:"2026.10",
    title:"들뜬 거실 벽타일 철거 후 재사용", quote:"기존 타일은 그대로 쓰면서 다시 튼튼하게 붙일 수 있을까요?", url:"https://blog.naver.com/psb-7/224430974349" },
  { f:"appliance", tex:"tex-rack", region:"강동", space:"베란다", scope:"직렬 세탁기·건조기 임시 철거, 보일러 앞 공간 확보 후 재설치", date:"2026.08",
    title:"보일러 점검을 위한 세탁기·건조기 이동", quote:"세탁기와 건조기가 보일러 바로 앞을 가리고 있어요.", url:"https://blog.naver.com/psb-7/224379249664" },
  { f:"kitchen", tex:"tex-stone", region:"송파", space:"주방 하부장", scope:"파손 급수 밸브 정리, 식기세척기용 새 밸브 설치", date:"2026.08",
    title:"식기세척기 급수 밸브 새로 설치", quote:"급수 밸브가 망가져서 식기세척기를 쓸 수가 없어요.", url:"https://blog.naver.com/psb-7/224381878395" },
  { f:"kitchen", tex:"tex-stone", region:"경기 광주", space:"주방 상판", scope:"기존 가스레인지 철거, 2구 제품 교체 설치", date:"2026.06",
    title:"싱크대 2구 가스레인지 교체", quote:"오래된 가스레인지를 새 제품으로 바꾸고 싶어요.", url:"https://blog.naver.com/psb-7/224316527399" },
  { f:"removal", tex:"tex-stone", region:"송파", space:"거실 아트월", scope:"아트월 타일 타공 구멍 메움과 색 맞춤 복원", date:"2026.06",
    title:"거실 아트월 타일 구멍 복원", quote:"TV 떼고 남은 구멍을 눈에 안 띄게 메워 주세요.", url:"https://blog.naver.com/psb-7/224317299691" },
  { f:"kitchen", tex:"tex-wood", space:"주방 상판", scope:"큰 타공부 인조대리석 덧댐 보강 후 매립형 가스레인지 설치", date:"2026.08",
    title:"사이즈 안 맞는 가스레인지 매립 자리 보강", quote:"새로 산 가스레인지가 기존 자리보다 작아요.", url:"https://blog.naver.com/psb-7/224387214275" },
  { f:"bathroom", tex:"tex-small", space:"화장실", scope:"깨진 하부 고정 시멘트 제거, 변기 재고정", date:"2026.10",
    title:"흔들리는 변기 하부 고정 시멘트 보수", quote:"변기 아래 시멘트가 조금씩 깨져서 떨어지고 있어요.", url:"https://blog.naver.com/psb-7/224449591756" }
];
const CASES_PHOTOS = ["224480171508","224456254403","224449591756","224473898655","224430974349","224424462114","224461642539","224463093778","224429539221","224468665130"]
  .map(id => ({ src: `images/${id}-2.jpg`, url: `https://blog.naver.com/psb-7/${id}`, title: "현장 사진" }));
const list = document.getElementById("caseList");
const getPosts = window.getPosts = (() => { let pr; return () => (pr = pr || fetch("site.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null)).then(d => d && JSON.parse(JSON.stringify(d))); })();
const th = s => String(s ?? "").replace(/^images\/([^/]+)\.jpg$/, "images/t/$1.webp");
document.addEventListener("error", e => { const t = e.target; if (t.tagName === "IMG" && t.src.includes("/images/t/")) { t.src = t.src.replace("/images/t/", "/images/").replace(/\.webp$/, ".jpg"); } }, true);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const idOf = u => (String(u).match(/(\d{9,})/) || [])[1];
const CURATED = Object.fromEntries(CASES.map(c => [idOf(c.url), c]));
const REGIONS = ["송파","강동","강남","서초","용인","경기광주","광주","성남","분당","하남","수원","인천","구리","남양주","광명","고양","부천","안양","화성","평택","김포","파주","의정부","시흥","안산","서울"];
const KINDS = [
  ["repair", "가구·문 수리", /경첩|롤러|문짝|붙박이장|수납장|문 설치|도어락|손잡이/],
  ["appliance", "가전 설치", /식기세척기|가스레인지|하이라이트|인덕션|건조기|세탁기|콤보/],
  ["bathroom", "욕실 수리", /변기|욕실|화장실|세면대|욕조|타일|실리콘/],
  ["removal", "철거·복원", /철거|폐기|원상복구|앙카|복원/],
  ["kitchen", "주방 수리", /싱크|상판|상부장|하부장|주방|대리석|냉장고장|양념장/],
  ["etc", "기타 집수리", /./]
];
const TEX = { appliance:"tex-rack", kitchen:"tex-stone", bathroom:"tex-tile", removal:"tex-small", repair:"tex-wood", etc:"tex-small" };
const FMAP = { laundry:"appliance", tile:"bathroom", remove:"removal", restore:"removal" };
function fromPost(p) {
  const c = CURATED[p.id] || {};
  const K = f => KINDS.find(k => k[0] === f);
  const t = p.title;
  const kind = (p.cat && K(p.cat)) || KINDS.find(k => k[2].test(t));
  const region = c.region || REGIONS.find(r => p.title.startsWith(r)) || "";
  return {
    f: kind[0], tex: TEX[kind[0]], region,
    space: kind[1], scope: c.scope || p.title,
    date: (p.date || c.date || "").slice(0, 7), complex: c.complex || "",
    title: c.title || p.title, quote: p.quote || c.quote || "", url: p.url, img: (p.images || [])[1] || (p.images || [])[0] || "", b: (p.images || [])[0] || "", a: p.after || (p.images || [])[1] || "",
    area: p.area || "", job: p.job || "", work: p.work || null
  };
}
// 전체 보기: 주방 → 욕실·타일 → 철거를 번갈아 섞고 세탁실은 맨 뒤로, 다양한 작업이 앞에 오도록
function mix(arr) {
  const order = ["kitchen", "bathroom", "removal", "repair", "appliance", "etc"], g = order.map(k => arr.filter(c => c.f === k)), out = [];
  for (let i = 0; g.some(x => x[i]); i++) g.forEach(x => x[i] && out.push(x[i]));
  return out.concat(arr.filter(c => !order.includes(c.f)));
}
let ITEMS = mix(CASES);
let FILTER = "all";
function card(c) {
  const w = c.work || {};
  const head = c.job ? [c.area, c.job].filter(Boolean).join(" ") : c.title;
  const tag = [c.area || c.region, c.space].filter(Boolean).join(" · ");
  const rows = [
    ["작업 전", w.before || (c.quote ? "“" + c.quote + "”" : "")],
    ["작업 내용", (w.steps || []).join(" → ")],
    ["작업 완료", w.done || ""],
    ["마무리", w.wrap || ""]
  ].filter(r => r[1]);
  return `
    <article class="case">
      <a class="photo ${c.img ? "" : c.tex}" href="${esc(c.url)}" target="_blank" rel="noopener" ${c.img ? "" : `role="img" aria-label="현장 사진 자리: ${esc(head)}"`}>
        ${c.b && c.a && c.b !== c.a
          ? `<img class="pb" src="${esc(th(c.b))}" alt="${esc(head)} 시공 전" loading="lazy" decoding="async"><img class="pa" src="${esc(th(c.a))}" alt="${esc(head)} 시공 후" loading="lazy" decoding="async"><span class="bt b">BEFORE</span><span class="bt a">AFTER</span>`
          : c.img ? `<img src="${esc(th(c.img))}" alt="${esc(head)} 현장 사진" loading="lazy" decoding="async">` : `<span class="ph-note">BEFORE / AFTER</span>`}
        ${tag ? `<span class="tag">${esc(tag)}</span>` : ""}
      </a>
      <h3>${esc(head)}</h3>
      ${rows.length ? `<dl class="work">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      <a class="more" href="${esc(c.url)}" target="_blank" rel="noopener">블로그에서 전체 과정 보기 →</a>
    </article>`;
}
let SHOW_ALL = false;
function render(f) {
  FILTER = f;
  const all = ITEMS.filter(c => f === "all" || c.f === f);
  const n = SHOW_ALL ? all.length : (innerWidth < 700 ? 3 : 6);
  list.innerHTML = all.slice(0, n).map(card).join("");
  const b = document.getElementById("moreCases");
  if (b) { b.hidden = all.length <= n; b.textContent = `작업 기록 더 보기 (${all.length - n}건)`; }
}
document.getElementById("moreCases").addEventListener("click", () => { SHOW_ALL = true; render(FILTER); });
render("all");

// 현장 사진 띠
function buildStrip(photos) {
  const html = photos.map(ph => `<a href="${esc(ph.url)}" target="_blank" rel="noopener" title="${esc(ph.title)}"><img src="${esc(th(ph.src))}" alt="${esc(ph.title)}" loading="lazy" decoding="async"></a>`).join("");
  document.getElementById("strip").innerHTML = html + html.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');
}
buildStrip(CASES_PHOTOS);

// 작업 전후 비교
const BA = [
{
"id": "224353957791",
"label": "75인치 TV 이동식 거치대",
"cat": "appl",
"title": "강동 벽걸이 설치 불가능 한 거실 75인치 TV 이동식 거치대 설치",
"quote": "이사하면서 가져온 75인치 TV를 설치하려는데 벽걸이 설치는 어렵다고 합니다. 무타공 벽걸이와 이동식 거치대 중 어떤 것이 좋을지…",
"b": "images/224353957791-1.jpg",
"a": "images/224353957791-2.jpg"
},
{
"id": "224480171508",
"label": "싱크볼·수전 교체",
"cat": "kitchen",
"title": "주방 분위기를 바꾸는 방법 한샘 사각 싱크볼 설치와 수전 교체",
"quote": "기존 싱크볼과 수전이 오래되어 새 제품으로 교체하고 싶습니다. 싱크대 전체를 바꾸는 것은 아니고 현재 상판과 하부장은…",
"b": "images/224480171508-1.jpg",
"a": "images/224480171508-a.jpg"
},
{
"id": "224456254403",
"label": "TV 철거·복구",
"cat": "remove",
"title": "무타공 벽걸이TV 이사 전 철거 및 콘센트 원상복구",
"quote": "이사를 가게 되어 벽걸이TV를 철거해야 합니다 무타공 방식으로 설치하면서 콘센트를 이용했는데 TV와 설치 장비를 모두…",
"b": "images/224456254403-1.jpg",
"a": "images/224456254403-a.jpg"
},
{
"id": "224449591756",
"label": "변기 하부 보수",
"cat": "bath",
"title": "변기 흔들림 원인 하부 고정 시멘트 깨짐 보수",
"quote": "변기 아래쪽 시멘트가 조금씩 깨져서 떨어지고 있습니다 그대로 사용해도 되는지 걱정되는데 깨진 부분을 제거하고 다시…",
"b": "images/224449591756-1.jpg",
"a": "images/224449591756-a.jpg"
},
{
"id": "224461642539",
"label": "싱크대 문짝·경첩",
"cat": "kitchen",
"title": "싱크대 문짝 경첩 파손 나사 구멍 메우고 다시 설치",
"quote": "싱크대 아래 수납장 문이 경첩 부분이 빠지면서 떨어졌습니다 문은 그대로 사용하고 싶은데 파손된 부분을 수리해서 다시…",
"b": "images/224461642539-1.jpg",
"a": "images/224461642539-a.jpg"
},
{
"id": "224370716572",
"label": "아트월 타일 복원",
"cat": "bath",
"title": "강남 거실 타일 부분 교체 아트월 파손 복원 후기",
"quote": "거실 아트월 타일이 충격을 받아 한 장이 크게 깨진 상태입니다. 깨진 부분이 날카롭고 파편이 떨어질까 걱정되어 손상된…",
"b": "images/224370716572-1.jpg",
"a": "images/224370716572-a.jpg"
},
{
"id": "224473898655",
"label": "상부장 철거",
"cat": "remove",
"title": "새집으로 이사 전 냉장고장 상부장 철거 작업",
"quote": "이사하면서 사용하던 냉장고 두 대를 모두 가져갈 예정입니다. 그런데 이사할 집의 냉장고장 상부장 크기가 서로 달라서…",
"b": "images/224473898655-1.jpg",
"a": "images/224473898655-a.jpg"
},
{
"id": "224424462114",
"label": "하이라이트 교체",
"cat": "appl",
"title": "하이라이트 교체 고장 난 가스 겸용 제품 철거 후 설치",
"quote": "세입자가 사용하고 있는 가스와 하이라이트 겸용 제품이 고장이 나서 사용할 수가 없습니다 창고에 예전에 사용하던 3구…",
"b": "images/224424462114-1.jpg",
"a": "images/224424462114-a.jpg"
},
{
"id": "224377062977",
"label": "콘센트 재설치",
"cat": "etc",
"title": "노원 거실 콘센트 빠짐 재설치 노출된 배선 정리",
"quote": "",
"b": "images/224377062977-1.jpg",
"a": "images/224377062977-a.jpg"
},
{
"id": "224430974349",
"label": "벽타일 재부착",
"cat": "bath",
"title": "강동 타일 시공 들뜬 거실 벽타일 철거 후 재사용",
"quote": "거실 벽에 붙어 있는 타일이 들떠 있는 것 같습니다 기존 타일은 그대로 사용하면서 다시 튼튼하게 붙일 수 있을까요",
"b": "images/224430974349-1.jpg",
"a": "images/224430974349-a.jpg"
},
{
"id": "224429539221",
"label": "빌트인 냉장고 철거",
"cat": "remove",
"title": "빌트인 냉장고 철거 후 외부 이동 폐기까지 진행",
"quote": "주방에 설치된 대형 빌트인 냉장고를 이제 사용하지 않을 예정입니다 제품이 너무 크고 무거워서 직접 빼내기가 어렵습니다…",
"b": "images/224429539221-1.jpg",
"a": "images/224429539221-a.jpg"
},
{
"id": "224380185643",
"label": "가스레인지 교체",
"cat": "appl",
"title": "가스레인지 교체 기존 대리석 크기 넓혀 새 제품 설치",
"quote": "기존에 사용하던 가스레인지가 오래되어 새 제품으로 교체하려고 합니다. 새 가스레인지를 구입했는데 기존 제품과 크기가…",
"b": "images/224380185643-1.jpg",
"a": "images/224380185643-a.jpg"
},
{
"id": "224378153205",
"label": "베란다 수납장 제작",
"cat": "etc",
"title": "베란다 빈 공간 활용 수납장 제작 및 문 설치",
"quote": "거실 베란다 끝 공간이 그냥 비어 있어서 활용하기가 아쉽습니다. 생활용품이나 자주 사용하지 않는 물건을 보관할 수 있도록…",
"b": "images/224378153205-1.jpg",
"a": "images/224378153205-a.jpg"
},
{
"id": "224366398094",
"label": "상부장 높이 리폼",
"cat": "kitchen",
"title": "냉장고장 상부장 높이 줄이기 새 냉장고 설치 전 맞춤 리폼 작업",
"quote": "기존 냉장고는 냉장고장 안에 잘 들어갔는데 이번에 새로 구입한 냉장고는 높이가 더 큰 제품입니다. 제품 사이즈를 확인해…",
"b": "images/224366398094-1.jpg",
"a": "images/224366398094-a.jpg"
},
{
"id": "224369083470",
"label": "식기세척기 교체",
"cat": "appl",
"title": "송파 오래된 SK 식기세척기 교체 밀레 빌트인 설치 완료",
"quote": "",
"b": "images/224369083470-1.jpg",
"a": "images/224369083470-a.jpg"
},
{
"id": "224364687869",
"label": "오븐장 철거",
"cat": "remove",
"title": "성남 오븐장 철거 식기세척기 자리 만들기 주방 리폼",
"quote": "기존에 사용하던 빌트인 가스레인지와 오븐장은 더 이상 사용하지 않습니다. 며칠 뒤 식기세척기가 들어올 예정이라 미리…",
"b": "images/224364687869-1.jpg",
"a": "images/224364687869-a.jpg"
},
{
"id": "224361286425",
"label": "식기세척기 빌트인",
"cat": "appl",
"title": "하남 6인용 식기세척기 빌트인 설치 빈 공간 리폼으로 완성한 작업",
"quote": "",
"b": "images/224361286425-1.jpg",
"a": "images/224361286425-a.jpg"
},
{
"id": "224359020669",
"label": "하이라이트 매립",
"cat": "appl",
"title": "하이라이트 교체 설치 기존 공간이 맞지 않아 대리석 절단으로 해결",
"quote": "",
"b": "images/224359020669-1.jpg",
"a": "images/224359020669-a.jpg"
},
{
"id": "224355100717",
"label": "3구 가스레인지",
"cat": "appl",
"title": "고장 난 가스레인지 교체 하츠 3구 가스레인지 설치 후기",
"quote": "",
"b": "images/224355100717-1.jpg",
"a": "images/224355100717-a.jpg"
},
{
"id": "224463093778",
"label": "미니세탁기 철거",
"cat": "remove",
"title": "송파 벽걸이 미니 세탁기 철거 앙카볼트 제거와 벽면 복원",
"quote": "벽에 설치되어 있는 미니 세탁기를 철거하려고 합니다 세탁기만 떼어내는 것이 아니라 벽에 박혀 있는 고정 볼트도 제거하고…",
"b": "images/224463093778-1.jpg",
"a": "images/224463093778-a.jpg"
},
{
"id": "224369550348",
"label": "AI 콤보 설치",
"cat": "appl",
"title": "삼성 AI 콤보 빌트인 설치 세탁장 맞춤 공간에 시공",
"quote": "",
"b": "images/224369550348-1.jpg",
"a": "images/224369550348-a.jpg"
},
{
"id": "224457416129",
"label": "건조기 렉 설치",
"cat": "appl",
"title": "용인 좁은 다용도실 세탁기 위 렉 설치 후 건조기 올리기",
"quote": "기존 세탁기는 그대로 사용하고 새로 구입한 건조기를 위쪽에 설치하고 싶습니다 다용도실이 좁아서 건조기를 놓을 자리가…",
"b": "images/224457416129-1.jpg",
"a": "images/224457416129-a.jpg"
},
{
"id": "224353421575",
"label": "세탁기·건조기 직렬",
"cat": "appl",
"title": "좁은 베란다 세탁기 건조기 직렬 설치 전동 리프트 시공 후기",
"quote": "고층 아파트라 베란다 공간이 많이 좁습니다. 세탁기 위에 건조기를 올리고 싶은데, 통로가 너무 좁아서 사람 둘이…",
"b": "images/224353421575-1.jpg",
"a": "images/224353421575-a.jpg"
}
];
const BA_CATS = [["all","전체"],["kitchen","주방"],["bath","욕실·타일"],["remove","철거·복원"],["appl","가전 설치"],["etc","기타"]];
let BA_CAT = "all", BA_N = 0;
const BA_STEP = () => innerWidth < 700 ? 4 : 9;
function drawBA() {
  const list = BA.filter(c => BA_CAT === "all" || c.cat === BA_CAT);
  document.getElementById("baCats").innerHTML = BA_CATS.filter(([k]) => k === "all" || BA.some(c => c.cat === k))
    .map(([k, n]) => `<button type="button" class="bac" data-k="${k}" aria-pressed="${k === BA_CAT}">${n} <span>${k === "all" ? BA.length : BA.filter(c => c.cat === k).length}</span></button>`).join("");
  document.getElementById("bapGrid").innerHTML = list.slice(0, BA_N).map(c => `
    <a class="bap" href="https://blog.naver.com/${c.blog || "psb-7"}/${c.id}" target="_blank" rel="noopener">
      <div class="bap-img"><figure><img src="${esc(th(c.b))}" alt="${esc(c.title)} 시공 전" loading="lazy" decoding="async"><span class="badge">BEFORE</span></figure><figure><img src="${esc(th(c.a))}" alt="${esc(c.title)} 시공 후" loading="lazy" decoding="async"><span class="badge after">AFTER</span></figure></div>
      <b>${esc(c.label)}</b><span>${esc(c.title)}</span>
    </a>`).join("");
  const btn = document.getElementById("moreBA");
  btn.hidden = BA_N >= list.length; btn.textContent = `전후 사진 더 보기 (${list.length - BA_N}건)`;
  document.querySelectorAll("#baCats .bac").forEach(b => b.addEventListener("click", () => { BA_CAT = b.dataset.k; BA_N = BA_STEP(); drawBA(); }));
}
document.getElementById("moreBA").addEventListener("click", () => { BA_N += BA_STEP(); drawBA(); });
BA_N = BA_STEP(); drawBA();

getPosts().then(d => {
  if (!d || !Array.isArray(d.posts) || !d.posts.length) return;
  // 실제 시공 글(고객 의뢰 내용이 있는 글)만 작업 기록에 표시
  const jobs = d.posts.filter(p => p.quote || CURATED[p.id]);
  if (!jobs.length) return;
  ITEMS = mix(jobs.map(fromPost));
  document.querySelectorAll(".filters .chip").forEach(b => { const f = b.dataset.f; b.hidden = f !== "all" && !ITEMS.some(c => c.f === f); });
  render(FILTER);
  const latest = d.posts.find(p => p.date);
  if (latest && document.getElementById("liveLatest")) document.getElementById("liveLatest").innerHTML = `최근 글 <b>${esc(latest.date)}</b> · <a href="${esc(latest.url)}" target="_blank" rel="noopener">${esc(latest.title)}</a>`;
  const photos = d.posts.filter(p => (p.images || []).length).flatMap(p => p.images.map(src => ({ src, url: p.url, title: p.title })));
  if (photos.length) buildStrip(photos);
}).catch(() => {});
document.querySelectorAll(".filters .chip").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".filters .chip").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  render(b.dataset.f);
}));

const $ = id => document.getElementById(id);
// 휴대폰: 아이폰은 "&body=", 안드로이드는 "?body=" 형식을 씀
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const IS_MOBILE = IS_IOS || /Android|Mobile/i.test(navigator.userAgent);
const SMS_SEP = IS_IOS ? "&" : "?";
// PC에서는 전화·문자 앱이 없으니 문의 칸으로 이동
if (!IS_MOBILE) document.querySelectorAll('a[href^="sms:"], a[href^="tel:"]').forEach(a => {
  if (a.closest("#contact")) return;
  a.addEventListener("click", e => { e.preventDefault(); document.getElementById("contact").scrollIntoView({ behavior: "smooth" }); });
});
function buildMsg() {
  const kind = (document.querySelector('input[name="kind"]:checked') || {}).value || "";
  const detail = $("job").value.trim();
  const when = $("whenText").value.trim() || (document.querySelector('input[name="when"]:checked') || {}).value || "";
  return `안녕하세요. 하우스랩건설 홈페이지 보고 무료 견적 문의드립니다.\n\n작업: ${kind}${detail ? " - " + detail : ""}\n지역: ${$("region").value.trim() || "(입력해 주세요)"}\n희망 일정: ${when}\n\n전체 사진과 문제 부위 사진 함께 보냅니다.`;
}
function update() {
  const msg = buildMsg();
  $("preview").textContent = msg;
  $("smsLink").href = "sms:01059317025" + SMS_SEP + "body=" + encodeURIComponent(msg);
}
$("quoteForm").addEventListener("input", update);
$("quoteForm").addEventListener("change", update);
update();
async function copy(text, okMsg) {
  try { await navigator.clipboard.writeText(text); $("status").textContent = okMsg; }
  catch { const r = document.createRange(); r.selectNodeContents($("preview")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $("status").textContent = "자동 복사가 안 돼서 내용을 선택해 두었습니다. 직접 복사해 주세요."; }
}
$("quoteForm").addEventListener("submit", e => { e.preventDefault(); copy(buildMsg(), "복사했습니다. 010-5931-7025로 문자에 붙여넣고 사진 2장을 첨부해 보내 주세요."); });

// 스크롤하면 나타나기 (처음 보이는 화면은 그대로)
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const els = document.querySelectorAll(".section-head, .service, .ba-grid > *, .steps li, .faq details, .area-grid > *, .contact-grid > *");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach(el => { el.classList.add("rv"); if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); } });
})();

// 첫 화면 세부 항목 누르면 작업 기록을 그 분야로 걸러서 보여주기
document.querySelectorAll("[data-go]").forEach(a => a.addEventListener("click", () => {
  const b = document.querySelector(`.filters .chip[data-f="${a.dataset.go}"]`);
  if (b) b.click();
}));

// 실제 현장 사진 모음
getPosts().then(d => {
  if (!d) return;
  const pics = d.posts.filter(p => p.quote && (p.images || []).length).flatMap(p => [p.images[0], p.after || p.images[1]].filter(Boolean).map((src, i) => ({ src, url: p.url, title: (p.job ? (p.area ? p.area + " " : "") + p.job : p.title) + (i ? " 시공 후" : " 시공 전") })));
  const grid = document.getElementById("gallery-grid"), btn = document.getElementById("moreGallery");
  let n = innerWidth < 700 ? 9 : 12;
  const draw = () => {
    grid.innerHTML = pics.slice(0, n).map(ph => `<a href="${esc(ph.url)}" target="_blank" rel="noopener"><img src="${esc(th(ph.src))}" alt="${esc(ph.title)} 현장 사진" loading="lazy" decoding="async"></a>`).join("");
    btn.hidden = n >= pics.length; btn.textContent = `사진 더 보기 (${pics.length - n}장)`;
  };
  btn.addEventListener("click", () => { n += 12; draw(); });
  draw();
}).catch(() => {});

// 후기: 휴대폰에서는 2개만 먼저
(() => { const b = document.getElementById("rvMore"); if (b) b.addEventListener("click", () => { document.querySelector("#reviews .rv-grid").classList.add("all"); b.parentElement.remove(); }); })();

// 소개: 블로그 시공 현장 수
getPosts().then(d => {
  if (!d) return; const n = d.posts.filter(p => p.quote && (p.images || []).length).length;
  if (n) document.getElementById("aboutCount").textContent = n + "건";
}).catch(() => {});
