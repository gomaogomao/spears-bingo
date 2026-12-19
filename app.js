"use strict";
const CONFIG=window.BINGO_CONFIG, missions=CONFIG.missions, $=id=>document.getElementById(id), modal=$("modal");
const KEY="spears-bingo:"+CONFIG.eventId+":v1", methods={qr:"会場QR",check:"体験",keyword:"キーワード",quiz:"クイズ",vote:"投票"};
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let storageOK=true,raw={};
try{raw=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch{storageOK=false}
function decodeState(raw){return {cardId:typeof raw.cardId==="string"?raw.cardId:"",progress:[...new Set((Array.isArray(raw.progress)?raw.progress:[]).filter(id=>missions.some(m=>m.id===id)))],votes:raw.votes&&typeof raw.votes==="object"?raw.votes:{},scannedAt:Number(raw.scannedAt)||0,claimedAt:Number(raw.claimedAt)||0}}
let state=decodeState(raw);
function syncState(){try{let saved=localStorage.getItem(KEY);if(saved)state=decodeState(JSON.parse(saved)||{})}catch{}}
function evaluate(progress){let active=new Set(progress),won=LINES.filter(line=>line.every(i=>active.has(missions[i].id)));return{count:missions.filter(m=>active.has(m.id)).length,won,highlight:new Set(won.flat()),all:missions.every(m=>active.has(m.id))}}
function eligible(){return !!state.cardId&&evaluate(state.progress).won.length>=CONFIG.requiredLines}
function id(){let a=new Uint8Array(8);crypto.getRandomValues(a);return Array.from(a,n=>n.toString(16).padStart(2,"0")).join("").toUpperCase()}
function node(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function notify(text){let t=$("toast");t.textContent=text;t.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.hidden=true,3000)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false};$("save").textContent=storageOK?"✓ 端末に保存":"⚠ 保存できません";$("save").style.color=storageOK?"":"#a03900"}
function render(){
  $("startPanel").hidden=!!state.cardId;$("game").hidden=!state.cardId;if(!state.cardId){save();return}
  let r=evaluate(state.progress);$("mode-title").textContent=CONFIG.title;$("mode-desc").textContent=CONFIG.description;$("count").innerHTML=r.count+" <small>/ 9</small>";$("lineCount").innerHTML=r.won.length+" <small>LINE</small>";let pct=Math.round(r.count/9*100);$("bar").style.width=pct+"%";$("bar").parentNode.setAttribute("aria-valuenow",pct);
  const board=$("board");board.replaceChildren();missions.forEach((m,i)=>{let done=state.progress.includes(m.id),c=node("button","cell"+(done?" done":"")+(r.highlight.has(i)?" win":""));c.setAttribute("aria-pressed",done);c.setAttribute("aria-label",m.label+(done?" 達成済み":" 未達成"));c.append(node("span","symbol",done?"✓":m.symbol),node("span","label",m.label),node("span","kind",done?"クリア済み":methods[m.method]));c.onclick=()=>missionDialog(m);board.append(c)});
  const s=$("success");s.classList.toggle("show",eligible());s.innerHTML=eligible()?"<strong>"+(r.all?"ALL COMPLETE!":"BINGO!")+"</strong><span>"+r.won.length+"ライン達成！ FCブースへ行こう！</span>":"";
  renderClaim();save()
}
function renderClaim(){
  let root=$("claimBody");root.replaceChildren();const box=node("div","claim-box"+(state.claimedAt||state.scannedAt?" confirmed":eligible()?" ready":""));
  if(state.claimedAt){box.append(node("h3","","引換完了（テスト）"),node("p","small","このカードは端末上で引換済みです。"),node("p","claim-id",state.cardId.slice(-8)))}
  else if(state.scannedAt&&eligible()){box.append(node("h3","","QR読み取り完了"),node("p","","会員証とこの画面をFCブーススタッフに提示してください。"),node("p","claim-id",state.cardId.slice(-8)),node("p","small",CONFIG.rewardName+"／"+new Date(state.scannedAt).toLocaleString("ja-JP")));
    if(CONFIG.demo){let btn=node("button","primary","スタッフ確認後に引換完了（テスト）");btn.onclick=()=>openDialog("引換確認","特典を受け取りましたか？","","この端末上で引換済みにする試作処理です。実際の景品引換にはなりません。","引換完了にする",()=>{state.claimedAt=Date.now();modal.close();render()});box.append(btn)}}
  else if(eligible()){box.append(node("h3","","特典引換の準備OK"),node("p","","FCブースで掲示されたQRコードをスマートフォンの標準カメラで読み取ってください。"),node("p","small","場所："+CONFIG.boothName+"／同じブラウザで開く"));
    if(CONFIG.demo){let btn=node("button","test-link","テスト用ブースQRを読み取る");btn.onclick=()=>{location.hash="#claim="+encodeURIComponent(CONFIG.boothCode);receiveQR()};box.append(btn)}}
  else box.append(node("h3","","ビンゴ達成で特典引換"),node("p","small",CONFIG.requiredLines+"ライン以上そろえてFCブースへ！"));
  root.append(box)
}
function openDialog(type,title,place,detail,button,callback,hideCancel=false){$("dialogType").textContent=type;$("dialogTitle").textContent=title;$("location").textContent=place?"場所："+place:"";$("location").hidden=!place;$("dialogText").textContent=detail;$("interaction").replaceChildren();$("feedback").hidden=true;$("action").textContent=button;$("action").onclick=callback;$("cancel").hidden=hideCancel;if(!modal.open)modal.showModal()}
function feedback(text){$("feedback").textContent=text;$("feedback").hidden=false}
function normalize(value){return String(value||"").normalize("NFKC").trim().toLowerCase()}
function complete(m,selection){if(!state.cardId||state.progress.includes(m.id))return;const prev=evaluate(state.progress);state.progress.push(m.id);if(m.method==="vote")state.votes[m.id]=selection;const next=evaluate(state.progress);if(modal.open)modal.close();render();if(next.won.length>prev.won.length){celebrate();notify(next.all?"全9マス達成！":"BINGO！ "+next.won.length+"ライン達成")}else notify("ミッションクリア！")}
function receiveQR(){
  let params=new URLSearchParams(location.hash.slice(1)),code=params.get("claim"),stamp=params.get("stamp");if(code===null&&stamp===null)return;
  syncState();
  history.replaceState(null,"",location.pathname+location.search);
  if(stamp!==null){
    let mission=missions.find(m=>m.method==="qr"&&m.stamp===stamp);
    if(!mission){notify("対象外のミッションQRです");return}
    if(!state.cardId){notify("先にビンゴカードを取得してください");return}
    if(state.progress.includes(mission.id)){if(modal.open)modal.close();render();notify("すでにクリアしています");return}
    complete(mission);return
  }
  if(code!==CONFIG.boothCode){notify("対象外のQRです");return}
  if(!eligible()){notify("ビンゴ達成後にQRを読み取ってください");return}
  if(state.claimedAt){notify("すでに引換済みです");return}
  if(!state.scannedAt)state.scannedAt=Date.now();
  render();$("claimPanel").scrollIntoView({behavior:"smooth",block:"center"});notify("FCブースQR読み取り完了")
}
function missionDialog(m){
  if(state.progress.includes(m.id)){openDialog("達成済み",m.label,m.place,m.detail+(m.method==="vote"?"\n投票："+(state.votes[m.id]||"済み"):""),"閉じる",()=>modal.close(),true);return}
  if(m.method==="qr"){openDialog("会場QR",m.label,m.place,m.detail+" 会場に掲示された専用QRをスマートフォンの標準カメラで読み取り、同じブラウザで開いてください。","閉じる",()=>modal.close(),true);
    if(CONFIG.demo){let btn=node("button","test-link","テスト用ミッションQRを読み取る");btn.onclick=()=>{location.hash="#stamp="+encodeURIComponent(m.stamp);receiveQR()};$("interaction").append(btn,node("p","small","テスト時のみ表示。現地のQRと同じ判定処理を行います。"))}return}
  if(m.method==="check"){openDialog("会場体験",m.label,m.place,m.detail,"ミッションクリア！",()=>complete(m));return}
  if(m.method==="keyword"){let input=node("input");input.type="text";input.placeholder="キーワードを入力";input.autocomplete="off";input.setAttribute("aria-label","キーワード");let confirm=()=>{if(normalize(input.value)===normalize(m.answer))complete(m);else feedback("合言葉が違います。もう一度確認してください。")};openDialog("キーワード",m.label,m.place,m.detail,"回答する",confirm);$("interaction").append(input);if(CONFIG.demo)$("interaction").append(node("div","hint","テスト用の答え："+m.demoHint));input.addEventListener("keydown",e=>{if(e.key==="Enter")confirm()});return}
  if(m.method==="quiz"||m.method==="vote"){let selection="";openDialog(methods[m.method],m.label,m.place,m.detail,m.method==="vote"?"投票する":"回答する",()=>{if(!selection)return feedback("選択肢を選んでください。");if(m.method==="quiz"&&selection!==m.answer)return feedback("不正解です。もう一度選んでください。");complete(m,selection)});m.options.forEach(opt=>{let label=node("label","option"),radio=node("input");radio.type="radio";radio.name="answer";radio.value=opt;radio.onchange=()=>{selection=opt;$("feedback").hidden=true};label.append(radio,node("span","",opt));$("interaction").append(label)})}
}
function celebrate(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;let el=$("confetti");el.replaceChildren();for(let i=0;i<32;i++){let p=node("i");p.style.left=Math.random()*100+"%";p.style.background=["#f36b21","#171717","#ffbe77","#fff"][i%4];p.style.setProperty("--drift",(Math.random()*120-60)+"px");p.style.animationDelay=Math.random()*.3+"s";el.append(p)}setTimeout(()=>el.replaceChildren(),1900)}
// A downloadable souvenir; gameplay/claim state remains in the browser.
function downloadCard(){if(!state.cardId)return;const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1390;let ctx=canvas.getContext("2d");ctx.fillStyle="#f6f6f3";ctx.fillRect(0,0,1080,1390);ctx.fillStyle="#171717";ctx.fillRect(0,0,1080,260);ctx.fillStyle="#f36b21";ctx.font="bold 36px sans-serif";ctx.fillText("KUBOTA SPEARS FAN CLUB",55,62);ctx.fillStyle="#ffffff";ctx.font="bold 105px sans-serif";ctx.fillText("SPEARS BINGO",55,167);ctx.font="bold 33px sans-serif";ctx.fillText(CONFIG.title,55,222);const r=evaluate(state.progress);for(let i=0;i<9;i++){const m=missions[i],x=48+(i%3)*332,y=290+Math.floor(i/3)*332,done=state.progress.includes(m.id);ctx.fillStyle=r.highlight.has(i)?"#171717":done?"#f36b21":"#ffffff";ctx.fillRect(x,y,318,318);ctx.strokeStyle="#d0d0cc";ctx.lineWidth=2;ctx.strokeRect(x,y,318,318);ctx.fillStyle=r.highlight.has(i)?"#ffffff":"#171717";ctx.textAlign="center";ctx.font="bold 62px sans-serif";ctx.fillText(done?"✓":m.symbol,x+159,y+100);ctx.font="bold 38px sans-serif";const chars=Array.from(m.label),width=7;for(let j=0;j<chars.length;j+=width)ctx.fillText(chars.slice(j,j+width).join(""),x+159,y+180+(j/width)*48);ctx.font="28px sans-serif";ctx.fillText(done?"クリア済み":methods[m.method],x+159,y+280)}
ctx.fillStyle="#171717";ctx.font="bold 32px sans-serif";ctx.textAlign="left";ctx.fillText(r.count+" / 9   •   "+r.won.length+" LINE",55,1325);ctx.font="24px sans-serif";ctx.fillText("記念用画像・景品引換には使用できません",55,1365);let a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="SPEARS_BINGO.png";a.click()}
$("start").onclick=()=>{if(!state.cardId)state.cardId=id();render();notify("カードを取得しました")};
$("download").onclick=downloadCard;
$("close").onclick=$("cancel").onclick=()=>modal.close();modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
$("reset").onclick=()=>openDialog("進捗リセット","リセットしますか？","","この端末のカードを初期化します。テスト専用機能です。","リセット",()=>{state={cardId:"",progress:[],votes:{},scannedAt:0,claimedAt:0};modal.close();render();notify("リセットしました")});
$("reset").hidden=!CONFIG.demo;render();receiveQR();window.addEventListener("hashchange",receiveQR);
window.addEventListener("focus",()=>{syncState();render()});
window.addEventListener("storage",e=>{if(e.key===KEY){syncState();render()}});
window.addEventListener("pageshow",e=>{if(e.persisted){syncState();render();receiveQR()}});
