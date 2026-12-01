/* XING.G TOCFL Khum? Thi thử CAT
   Mô phỏng 華語文能力測驗 電腦化適性測驗 (CAT):
   - Nghe: mỗi câu phát 1 lần, hết âm thanh có 10 giây để trả lời, hết giờ tự chuyển câu.
   - Đọc: thời gian chung cho cả phần, mỗi màn hình một câu.
   - Không quay lại câu trước. Câu tiếp theo được chọn theo câu trả lời (đúng → khó hơn, sai → dễ hơn).
   Ngân hàng mỗi đề: 30 câu nghe + 30 câu đọc, chia 3 mức (d:1–3). Mỗi lượt thi lấy 25 câu mỗi phần. */
(function(){
const BANK = Object.values(window.CATBANK||{}).sort((a,b)=>a.no-b.no);
const N = 25, ANSWER_SEC = 10, READ_MIN = 45;
const LV = {A:["Lv1 入門級 A1","Lv2 基礎級 A2","Chưa đạt Band A"],B:["Lv3 進階級 B1","Lv4 高階級 B2","Chưa đạt Band B"],C:["Lv5 流利級 C1","Lv6 精通級 C2","Chưa đạt Band C"]};
const BANDN = {A:"Band A 入門基礎級",B:"Band B 進階高階級",C:"Band C 流利精通級"};
const TYPE = {L:{pic:"看圖回答",qa:"問答理解",dlg:"對話理解",para:"段落理解"},R:{sent:"單句理解",pic:"看圖配對",fill:"選詞填空",cpl:"完成段落",read:"閱讀理解"}};
const TYPEVI = {pic:"Nhìn hình / bảng",qa:"Hỏi – đáp",dlg:"Hội thoại",para:"Đoạn văn",sent:"Hiểu câu",fill:"Chọn từ điền",cpl:"Hoàn thành đoạn văn",read:"Đọc hiểu"};
const LESSON = {"particles":"語氣助詞","common-errors":"易錯語法","synonyms":"近義詞辨析","bandb-grammar":"進階語法","robin-ecology":"栗背林鴝","antibiotics":"抗生素","c1c2-topics":"TOCFL C1–C2"};
const el = id => document.getElementById(id);
const E = s => String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const st = {get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const blank = s => E(s).replace(/＿{2,}/g,'<span class="blank">＿＿＿</span>').replace(/【(I{1,3}|IV)】/g,'<span class="ins">$1</span>');

/* ---------- speech ---------- */
const TTS = {ok:false, voices:[], vi:0, rate:1};
function loadVoices(){
  if(!("speechSynthesis" in window)) return;
  const all = speechSynthesis.getVoices();
  let z = all.filter(v=>/zh[-_]TW|zh[-_]Hant|cmn[-_]Hant|zh[-_]HK/i.test(v.lang));
  const rest = all.filter(v=>/^(zh|cmn)/i.test(v.lang) && !z.includes(v));
  TTS.voices = z.concat(rest); if(window.XGTTS){ TTS.voices.sort((a,b)=>XGTTS.score(b)-XGTTS.score(a)); } TTS.ok = TTS.voices.length>0;
  if(TTS.vi>=TTS.voices.length) TTS.vi=0;
}
if("speechSynthesis" in window){ loadVoices(); speechSynthesis.onvoiceschanged = ()=>{ loadVoices(); if(R && R.screen==="intro") drawIntro(); }; }
function chunks(t){ return String(t).split(/(?<=[。！？；!?])/).map(x=>x.trim()).filter(Boolean); }
function utter(text, spk, token){
  return new Promise(res=>{
    if(!TTS.ok || token!==R.token){ res(); return; }
    const u = new SpeechSynthesisUtterance(text);
    let v = TTS.voices[TTS.vi], p = spk==="男" ? .78 : spk==="女" ? 1.15 : 1;
    if(spk==="男" && TTS.vi===0 && window.XGTTS){ const m = XGTTS.voiceFor("男"); if(m && m!==v){ v = m; p = 1; } }
    u.voice = v; u.lang = v.lang; u.rate = TTS.rate; u.pitch = p;
    let done=false; const fin=()=>{ if(done) return; done=true; clearTimeout(to); res(); };
    u.onend=fin; u.onerror=fin;
    const to=setTimeout(fin, 3000 + text.length*420/TTS.rate);
    speechSynthesis.speak(u);
  });
}
async function speakLines(lines, token){
  for(const [spk,txt] of lines){
    for(const c of chunks(txt)){ if(token!==R.token) return; await utter(c, spk, token); }
    await wait(350, token);
  }
}
const wait = (ms, token) => new Promise(r=>setTimeout(r, token!==undefined && token!==R.token ? 0 : ms));
function stopSpeech(){ try{ speechSynthesis.cancel(); }catch(e){} }

/* ---------- state ---------- */
let R = null; // current run
const fresh = (t, mode) => ({t, mode, sec:"L", tier:2, used:{L:new Set(),R:new Set()}, log:[], cur:null, token:0, screen:"intro", readLeft:READ_MIN*60, timer:null, cd:null});
const linesOf = it => Array.isArray(it.s) ? it.s : [["",it.s]];
function pick(sec){
  const pool = R.t[sec], used = R.used[sec];
  const order = [R.tier, R.tier-1, R.tier+1, R.tier-2, R.tier+2].filter(d=>d>=1&&d<=3);
  for(const d of order){ const i = pool.findIndex((it,k)=>it.d===d && !used.has(k)); if(i>=0) return i; }
  return -1;
}
function shuffle(n){ const a=[...Array(n).keys()]; for(let i=n-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function ability(log, sec, band){
  const L = log.filter(x=>x.s===sec); if(!L.length) return {n:0,ok:0,ab:0,lv:LV[band][2]};
  const ok = L.filter(x=>x.ok).length; const answered = L.filter(x=>x.ans!=null).length;
  let ab = L.reduce((a,x)=>a+(x.ok?x.d:x.d-1),0)/N;
  const lv = ab>=2.2 ? LV[band][1] : ab>=1.4 ? LV[band][0] : LV[band][2];
  return {n:L.length, ok, answered, ab:Math.round(ab*100)/100, lv, rank: ab>=2.2?2:ab>=1.4?1:0};
}

/* ---------- list on page ---------- */
function drawList(){
  const box = el("catList"); if(!box) return;
  box.innerHTML = ["A","B","C"].map(b=>{
    const list = BANK.filter(t=>t.band===b); if(!list.length) return "";
    return `<div class="bandgroup"><div class="bandhead"><h3>${BANDN[b]}</h3><span>${list.length} đề kết quả xếp ${LV[b][0].split(" ")[0]} hoặc ${LV[b][1].split(" ")[0]}</span></div><div class="examlist">${list.map(t=>{
      const h = st.get("xingg-cat-"+t.id,null);
      const res = h ? `<div class="catres"><span>Nghe <b>${h.L.ok}/${N}</b> ${E(h.L.lv.split(" ")[0])}</span><span>Đọc <b>${h.R.ok}/${N}</b> ${E(h.R.lv.split(" ")[0])}</span></div>` : `<div class="prog2">Chưa thi</div>`;
      return `<article class="exam"><div class="eh"><div><h4>Đề luyện tập ${t.no} ${E(t.title)}</h4><div class="hz">${E(t.han)}</div></div><span class="tag">${b}</span></div>
        <div class="struct"><span>Nghe 25 câu</span><span>Đọc 25 câu ${READ_MIN} phút</span><span>Ngân hàng 60 câu</span></div>
        <p class="topicsline">${E(t.theme)}</p>${res}
        <div class="acts"><button class="btn-s fill" type="button" data-cat="${t.id}">Vào thi</button>${h?`<button class="btn-s" type="button" data-catrev="${t.id}">Xem lại bài</button>`:""}</div></article>`;}).join("")}</div></div>`;
  }).join("");
}

/* ---------- overlay screens ---------- */
function open(id, review){
  const t = BANK.find(x=>x.id===id); if(!t) return;
  R = fresh(t, "exam"); R.back = document.activeElement;
  el("catRoom").hidden=false; document.body.classList.add("noscroll");
  el("catTitle").textContent = `Đề luyện tập ${t.no} ${t.title}`; el("catSub").textContent = t.han;
  if(review){ const h=st.get("xingg-cat-"+id,null); if(h){ R.log=h.log; R.screen="result"; drawResult(true); return; } }
  drawIntro();
}
function close(){
  R.token++; stopSpeech(); clearInterval(R.timer); clearInterval(R.cd);
  el("catRoom").hidden=true; document.body.classList.remove("noscroll"); drawList();
  if(R.back) R.back.focus(); R=null;
}
function setBar(html){ el("catBar").innerHTML = html||""; }
function drawIntro(){
  R.screen="intro"; setBar("");
  const vopts = TTS.voices.map((v,i)=>`<option value="${i}" ${i===TTS.vi?"selected":""}>${E(v.name)} (${E(v.lang)})</option>`).join("");
  el("catMain").innerHTML = `<div class="catwrap">
    <div class="eyebrow">Mô phỏng bài thi 電腦化適性測驗 (CAT)</div>
    <h3 class="cath">Đề luyện tập ${R.t.no} ${E(R.t.title)}</h3>
    <p class="lead" style="margin:0">${E(R.t.theme)}</p>
    <div class="catgrid">
      <div class="card2"><h4>Phần 1 聽力 Nghe 25 câu</h4><ul><li>Mỗi câu chỉ phát <b>một lần</b>.</li><li>Phát xong có <b>10 giây</b> để chọn, hết giờ tự chuyển câu.</li><li>Dạng câu: 看圖回答, 問答理解, 對話理解, 段落理解.</li></ul></div>
      <div class="card2"><h4>Phần 2 閱讀 Đọc 25 câu ${READ_MIN} phút</h4><ul><li>Đồng hồ chạy chung cho cả phần.</li><li>Dạng câu: 單句理解, 看圖配對, 選詞填空, 完成段落, 閱讀理解.</li><li>Hết giờ, các câu chưa làm tính là sai.</li></ul></div>
    </div>
    <div class="card2"><h4>Quy tắc chung</h4><ul><li>Mỗi màn hình một câu, <b>không quay lại</b> câu trước.</li><li>Câu tiếp theo được chọn theo câu trả lời: đúng thì khó hơn, sai thì dễ hơn. Mỗi lần thi sẽ gặp bộ câu khác nhau.</li><li>Kết quả ước tính cấp độ cho từng phần: ${E(LV[R.t.band][0])}, ${E(LV[R.t.band][1])} hoặc chưa đạt. Đây là ước tính để luyện tập, không phải điểm chính thức.</li></ul></div>
    <div class="card2 hl"><h4>Kiểm tra âm thanh</h4>
      ${TTS.ok ? `<p style="margin:0 0 10px">Đeo tai nghe, bấm nghe thử. Nếu nghe rõ câu tiếng Trung là thiết bị đã sẵn sàng.</p>
      <div class="vrow"><label for="catVoice" class="sr">Giọng đọc</label><select id="catVoice">${vopts}</select>
      <label for="catRate" class="sr">Tốc độ</label><select id="catRate"><option value=".85" ${TTS.rate==.85?"selected":""}>Chậm</option><option value="1" ${TTS.rate==1?"selected":""}>Bình thường</option><option value="1.12" ${TTS.rate==1.12?"selected":""}>Nhanh</option></select>
      <button class="btn-s" type="button" id="catTest">▶ Nghe thử</button></div>`
      : `<p style="margin:0">Thiết bị này chưa có giọng đọc tiếng Trung, nên phần nghe sẽ <b>hiện lời thoại để đọc</b> thay cho âm thanh. Để nghe được, hãy dùng Chrome, Edge hoặc Safari, hoặc cài giọng đọc tiếng Trung (Đài Loan) trong cài đặt ngôn ngữ của máy.</p>`}
    </div>
    <div class="card2"><h4>Chế độ làm bài</h4>
      <div class="modes" role="radiogroup" aria-label="Chế độ">
        <label><input type="radio" name="catMode" value="exam" checked> <b>Thi thật</b> đúng quy tắc CAT</label>
        <label><input type="radio" name="catMode" value="practice"> <b>Luyện tập</b> được nghe lại, không giới hạn 10 giây</label>
      </div>
    </div>
    <div><button class="btn-s fill big" type="button" id="catStart">Bắt đầu phần nghe →</button></div>
  </div>`;
}
function startSection(sec){
  R.sec = sec; R.tier = 2; R.n = 0;
  if(sec==="R"){ R.readLeft = READ_MIN*60; clearInterval(R.timer); let last=Date.now();
    R.timer = setInterval(()=>{ const now=Date.now(); R.readLeft -= (now-last)/1000; last=now; drawClock(); if(R.readLeft<=0){ clearInterval(R.timer); timeUp(); } },500); }
  next();
}
function drawClock(){ const c=el("catClock"); if(!c) return; const s=Math.max(0,Math.round(R.readLeft)); c.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); c.classList.toggle("warn", s<=300); }
function next(){
  R.token++; stopSpeech(); clearInterval(R.cd);
  if(R.n>=N){ if(R.sec==="L") return drawBreak(); return finish(); }
  const i = pick(R.sec); if(i<0){ if(R.sec==="L") return drawBreak(); return finish(); }
  R.used[R.sec].add(i);
  const it = R.t[R.sec][i];
  R.cur = {i, it, ord: it.ns ? [0,1,2,3] : shuffle(it.o.length), ans:null, t0:Date.now()};
  R.n++; R.screen = R.sec;
  drawItem();
  if(R.sec==="L") playItem();
}
function optHTML(it, ord, sel, mark){
  return `<div class="copts ${Array.isArray(it.o[0])?"emo":""}" role="radiogroup" aria-label="Các phương án">${ord.map((k,j)=>{
    const o = it.o[k], lab = "ABCD"[j];
    const body = Array.isArray(o) ? `<span class="em" aria-hidden="true">${o[0]}</span><small>${E(o[1])}</small>` : `<span class="ot">${E(o)}</span>`;
    let cls = sel===k ? " on" : "";
    if(mark){ const a = it.a||0; if(k===a) cls += " right"; else if(sel===k) cls += " wrong"; }
    return `<button type="button" class="copt${cls}" data-k="${k}" role="radio" aria-checked="${sel===k}" ${mark?"disabled":""}><b>${lab}</b>${body}</button>`;
  }).join("")}</div>`;
}
function vis(v){
  if(!v) return "";
  if(v.k==="big") return `<div class="cv big"><small>${E(v.cap||"")}</small><b>${E(v.text)}</b></div>`;
  if(v.k==="sign") return `<div class="cv sign"><b>${E(v.title)}</b>${(v.lines||[]).map(l=>`<span>${E(l)}</span>`).join("")}</div>`;
  if(v.k==="table") return `<div class="cv tab"><b>${E(v.title||"")}</b><div class="tbl" style="border:0"><table>${v.head?`<thead><tr>${v.head.map(h=>`<th>${E(h)}</th>`).join("")}</tr></thead>`:""}<tbody>${v.rows.map(r=>`<tr>${r.map(c=>`<td>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  return "";
}
function drawItem(){
  const {it, ord, ans} = R.cur, sec = R.sec;
  const head = `<div class="cprog"><span class="secname">${sec==="L"?"聽力 Nghe":"閱讀 Đọc"}</span><span>Câu ${R.n} / ${N}</span><span class="ctype">${TYPE[sec][it.t]} ${TYPEVI[it.t]}</span></div><div class="pbar"><i style="width:${(R.n-1)/N*100}%"></i></div>`;
  let body = "";
  if(sec==="L"){
    body = `${vis(it.v)}<div class="audio" id="catAudio"><span class="dot"></span><span id="catAudioTxt">Đang phát…</span></div><div id="catScript"></div>`;
  } else {
    body = `${vis(it.v)}${it.x?`<div class="stim han">${blank(it.x)}</div>`:""}${it.q?`<div class="cq han">${blank(it.q)}</div>`:""}`;
  }
  el("catMain").innerHTML = `<div class="catwrap item">${head}${body}${optHTML(it, ord, ans)}<div class="cnext"><span id="catCd" class="cd"></span>${sec==="L"&&R.mode==="practice"?`<button class="btn-s" type="button" id="catReplay">↻ Nghe lại</button>`:""}<button class="btn-s fill" type="button" id="catNext" ${sec==="L"?"disabled":""}>${R.n===N?(sec==="L"?"Hết phần nghe →":"Nộp bài →"):"Câu tiếp →"}</button></div></div>`;
  setBar(sec==="R" ? `<span class="clock" id="catClock"></span>` : `<span class="clock">${R.mode==="practice"?"Luyện tập":"Thi thật"}</span>`);
  if(sec==="R") drawClock();
}
async function playItem(){
  const token = R.token, it = R.cur.it;
  const txt = el("catAudioTxt"), box = el("catAudio");
  const lines = linesOf(it).concat(it.q ? [["問",it.q]] : []);
  if(TTS.ok){
    box.classList.add("on"); await wait(500, token);
    await speakLines(linesOf(it), token);
    if(it.q && token===R.token){ await wait(500, token); await utter(it.q, "", token); }
  } else {
    el("catScript").innerHTML = `<div class="script">${lines.map(([s,t])=>`<p>${s?`<b>${E(s)}：</b>`:""}${E(t)}</p>`).join("")}</div>`;
    txt.textContent = "Không có giọng đọc tiếng Trung đọc lời thoại";
    el("catNext").disabled = false;
    await wait(Math.min(25000, 2500 + lines.reduce((a,l)=>a+l[1].length,0)*160), token);
  }
  if(token!==R.token) return;
  box.classList.remove("on"); txt.textContent = "Đã phát xong hãy chọn đáp án";
  el("catNext").disabled = false;
  if(R.mode==="exam") countdown(token);
}
function countdown(token){
  let left = ANSWER_SEC; const cd = el("catCd");
  const draw = ()=>{ if(cd) cd.innerHTML = `<span class="ring" style="--p:${left/ANSWER_SEC}"></span>Còn ${left} giây`; };
  draw(); clearInterval(R.cd);
  R.cd = setInterval(()=>{ if(token!==R.token){ clearInterval(R.cd); return; } left--; draw(); if(left<=0){ clearInterval(R.cd); commit(); } },1000);
}
function commit(){
  const c = R.cur; if(!c) return;
  const a = c.it.a||0, ok = c.ans===a;
  R.log.push({s:R.sec, i:c.i, d:c.it.d, ans:c.ans, ok, ord:c.ord});
  R.tier = ok ? Math.min(3,R.tier+1) : Math.max(1,R.tier-1);
  R.cur = null; next();
}
function timeUp(){
  if(R.cur){ commit(); }
  R.token++; stopSpeech();
  while(R.n<N){ const i=pick("R"); if(i<0) break; R.used.R.add(i); const it=R.t.R[i]; R.log.push({s:"R",i,d:it.d,ans:null,ok:false,ord:[0,1,2,3],late:1}); R.n++; R.tier=Math.max(1,R.tier-1); }
  finish();
}
function drawBreak(){
  R.screen="break"; R.token++; stopSpeech(); setBar("");
  const a = ability(R.log,"L",R.t.band);
  el("catMain").innerHTML = `<div class="catwrap"><div class="eyebrow">Hết phần nghe</div><h3 class="cath">Nghỉ giữa giờ</h3>
    <p class="lead" style="margin:0">Bạn đã làm ${a.n} câu nghe. Phần đọc có ${N} câu trong ${READ_MIN} phút; đồng hồ bắt đầu chạy khi bạn bấm nút.</p>
    <div><button class="btn-s fill big" type="button" id="catStartR">Bắt đầu phần đọc →</button></div></div>`;
}
function finish(){
  clearInterval(R.timer); R.token++; stopSpeech();
  const L = ability(R.log,"L",R.t.band), Rd = ability(R.log,"R",R.t.band);
  st.set("xingg-cat-"+R.t.id, {at:Date.now(), mode:R.mode, L:{ok:L.ok,n:L.n,ab:L.ab,lv:L.lv}, R:{ok:Rd.ok,n:Rd.n,ab:Rd.ab,lv:Rd.lv}, log:R.log});
  window.XACC&&XACC.done("cat-"+R.t.id);
  { const n=(L.n||0)+(Rd.n||0); if(n) window.XACC&&XACC.score&&XACC.score("cat-"+R.t.id, (L.ok+Rd.ok)/n*100); }
  drawResult(false);
}
function drawResult(fromHistory){
  R.screen="result"; setBar("");
  const L = ability(R.log,"L",R.t.band), Rd = ability(R.log,"R",R.t.band);
  const overall = Math.min(L.rank, Rd.rank), names = LV[R.t.band];
  const lvName = overall===2?names[1]:overall===1?names[0]:names[2];
  const gauge = (a)=>`<div class="gauge"><i style="width:${Math.min(100,a.ab/3*100)}%"></i><span style="left:${1.4/3*100}%"></span><span style="left:${2.2/3*100}%"></span></div>`;
  const h = st.get("xingg-cat-"+R.t.id,null);
  el("catMain").innerHTML = `<div class="catwrap">
    <div class="eyebrow">${fromHistory&&h?`Kết quả lần thi gần nhất ${new Date(h.at).toLocaleString("vi-VN")}`:"Kết quả"}</div>
    <h3 class="cath">Cấp độ ước tính: ${E(lvName)}</h3>
    <div class="catgrid">
      <div class="card2"><h4>聽力 Nghe</h4><div class="big2">${L.ok}/${L.n||N}</div><p style="margin:4px 0 8px">câu đúng <b>${E(L.lv)}</b></p>${gauge(L)}<small class="muted">Chỉ số năng lực ${L.ab} / 3 mốc ${names[0].split(" ")[0]} từ 1,4 mốc ${names[1].split(" ")[0]} từ 2,2</small></div>
      <div class="card2"><h4>閱讀 Đọc</h4><div class="big2">${Rd.ok}/${N}</div><p style="margin:4px 0 8px">câu đúng <b>${E(Rd.lv)}</b></p>${gauge(Rd)}<small class="muted">Chỉ số năng lực ${Rd.ab} / 3${Rd.answered<Rd.n||Rd.n<N?` ${N-Rd.answered} câu không kịp làm tính là sai`:""}</small></div>
    </div>
    <p class="muted" style="margin:0;font-size:.88rem">Chỉ số năng lực tính theo mức khó của từng câu: câu đúng được tính bằng mức của câu (1–3), câu sai bằng mức đó trừ 1, chia cho ${N} câu. Cấp độ chung lấy theo phần thấp hơn. Đây là ước tính để luyện tập, không thay cho điểm thi chính thức.</p>
    <div class="acts2"><button class="btn-s fill" type="button" id="catRev">Xem lại từng câu</button><button class="btn-s" type="button" id="catAgain">Thi lại đề này</button></div>
    <div id="catReview"></div></div>`;
}
function drawReview(){
  const box = el("catReview");
  box.innerHTML = ["L","R"].map(sec=>{
    const L = R.log.filter(x=>x.s===sec);
    return `<h4 class="revh">${sec==="L"?"聽力 Nghe":"閱讀 Đọc"}</h4>`+L.map((x,j)=>{
      const it = R.t[sec][x.i];
      const script = sec==="L" ? `<div class="script">${linesOf(it).map(([s,t])=>`<p>${s?`<b>${E(s)}：</b>`:""}${E(t)}</p>`).join("")}${it.q?`<p><b>問：</b>${E(it.q)}</p>`:""}</div>` : `${it.x?`<div class="stim han">${blank(it.x)}</div>`:""}${it.q?`<div class="cq han">${blank(it.q)}</div>`:""}`;
      const ref = it.r ? `<button class="btn-s" type="button" data-les="${it.r[0]}" data-sl="${it.r[1]}">Ôn lại: ${E(LESSON[it.r[0]]||it.r[0])} slide ${it.r[1]}</button>` : "";
      return `<article class="rev ${x.ok?"good":"bad"}"><div class="revtop"><b>${sec==="L"?"Nghe":"Đọc"} ${j+1}</b><span>${TYPE[sec][it.t]}</span><span>Mức ${it.d}</span><span class="verdict">${x.ok?"Đúng":x.ans==null?(x.late?"Không kịp làm":"Không chọn"):"Sai"}</span></div>
        ${vis(it.v)}${script}${optHTML(it, x.ord, x.ans, true)}<p class="expl">${E(it.e)}</p>${ref}</article>`;
    }).join("");
  }).join("");
  box.scrollIntoView({block:"start"});
}

/* ---------- events ---------- */
el("catList") && el("catList").addEventListener("click",ev=>{
  const a=ev.target.closest("[data-cat]"); if(a) return open(a.dataset.cat,false);
  const b=ev.target.closest("[data-catrev]"); if(b) return open(b.dataset.catrev,true);
});
el("catMain").addEventListener("click",ev=>{
  const t = ev.target.closest("button"); if(!t) return;
  if(t.id==="catTest"){ R.token++; stopSpeech(); const tok=R.token; speakLines([["女","你好！這是華語文能力測驗的聲音測試。"],["男","如果你聽得清楚，就可以開始考試了。"]], tok); return; }
  if(t.id==="catStart"){ const m=document.querySelector('input[name="catMode"]:checked'); R.mode = m?m.value:"exam"; R.token++; stopSpeech(); return startSection("L"); }
  if(t.id==="catStartR") return startSection("R");
  if(t.id==="catNext"){ if(R.sec==="L" && t.disabled) return; return commit(); }
  if(t.id==="catReplay"){ R.token++; stopSpeech(); clearInterval(R.cd); el("catNext").disabled=true; return playItem(); }
  if(t.id==="catRev") return drawReview();
  if(t.id==="catAgain"){ const id=R.t.id; R.token++; R=fresh(R.t,"exam"); R.back=null; return drawIntro(); }
  if(t.dataset.les){ if(typeof openLesson==="function") openLesson(t.dataset.les, +t.dataset.sl); return; }
  if(t.dataset.k!==undefined && R.cur && !t.disabled){
    R.cur.ans = +t.dataset.k;
    el("catMain").querySelectorAll(".copt").forEach(b=>{ const on=+b.dataset.k===R.cur.ans; b.classList.toggle("on",on); b.setAttribute("aria-checked",on); });
  }
});
el("catMain").addEventListener("change",ev=>{
  if(ev.target.id==="catVoice") TTS.vi=+ev.target.value;
  if(ev.target.id==="catRate") TTS.rate=+ev.target.value;
});
el("catExit").addEventListener("click",()=>{
  if(!R) return;
  if(R.screen==="L"||R.screen==="R"||R.screen==="break"){
    el("catConfirm").hidden=false; return;
  }
  close();
});
el("catConfirm").addEventListener("click",ev=>{
  if(ev.target.id==="catQuit"){ el("catConfirm").hidden=true; close(); }
  if(ev.target.id==="catStay"){ el("catConfirm").hidden=true; }
});
document.addEventListener("keydown",ev=>{
  if(!R || el("catRoom").hidden) return;
  if(ev.key==="Escape"){ el("catExit").click(); return; }
  if((R.screen==="L"||R.screen==="R") && /^[1-4a-dA-D]$/.test(ev.key) && R.cur){
    const j = "1234".includes(ev.key) ? +ev.key-1 : "abcd".indexOf(ev.key.toLowerCase());
    const k = R.cur.ord[j]; const b = el("catMain").querySelector(`.copt[data-k="${k}"]`); if(b) b.click();
  }
});
drawList();
window.CATENGINE = {open, BANK};
})();
