// かいご手帳 アプリ本体
// 更新したら APP_VERSION と APP_UPDATED を書きかえ、changelog.html にも追記してください。
const APP_VERSION = "1.7.0";
const APP_UPDATED = "2026-12-20";
(function(){
  // ===== 広告の設定 =====
  // A8.net等で発行した「テキストリンク」のURLと表示文を入れてください。
  // 例） {text:"介護用品をAmazonで見る", url:"https://px.a8.net/svt/ejp?a8mat=XXXX"},
  const ADS=[
  ];
  // バナー広告：A8.net等で発行した「広告リンクコード」（HTML）を ` ` の中にそのまま貼り付けてください。
  // 例） `<a href="https://px.a8.net/svt/ejp?a8mat=XXXX" rel="nofollow"><img border="0" width="300" height="250" alt="" src="https://www27.a8.net/svt/bgt?aid=XXXX"></a><img border="0" width="1" height="1" src="https://www13.a8.net/0.gif?a8mat=XXXX" alt="">`,
  // 案内文つきバナー広告：{copy:"案内文", html:`A8.net等の広告リンクコード`} の形で並べます。
  // 案内文の改行は \n 、スマホで折り返してよい区切りは | で入れます。上から順に表示されます。
  const AD_ITEMS=[
    { // 1. 宅配食（メディカルフードサービス）336x280　slot:"inline" … PDFボタンの下に単独で表示
      id:"mfs", slot:"inline",
      copy:"介護や仕事で、|食事の準備まで|手が回らない日に。\n宅配食の|メニュー・料金を|確認できます。",
      html:`<a href="https://px.a8.net/svt/ejp?a8mat=4BGMKB+5AIRWI+4GYQ+5ZU29" rel="nofollow"><img border="0" width="336" height="280" alt="健康宅配食 メディカルフードサービス" src="https://www23.a8.net/svt/bgt?aid=261116219320&wid=003&eno=01&mid=s00000020861001007000&mc=1"></a><img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BGMKB+5AIRWI+4GYQ+5ZU29" alt="">`},
    { // 2. 布団丸洗い 300x250
      id:"futon",
      copy:"介護で布団を|干すのが|大変なときに。\n布団の丸洗いを|宅配で頼める|サービスです。",
      html:`<a href="https://px.a8.net/svt/ejp?a8mat=4BGMKE+D2CI82+1S5Q+6EER5" rel="nofollow"><img border="0" width="300" height="250" alt="布団の丸洗い宅配サービス" src="https://www25.a8.net/svt/bgt?aid=261116222790&wid=003&eno=01&mid=s00000008315001075000&mc=1"></a><img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BGMKE+D2CI82+1S5Q+6EER5" alt="">`},
    { // 3. 家事代行サービス 300x250
      id:"kaji",
      copy:"介護で家事まで|手が回らないときに。\n家事代行サービスの|内容・料金を|確認できます。",
      html:`<a href="https://px.a8.net/svt/ejp?a8mat=4BGMKE+E0A7PE+5Y56+5ZEMP" rel="nofollow"><img border="0" width="300" height="250" alt="家事代行サービス" src="https://www29.a8.net/svt/bgt?aid=261116222847&wid=003&eno=01&mid=s00000027753001005000&mc=1"></a><img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BGMKE+E0A7PE+5Y56+5ZEMP" alt="">`},
  ];
  (function renderAds(){
    const list=ADS.filter(a=>a&&a.text&&/^https:\/\//.test(a.url||""));
    const items=AD_ITEMS.filter(x=>x&&typeof x.html==="string"&&x.html.trim());
    if(!list.length&&!items.length)return;
    const bx=document.getElementById("adBanners");
    const inlineSlot=document.getElementById("adInlineSlot");
    let bottomCount=list.length;
    items.forEach(x=>{
      const card=document.createElement("div");card.className="ad-card";
      if(x.copy){const p=document.createElement("p");p.className="ad-copy";x.copy.split("\n").forEach((line,i)=>{if(i)p.appendChild(document.createElement("br"));line.split("|").forEach(t=>{const sp=document.createElement("span");sp.className="ph";sp.textContent=t;p.appendChild(sp)})});card.appendChild(p)}
      const b=document.createElement("div");b.className="ad-banner";b.innerHTML=x.html;
      b.querySelectorAll("a").forEach(a=>{a.target="_blank";a.rel="nofollow sponsored noopener";if(x.id){a.dataset.ad=x.id;a.dataset.adPlace=x.slot==="inline"?"home_pdf":"home_bottom";}});
      card.appendChild(b);
      if(x.slot==="inline"&&inlineSlot){inlineSlot.appendChild(card);document.getElementById("adInline").style.display="block";}
      else{bx.appendChild(card);bottomCount++;}
    });
    const box=document.getElementById("adList");
    list.forEach(a=>{const el=document.createElement("a");el.href=a.url;el.textContent=a.text;el.target="_blank";el.rel="nofollow sponsored noopener";box.appendChild(el)});
    if(bottomCount)document.getElementById("adArea").style.display="block";
  })();

  const LEVELS=["要支援1","要支援2","要介護1","要介護2","要介護3","要介護4","要介護5","申請中","未定"];
  const LS_KEY="kaigo-techo-v1";
  let state={basic:{},health:{},contacts:[],clinics:[],services:[]};
  function normalize(d){return {basic:d.basic||{},health:d.health||{},contacts:d.contacts||[],clinics:d.clinics||[],services:d.services||[]}}
  let restoreMode=false, confirmAction=null, editingClinic=null, editingContact=null;
  let editingId=null;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // 文字サイズ
  function setSize(px){document.documentElement.style.fontSize=px+"px";try{localStorage.setItem("kaigo-size",px)}catch(e){}}
  try{const s=localStorage.getItem("kaigo-size");if(s)setSize(s)}catch(e){}
  document.querySelectorAll("[data-size]").forEach(b=>b.onclick=()=>setSize(b.dataset.size));

  // 選択肢を作る
  $("levelChoice").innerHTML=LEVELS.map(l=>`<label><input type="radio" name="level" value="${l}"><span>${l}</span></label>`).join("");
  const daySel=$("s_day");
  for(let d=1;d<=31;d++)daySel.insertAdjacentHTML("beforeend",`<option value="${d}日">毎月${d}日</option>`);
  daySel.insertAdjacentHTML("beforeend",`<option value="月末">毎月 月末</option>`);

  function telLink(num){
    if(!num)return `<span class="val empty">未入力</span>`;
    const clean=num.replace(/[^\d+]/g,"");
    return `<span class="val">${esc(num)}</span><br><a class="tel" href="tel:${clean}">📞 電話をかける</a>`;
  }
  function row(label,inner){return `<div class="row"><span class="lbl">${label}</span>${inner}</div>`}
  function txt(v){return v?`<span class="val">${esc(v)}</span>`:`<span class="val empty">未入力</span>`}
  function fmtDate(d){if(!d)return "";const [y,m,dd]=d.split("-");return `${y}年${+m}月${+dd}日`}

  function render(){
    const b=state.basic||{};
    $("whoLead").textContent=b.name?`${b.name} さんの介護の連絡先`:"介護の連絡先をひとまとめに";
    $("personView").innerHTML=row("利用者氏名",b.name?`<span class="val" style="font-size:1.5rem">${esc(b.name)}</span>`+(b.kana?`<br><span style="font-size:1rem">${esc(b.kana)}</span>`:""):`<span class="val empty">未入力</span>`);
    $("sumPerson").textContent=b.name||"";
    $("sumBasic").textContent=b.level||"";
    $("sumClinic").textContent=state.clinics.length?state.clinics.length+"件":"";
    const ctl=$("contactList");
    ctl.innerHTML=state.contacts.length?state.contacts.map(k=>`<div class="item">
        <h3>${esc(k.name||"（名前なし）")}${k.relation?`<span class="tag">${esc(k.relation)}</span>`:""}</h3>
        ${row("電話番号",telLink(k.tel))}
        ${k.tel2?row("もう一つの電話番号",telLink(k.tel2)):""}
        ${k.note?row("備考",`<div class="note">${esc(k.note)}</div>`):""}
        <div class="actions"><button class="btn-ghost btn-wide" data-kedit="${k.id}">書きかえる</button></div>
      </div>`).join(""):`<div class="empty-box" style="margin-bottom:12px">まだ登録がありません。</div>`;
    ctl.querySelectorAll("[data-kedit]").forEach(x=>x.onclick=()=>openContact(x.dataset.kedit));
    $("basicView").innerHTML=
      row("介護認定",b.level?`<span class="big-level">${esc(b.level)}</span>`:`<span class="val empty">未入力</span>`)+
      row("有効期限",b.expire?txt(fmtDate(b.expire)):`<span class="val empty">未入力</span>`);
    $("cmView").innerHTML=row("ケアマネの氏名",b.cmName?`<span class="val" style="font-size:1.45rem">${esc(b.cmName)}</span>`:`<span class="val empty">未入力</span>`)+
      row("ケアマネの連絡先",telLink(b.cmTel));
    $("cmOfficeView").innerHTML=row("事業所名",txt(b.cmOffice))+row("事業所の連絡先",telLink(b.cmOfficeTel));

    const h=state.health||{};
    const ml=v=>v?`<span class="val" style="white-space:pre-wrap">${esc(v)}</span>`:`<span class="val empty">未入力</span>`;
    $("healthView").innerHTML=row("既往歴",ml(h.history))+row("持病",ml(h.chronic))+row("飲んでいるお薬",ml(h.meds))+
      row("アレルギー",h.allergy?`<span class="val" style="color:var(--accent)">${esc(h.allergy)}</span>`:`<span class="val empty">未入力</span>`);
    $("sumHealth").textContent=h.allergy&&h.allergy!=="なし"?"アレルギーあり":"";

    const cl=$("clinicList");
    cl.innerHTML=state.clinics.length?state.clinics.map(c=>`<div class="item">
        <h3>${esc(c.name||"（病院名なし）")}${c.dept?`<span class="tag">${esc(c.dept)}</span>`:""}</h3>
        ${row("主治医",txt(c.doctor))}
        ${row("電話番号",telLink(c.tel))}
        ${c.note?row("備考",`<div class="note">${esc(c.note)}</div>`):""}
        <div class="actions"><button class="btn-ghost btn-wide" data-cedit="${c.id}">書きかえる</button></div>
      </div>`).join(""):`<div class="empty-box" style="margin-bottom:12px">まだ登録がありません。</div>`;
    cl.querySelectorAll("[data-cedit]").forEach(b=>b.onclick=()=>openClinic(b.dataset.cedit));

    const list=$("serviceList");
    if(!state.services.length){
      list.innerHTML=`<div class="card empty-box">まだ登録がありません。<br>下のボタンから追加してください。</div>`;
      return;
    }
    list.innerHTML=state.services.map(s=>{
      const cancel=s.cancelTel||s.tel;
      const pay=s.pay?`<span class="pay">${esc(s.pay)}</span>`+(s.pay==="引落し"&&s.debitDay?`<span class="val" style="margin-left:10px">毎月 ${esc(s.debitDay==="月末"?"月末":s.debitDay)}</span>`:""):`<span class="val empty">未入力</span>`;
      return `<section class="card">
        <h2>${esc(s.name||"（事業者名なし）")}${s.kind?`<span class="tag">${esc(s.kind)}</span>`:""}</h2>
        ${row("代表の連絡先",telLink(s.tel))}
        ${row("お休み（キャンセル）の連絡先",s.cancelTel?telLink(s.cancelTel):(s.tel?`<span class="val" style="font-size:1rem">代表と同じ</span>`:`<span class="val empty">未入力</span>`))}
        ${s.note?row("キャンセルの注意",`<div class="note">${esc(s.note)}</div>`):""}
        ${row("支払い方法",pay)}
        <div class="actions"><button class="btn-ghost btn-wide" data-edit="${s.id}">書きかえる</button></div>
      </section>`;
    }).join("");
    list.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openSvc(b.dataset.edit));
  }

  // 保存
  let saving=Promise.resolve();
  function save(){
    try{localStorage.setItem(LS_KEY,JSON.stringify(state));setStatus()}
    catch(e){setStatus(false,"⚠ 保存できませんでした。ブラウザの設定（プライベートモード等）をご確認ください")}
  }
  function setStatus(ok,msg){
    $("status").textContent=msg||"🔒 入力した内容は、このスマホの中にだけ保存されます（外部には送られません）";
  }
  function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),1800)}

  // シート
  function openSheet(id){$(id).classList.add("open");$(id).scrollTop=0;document.body.style.overflow="hidden"}
  function closeSheet(id){$(id).classList.remove("open");document.body.style.overflow=""}
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeSheet(b.dataset.close));

  // 基本情報
  $("editBasic").onclick=()=>{
    const f=$("basicForm"),b=state.basic||{};
    f.elements.namedItem("expire").value=b.expire||"";
    f.querySelectorAll("[name=level]").forEach(r=>r.checked=r.value===b.level);
    openSheet("basicSheet");
  };
  $("basicForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    const lv=f.querySelector("[name=level]:checked");
    state.basic=Object.assign({},state.basic,{level:lv?lv.value:"",expire:f.elements.namedItem("expire").value});
    save();render();closeSheet("basicSheet");toast("保存しました");
  };

  // サービス
  function syncDebit(){const p=$("svcForm").querySelector("[name=pay]:checked");$("debitField").style.display=p&&p.value==="引落し"?"block":"none"}
  $("svcForm").querySelectorAll("[name=pay]").forEach(r=>r.onchange=syncDebit);
  function openSvc(id){
    editingId=id||null;
    const s=state.services.find(x=>x.id===id)||{};
    const f=$("svcForm");
    f.elements.namedItem("kind").value=s.kind||"";f.elements.namedItem("name").value=s.name||"";f.elements.namedItem("tel").value=s.tel||"";f.elements.namedItem("cancelTel").value=s.cancelTel||"";f.elements.namedItem("note").value=s.note||"";f.elements.namedItem("debitDay").value=s.debitDay||"";
    f.querySelectorAll("[name=pay]").forEach(r=>r.checked=r.value===s.pay);
    $("svcTitle").textContent=id?"サービスを書きかえる":"サービスを追加";
    $("delSvc").style.display=id?"block":"none";
    syncDebit();openSheet("svcSheet");
  }
  $("addService").onclick=()=>openSvc(null);
  $("svcForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    const p=f.querySelector("[name=pay]:checked");
    const item={id:editingId||("s"+Date.now()),kind:f.elements.namedItem("kind").value,name:f.elements.namedItem("name").value.trim(),tel:f.elements.namedItem("tel").value.trim(),cancelTel:f.elements.namedItem("cancelTel").value.trim(),note:f.elements.namedItem("note").value.trim(),pay:p?p.value:"",debitDay:p&&p.value==="引落し"?f.elements.namedItem("debitDay").value:""};
    if(editingId){state.services=state.services.map(x=>x.id===editingId?item:x)}else{state.services.push(item)}
    save();render();closeSheet("svcSheet");toast("保存しました");
  };
  function askDelete(msg,fn){$("confirmMsg").textContent=msg;confirmAction=fn;$("confirmModal").classList.add("open")}
  $("delSvc").onclick=()=>{
    const s=state.services.find(x=>x.id===editingId);
    askDelete(`「${s&&s.name||"このサービス"}」を削除しますか？`,()=>{state.services=state.services.filter(x=>x.id!==editingId);closeSheet("svcSheet")});
  };
  $("confirmNo").onclick=()=>{$("confirmModal").classList.remove("open");confirmAction=null;restoreMode=false;$("confirmYes").textContent="削除する"};
  $("confirmYes").onclick=()=>{
    if(confirmAction)confirmAction();confirmAction=null;
    $("confirmModal").classList.remove("open");save();render();
    toast(restoreMode?"バックアップから戻しました":"削除しました");
    restoreMode=false;$("confirmYes").textContent="削除する";
  };

  // ケアマネ
  $("cmOfficeToggle").onclick=()=>{
    const v=$("cmOfficeView"),open=v.style.display==="none";
    v.style.display=open?"block":"none";
    $("cmOfficeToggle").setAttribute("aria-expanded",open);
    $("cmOfficeToggle").firstElementChild.textContent=open?"事業所の情報を閉じる":"事業所の情報を見る";
  };
  $("editCm").onclick=()=>{
    const f=$("cmForm"),b=state.basic||{};
    ["cmName","cmTel","cmOffice","cmOfficeTel"].forEach(k=>f.elements.namedItem(k).value=b[k]||"");
    openSheet("cmSheet");
  };
  $("cmForm").onsubmit=e=>{
    e.preventDefault();const f=e.target,o={};
    ["cmName","cmTel","cmOffice","cmOfficeTel"].forEach(k=>o[k]=f.elements.namedItem(k).value.trim());
    state.basic=Object.assign({},state.basic,o);
    save();render();closeSheet("cmSheet");toast("保存しました");
  };

  // 開け閉め
  document.querySelectorAll(".acc-head").forEach(h=>h.onclick=()=>{
    const open=h.parentElement.classList.toggle("open");h.setAttribute("aria-expanded",open);
  });

  // 利用者
  $("editPerson").onclick=()=>{
    const f=$("personForm"),b=state.basic||{};
    f.elements.namedItem("name").value=b.name||"";f.elements.namedItem("kana").value=b.kana||"";openSheet("personSheet");
  };
  $("personForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    state.basic=Object.assign({},state.basic,{name:f.elements.namedItem("name").value.trim(),kana:f.elements.namedItem("kana").value.trim()});
    save();render();closeSheet("personSheet");toast("保存しました");
  };

  // 緊急連絡先
  function openContact(id){
    editingContact=id||null;
    const k=state.contacts.find(x=>x.id===id)||{},f=$("contactForm");
    f.elements.namedItem("name").value=k.name||"";f.elements.namedItem("relation").value=k.relation||"";f.elements.namedItem("tel").value=k.tel||"";f.elements.namedItem("tel2").value=k.tel2||"";f.elements.namedItem("note").value=k.note||"";
    $("contactTitle").textContent=id?"緊急連絡先を書きかえる":"緊急連絡先を追加";
    $("delContact").style.display=id?"block":"none";
    openSheet("contactSheet");
  }
  $("addContact").onclick=()=>openContact(null);
  $("contactForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    const item={id:editingContact||("k"+Date.now()),name:f.elements.namedItem("name").value.trim(),relation:f.elements.namedItem("relation").value.trim(),tel:f.elements.namedItem("tel").value.trim(),tel2:f.elements.namedItem("tel2").value.trim(),note:f.elements.namedItem("note").value.trim()};
    if(editingContact){state.contacts=state.contacts.map(x=>x.id===editingContact?item:x)}else{state.contacts.push(item)}
    save();render();closeSheet("contactSheet");toast("保存しました");
  };
  $("delContact").onclick=()=>{
    const k=state.contacts.find(x=>x.id===editingContact);
    askDelete(`「${k&&k.name||"この連絡先"}」を削除しますか？`,()=>{state.contacts=state.contacts.filter(x=>x.id!==editingContact);closeSheet("contactSheet")});
  };

  // 既往歴
  $("editHealth").onclick=()=>{
    const f=$("healthForm"),h=state.health||{};
    f.elements.namedItem("history").value=h.history||"";f.elements.namedItem("chronic").value=h.chronic||"";f.elements.namedItem("meds").value=h.meds||"";f.elements.namedItem("allergy").value=h.allergy||"";
    openSheet("healthSheet");
  };
  $("healthForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    state.health={history:f.elements.namedItem("history").value.trim(),chronic:f.elements.namedItem("chronic").value.trim(),meds:f.elements.namedItem("meds").value.trim(),allergy:f.elements.namedItem("allergy").value.trim()};
    save();render();closeSheet("healthSheet");toast("保存しました");
  };

  // 医療機関
  function openClinic(id){
    editingClinic=id||null;
    const c=state.clinics.find(x=>x.id===id)||{},f=$("clinicForm");
    f.elements.namedItem("name").value=c.name||"";f.elements.namedItem("dept").value=c.dept||"";f.elements.namedItem("doctor").value=c.doctor||"";f.elements.namedItem("tel").value=c.tel||"";f.elements.namedItem("note").value=c.note||"";
    $("clinicTitle").textContent=id?"医療機関を書きかえる":"医療機関を追加";
    $("delClinic").style.display=id?"block":"none";
    openSheet("clinicSheet");
  }
  $("addClinic").onclick=()=>openClinic(null);
  $("clinicForm").onsubmit=e=>{
    e.preventDefault();const f=e.target;
    const item={id:editingClinic||("c"+Date.now()),name:f.elements.namedItem("name").value.trim(),dept:f.elements.namedItem("dept").value.trim(),doctor:f.elements.namedItem("doctor").value.trim(),tel:f.elements.namedItem("tel").value.trim(),note:f.elements.namedItem("note").value.trim()};
    if(editingClinic){state.clinics=state.clinics.map(x=>x.id===editingClinic?item:x)}else{state.clinics.push(item)}
    save();render();closeSheet("clinicSheet");toast("保存しました");
  };
  $("delClinic").onclick=()=>{
    const c=state.clinics.find(x=>x.id===editingClinic);
    askDelete(`「${c&&c.name||"この医療機関"}」を削除しますか？`,()=>{state.clinics=state.clinics.filter(x=>x.id!==editingClinic);closeSheet("clinicSheet")});
  };

  // ===== PDF出力 =====
  function loadScript(src){return new Promise((ok,ng)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ng;document.head.appendChild(s)})}
  async function ensureLibs(){
    if(!window.html2canvas)await loadScript("lib/html2canvas.min.js");
    if(!window.jspdf)await loadScript("lib/jspdf.umd.min.js");
  }
  const P={wrap:"padding:0 36px;",th:"width:30%;text-align:left;padding:10px 12px;background:#eef3f7;border:1px solid #999;font-size:17px;vertical-align:top",td:"padding:10px 12px;border:1px solid #999;font-size:20px;font-weight:700;word-break:break-all"};
  function pRow(k,v){return `<tr><th style="${P.th}">${k}</th><td style="${P.td}">${v?esc(v).replace(/\n/g,"<br>"):"<span style='color:#999;font-weight:400'>―</span>"}</td></tr>`}
  function buildPrintBlocks(){
    const b=state.basic||{},now=new Date();
    const blocks=[];
    blocks.push(`<div style="${P.wrap}padding-top:36px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #1f5f8b;padding-bottom:8px">
        <div style="font-size:32px;font-weight:700">介護の連絡先一覧</div>
        <div style="font-size:15px">作成日：${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日</div>
      </div></div>`);
    blocks.push(`<div style="${P.wrap}padding-top:18px">
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">■ 利用者</div>
      <table style="width:100%;border-collapse:collapse">
        ${pRow("利用者氏名",(b.name||"")+(b.kana?`（${b.kana}）`:""))}
      </table></div>`);
    blocks.push(`<div style="${P.wrap}padding-top:18px"><div style="font-size:22px;font-weight:700">■ 緊急連絡先（${state.contacts.length}件）</div></div>`);
    if(!state.contacts.length)blocks.push(`<div style="${P.wrap}padding-top:8px;font-size:18px">登録なし</div>`);
    state.contacts.forEach((k,i)=>{
      blocks.push(`<div style="${P.wrap}padding-top:10px">
        <div style="font-size:20px;font-weight:700;margin-bottom:6px">${i+1}. ${esc(k.name||"（名前なし）")}${k.relation?`<span style="font-size:16px;font-weight:400;margin-left:14px;display:inline-block">（${esc(k.relation)}）</span>`:""}</div>
        <table style="width:100%;border-collapse:collapse">${pRow("電話番号",k.tel)}${k.tel2?pRow("もう一つの電話番号",k.tel2):""}${k.note?pRow("備考",k.note):""}</table></div>`);
    });
    blocks.push(`<div style="${P.wrap}padding-top:22px">
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">■ 介護認定・ケアマネ</div>
      <table style="width:100%;border-collapse:collapse">
        ${pRow("介護認定",b.level)}${pRow("認定の有効期限",fmtDate(b.expire))}
        ${pRow("担当ケアマネ",b.cmName)}${pRow("ケアマネ連絡先",b.cmTel)}${pRow("ケアマネ事業所",b.cmOffice)}${pRow("事業所の連絡先",b.cmOfficeTel)}
      </table></div>`);
    const h=state.health||{};
    blocks.push(`<div style="${P.wrap}padding-top:22px">
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">■ 既往歴・持病・お薬</div>
      <table style="width:100%;border-collapse:collapse">
        ${pRow("既往歴",h.history)}${pRow("持病",h.chronic)}${pRow("飲んでいるお薬",h.meds)}${pRow("アレルギー",h.allergy)}
      </table></div>`);
    blocks.push(`<div style="${P.wrap}padding-top:22px"><div style="font-size:22px;font-weight:700">■ かかりつけ医療機関（${state.clinics.length}件）</div></div>`);
    if(!state.clinics.length)blocks.push(`<div style="${P.wrap}padding-top:8px;font-size:18px">登録なし</div>`);
    state.clinics.forEach((c,i)=>{
      blocks.push(`<div style="${P.wrap}padding-top:12px">
        <div style="font-size:20px;font-weight:700;margin-bottom:6px">${i+1}. ${esc(c.name||"（病院名なし）")}${c.dept?`<span style="font-size:16px;font-weight:400;margin-left:14px;display:inline-block">（${esc(c.dept)}）</span>`:""}</div>
        <table style="width:100%;border-collapse:collapse">${pRow("主治医",c.doctor)}${pRow("電話番号",c.tel)}${pRow("備考",c.note)}</table></div>`);
    });
    blocks.push(`<div style="${P.wrap}padding-top:22px"><div style="font-size:22px;font-weight:700">■ 利用しているサービス（${state.services.length}件）</div></div>`);
    if(!state.services.length)blocks.push(`<div style="${P.wrap}padding-top:8px;font-size:18px">登録なし</div>`);
    state.services.forEach((s,i)=>{
      const pay=s.pay?(s.pay+(s.pay==="引落し"&&s.debitDay?`（引落日：毎月 ${s.debitDay}）`:"")):"";
      blocks.push(`<div style="${P.wrap}padding-top:12px">
        <div style="font-size:20px;font-weight:700;margin-bottom:6px">${i+1}. ${esc(s.name||"（事業者名なし）")}${s.kind?`<span style="font-size:16px;font-weight:400;margin-left:14px;display:inline-block">（${esc(s.kind)}）</span>`:""}</div>
        <table style="width:100%;border-collapse:collapse">
          ${pRow("代表の連絡先",s.tel)}${pRow("キャンセル連絡先",s.cancelTel||(s.tel?"代表と同じ":""))}
          ${pRow("キャンセルの備考",s.note)}${pRow("支払い方法",pay)}
        </table></div>`);
    });
    blocks.push(`<div style="${P.wrap}padding-top:20px;padding-bottom:30px;font-size:14px;color:#555">かいご手帳で作成</div>`);
    return blocks;
  }
  async function makePdf(){
    const btn=$("pdfBtn");btn.disabled=true;const label=btn.innerHTML;btn.textContent="PDFを作っています…";
    try{
      await ensureLibs();
      try{await document.fonts.ready}catch(e){}
      const area=$("printArea");
      const {jsPDF}=window.jspdf;
      const pdf=new jsPDF({unit:"mm",format:"a4"});
      const PW=210,PH=297,M=10,usable=PH-M*2;
      let y=M;
      for(const html of buildPrintBlocks()){
        area.innerHTML=html;
        const c=await html2canvas(area,{scale:2,backgroundColor:"#ffffff",logging:false});
        const h=c.height*PW/c.width;
        if(y+h>PH-M&&y>M){pdf.addPage();y=M}
        pdf.addImage(c.toDataURL("image/jpeg",0.92),"JPEG",0,y,PW,Math.min(h,usable));
        y+=h;
      }
      area.innerHTML="";
      const blob=pdf.output("blob");
      const nm=(state.basic&&state.basic.name)?state.basic.name+"さん_":"";
      const fname=`介護の連絡先_${nm}${new Date().toISOString().slice(0,10)}.pdf`;
      const file=new File([blob],fname,{type:"application/pdf"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        try{await navigator.share({files:[file],title:"介護の連絡先"});toast("PDFを作りました");}
        catch(err){if(err&&err.name!=="AbortError")downloadBlob(blob,fname)}
      }else{downloadBlob(blob,fname);toast("PDFを保存しました")}
    }catch(e){
      toast("PDFを作れませんでした");
    }finally{btn.disabled=false;btn.innerHTML=label}
  }
  $("pdfBtn").onclick=makePdf;
  function downloadBlob(blob,fname){
    const url=URL.createObjectURL(blob);const a=document.createElement("a");
    a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }

  // ===== バックアップ =====
  $("backupBtn").onclick=()=>{
    const data=JSON.stringify({app:"kaigo-techo",version:1,savedAt:new Date().toISOString(),data:state},null,2);
    const fname=`かいご手帳_バックアップ_${new Date().toISOString().slice(0,10)}.json`;
    const blob=new Blob([data],{type:"application/json"});
    const file=new File([blob],fname,{type:"application/json"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:"かいご手帳 バックアップ"}).catch(err=>{if(err&&err.name!=="AbortError")downloadBlob(blob,fname)});
    }else{downloadBlob(blob,fname);toast("バックアップを保存しました")}
  };
  $("restoreBtn").onclick=()=>$("restoreFile").click();
  $("restoreFile").onchange=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value="";
    if(!f)return;
    try{
      const j=JSON.parse(await f.text());
      const d=j&&j.app==="kaigo-techo"?j.data:j;
      if(!d||typeof d!=="object"||!("basic" in d))throw 0;
      $("confirmMsg").textContent="今の内容をバックアップの内容に置きかえますか？";
      $("confirmYes").textContent="置きかえる";
      confirmAction=()=>{state=normalize(d)};
      $("confirmModal").classList.add("open");
      restoreMode=true;
    }catch(err){toast("このファイルは読み込めません")}
  };

  // ===== ホーム画面に追加の案内 =====
  const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone;
  if(!standalone){
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    $("installHint").innerHTML=ios
      ?"📱 <b>ホーム画面に追加</b>しておくと、アプリのように開けて、データも消えにくくなります。<br>下の［共有］ボタン（□に↑）→［ホーム画面に追加］"
      :"📱 <b>ホーム画面に追加</b>しておくと、アプリのように開けます。<br>右上の［︙］メニュー →［ホーム画面に追加］";
    $("installHint").style.display="block";
  }
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  if("serviceWorker" in navigator&&location.protocol==="https:"){
    window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
  }

  // バージョン表示
  (function(){
    const el=document.getElementById("appVersion");
    if(el){const [y,mo,d]=APP_UPDATED.split("-");el.textContent="";[`バージョン ${APP_VERSION}`,`（${y}年${+mo}月${+d}日更新）`].forEach(t=>{const sp=document.createElement("span");sp.className="nowrap";sp.textContent=t;el.appendChild(sp)});}
  })();

  // 読み込み
  try{const raw=localStorage.getItem(LS_KEY);if(raw){const d=JSON.parse(raw);if(d&&d.basic)state=normalize(d)}}catch(e){}
  render();setStatus();
})();
