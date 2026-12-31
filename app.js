{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rb=s=>s.replace(/([一-龠々]+)《(.+?)》/g,'<ruby>$1<rt>$2</rt></ruby>');
// 解説文の難しい漢字にふりがな
const YO={箕子:'きし',豹:'ひょう',牙:'きば',鶴:'つる',謙遜:'けんそん',謙虚:'けんきょ',威厳:'いげん',傾:'かたむ',狩:'か',襲撃:'しゅうげき',冬至:'とうじ',縁:'えん',災:'わざわ',退:'しりぞ',恥:'はじ',矢:'や',寝台:'しんだい',城壁:'じょうへき',黄金:'おうごん',節度:'せつど',節制:'せっせい',芽:'め',豚:'ぶた',巣:'す',丘:'おか',敷:'し',枯:'か',皆:'みな',危:'あや',凶:'きょう',吉:'きち',大吉:'だいきち',獲物:'えもの',網:'あみ',穴:'あな',脇役:'わきやく',慕:'した',誇:'ほこ',嘆:'なげ',忠告:'ちゅうこく',飾:'かざ',余:'あま',蓄:'たくわ',貧:'まず'};
const RE=new RegExp(Object.keys(YO).sort((a,b)=>b.length-a.length).join('|')+'','g');
const fg=s=>s.replace(RE,(m,i)=>{const n=s[i+m.length]||'';let y=YO[m];if(m==='恥'&&n==='ず')y='は';if(m==='危'&&n==='な')y='あぶ';if(m==='危'&&n==='険')return m;return `<ruby>${m}<rt>${y}</rt></ruby>`});
GUA.forEach(g=>{g.s=g.m+g.y+g.k+g.g+g.c+g.n;g.g=fg(g.g);g.c=fg(g.c);g.j=fg(g.j);g.l=g.l.map(fg)});
YOMI.forEach(y=>y[3]=y[3].map(x=>[x.slice(0,4),fg(x.slice(4))]));
// 八卦：線は下から
const TRI=[['111','乾','けん','天','てん','父'],['110','兌','だ','沢','さわ','三女'],['101','離','り','火','ひ','次女'],['100','震','しん','雷','かみなり','長男'],['011','巽','そん','風','かぜ','長女'],['010','坎','かん','水','みず','次男'],['001','艮','ごん','山','やま','三男'],['000','坤','こん','地','ち','母']];
const tri=b=>TRI.find(t=>t[0]===b),byB=Object.fromEntries(GUA.map(g=>[g.b,g]));
const ORDER=[1,2,11,12,24,19,4,53,32,42,63,64];GUA.forEach(g=>ORDER.includes(g.n)||ORDER.push(g.n));
const KEYS=[...TRI.map(t=>'t'+t[0]),...ORDER.map(n=>'g'+n)];
const pad=n=>String(n).padStart(2,'0'),day=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d)};
// 保存（端末）
let P={box:{},done:{},days:{},seen:{}},L={},D={q:'',v:[],r:[],memo:'',b:'111000'};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('eki.'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('eki.'+k,JSON.stringify(v))}catch{}};
P={...P,...get('p',{})};L=get('l',{});D={...D,...get('d',{})};
// 保存（Claude 上では端末間で同期。GitHub Pages では端末のみ）
let db=null,busy=false,again=false,ready=false;
const cloud=fn=>db&&fn().catch(()=>{});
function merge(r){for(const k in r.box||{})if(!P.box[k]||r.box[k].t>P.box[k].t)P.box[k]=r.box[k];Object.assign(P.done,r.done);Object.assign(P.days,r.days);P.seen={...P.seen,...r.seen}}
async function pushP(){if(!db||!ready)return;if(busy){again=true;return}busy=true;try{await db.doc('progress/main').set(JSON.parse(JSON.stringify(P)))}catch{}busy=false;if(again){again=false;pushP()}}
function saveP(){put('p',P);pushP();head()}
function saveL(id,v){L[id]={...v,s:0};put('l',L);cloud(()=>{const {s,...o}=L[id];return db.doc('logs/'+id).set(o).then(()=>{if(L[id]){L[id].s=1;put('l',L)}})})}
function delL(id){delete L[id];put('l',L);cloud(()=>db.doc('logs/'+id).delete())}
async function link(){try{db=await window.claude?.use?.('db')}catch{}if(!db)return;
 try{const s=await db.doc('progress/main').get();if(s.exists)merge(s.data());ready=!s.metadata?.fromCache;put('p',P);head();pushP();if(view==='home')draw()}catch{}
 try{db.collection('logs').onSnapshot(s=>{if(s.metadata?.fromCache)return;const r={};s.docs.forEach(d=>r[d.id]={...d.data(),s:1});
  for(const id in L)if(!L[id].s){r[id]=L[id];const {s:_,...o}=L[id];db.doc('logs/'+id).set(o).then(()=>{if(L[id]){L[id].s=1;put('l',L)}}).catch(()=>{})}
  L=r;put('l',L);if(view==='log'&&!/TEXTAREA|INPUT/.test(document.activeElement.tagName))draw()},()=>{})}catch{}}
// 部品
const hx=(b,c=[],t='')=>`<div class="hx ${t}" role="img" aria-label="下から ${[...b].map(x=>x=='1'?'陽':'陰').join('')}">${[...b].map((x,i)=>`<i class="${x=='1'?'':'n'}${c.includes(i)?' c':''}"></i>`).join('')}</div>`;
const nm=g=>`<ruby>${g.m}<rt>${g.y}</rt></ruby>`;
// 動画と、よもぎ倶楽部の読み
const mmss=s=>Math.floor(s/60)+':'+pad(s%60),yt=(id,s)=>'https://www.youtube.com/watch?v='+id+(s?'&t='+s+'s':'');
const vl=(id,t,s,c='vb')=>`<a class="${c}" href="${yt(id,s)}" target="_blank" rel="noopener" data-v="${id}">${t}</a>`;
const MK={o:['○','進めやすい'],t:['△','条件つき'],x:['×','控える']},POS=['初','二','三','四','五','上'];
const yr=(g,i)=>{const y=YOMI[g.n-1],[m,h]=y[3][i],s=y[2][i];return `<div class="yr"><b style="color:var(--${g.b[i]=='1'?'yang':'yin'})">${POS[i]}</b><div><span>${h}</span>${m[0]==='-'?'<div class="s">動画に目的別の一覧はありません</div>':`<div class="mm">${['願い','仕事','交渉','移動'].map((l,k)=>`<span class="${m[k]}" aria-label="${l} ${MK[m[k]]?.[1]||'なし'}">${l}<b>${MK[m[k]]?.[0]||'－'}</b></span>`).join('')}</div>`}</div>${vl(y[0],mmss(s),s,'tm')}</div>`};
const LEG='○進めやすい　△条件つき・待つ　×控える';
const inv=b=>[...b].map(x=>x==='1'?'0':'1').join(''),rev=b=>[...b].reverse().join(''),mid=b=>b.slice(1,4)+b.slice(2,5);
const ura=g=>`<h3>別の角度から見る</h3><div class="g3">${[['裏の卦','反対の見方',inv(g.b)],['逆さの卦','相手の席から',rev(g.b)],['中の卦','かくれた事情',mid(g.b)]].map(([t,s,b])=>{const h=byB[b];return `<button data-gua="${h.n}"><b>${t}</b><span class="s">${s}</span><div style="width:56px;margin:8px auto">${hx(b)}</div>${nm(h)}</button>`}).join('')}</div>`;
const streak=()=>{let n=0,i=P.days[day()]?0:-1;while(P.days[plus(i)]){n++;i--}return n};
const known=()=>KEYS.filter(k=>(P.box[k]?.b||0)>=3).length,weak=()=>KEYS.filter(k=>P.box[k]&&P.box[k].b===0);
function head(){$('#streak').innerHTML='連続 <b>'+streak()+'日</b>'}
let tm;function toast(h,fn){const t=$('#toast');t.innerHTML='<span>'+h+'</span>'+(fn?'<button id="undo">元に戻す</button>':'');t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,6000);if(fn)$('#undo').onclick=()=>{fn();t.hidden=true}}
const NAV=[['home','ホーム','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['learn','講義','<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>'],['cast','占う','<circle cx="9" cy="9" r="5.5"/><path d="M14 9.6a5.5 5.5 0 11-4.500 6"/>'],['book','辞典','<path d="M4 6h16M4 12h6M14 12h6M4 18h16"/>'],['log','記録','<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>']];
let view='home',arg=null;
function go(v,a=null){view=v;arg=a;if(NAV.some(n=>n[0]===v)&&location.hash!=='#'+v)history.replaceState(null,'','#'+v);draw();scrollTo(0,0);$('#m').focus({preventScroll:true})}
const V={};
function draw(){const top={quiz:'home',lesson:'learn',vid:'learn',ban:'learn',gua:'book',res:'cast'}[view]||view;$('#nav').innerHTML=NAV.map(n=>`<button data-go="${n[0]}" ${n[0]===top?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}</button>`).join('');V[view]()}
const html=h=>{$('#m').innerHTML=h};
// ホーム
V.home=()=>{const g=byB[D.b],nx=LESSONS.findIndex((l,i)=>!P.done[i]),k=known(),w=weak().length;
html(`<button class="big" data-quiz="mix">今日の10問<small>八卦と六十四卦から　約2分</small></button>
<div class="g2"><button data-les="${nx<0?0:nx}">${nx<0?'講義を復習':'1分講義 '+(nx+1)}</button><button data-quiz="tri">八卦だけ</button><button data-quiz="weak" ${w?'':'disabled style="opacity:.55"'}>苦手 ${w}問</button><button data-go="cast">1卦を占う</button></div>
<div class="card" style="margin-top:14px"><div class="mk"><div class="hx">${[...D.b].map((x,i)=>`<button data-flip="${i}" aria-label="下から${i+1}本目 ${x=='1'?'陽':'陰'}"><i class="${x=='1'?'':'n'}"></i></button>`).join('')}</div><div aria-live="polite"><div class="nm">${nm(g)}</div><div class="k">${g.k}</div><div class="s">上は${tri(D.b.slice(3))[3]}、下は${tri(D.b.slice(0,3))[3]}<br>二進法 ${D.b} ＝ ${parseInt(D.b,2)}</div></div></div>
<div class="row" style="margin-top:10px"><span class="s" style="flex:1 1 150px">線をタップすると、卦が変わります。</span><button data-gua="${g.n}" style="flex:none">意味を見る</button></div></div>
<div class="card"><div class="row" style="justify-content:space-between"><b>覚えた ${k} / ${KEYS.length}</b><span class="s">講義 ${Object.keys(P.done).length} / ${LESSONS.length}</span></div><div class="bar"><i style="width:${k/KEYS.length*100}%"></i></div></div>
<details class="card" style="padding-block:2px"><summary>設定・記録の控え</summary><div class="seg"><button data-c="" aria-pressed="${!get('c','')}">自動</button><button data-c="w" aria-pressed="${get('c','')==='w'}">白</button><button data-c="b" aria-pressed="${get('c','')==='b'}">黒</button></div>
<p class="s">機種を変える時などに、記録を文字にして写せます。</p><button data-act="copy" style="width:100%">記録をコピー</button><label class="s" for="imp" style="display:block;margin-top:12px">控えを貼りつけて戻す</label><textarea id="imp"></textarea><button data-act="imp" style="width:100%;margin-bottom:12px">記録に足す</button>
<p class="s">原文：Wengua データ（CC BY-SA 4.0）。The Ask Yi I Ching の原文と照合。やさしい訳は学習用の意訳です。「よもぎ倶楽部の読み」は、YouTube「よもぎ倶楽部」の動画を見て短くまとめ直した非公式の要約です。講義25〜34は、Floating Stories、結美大学、神社チャンネルの動画をもとに、史実を確かめて書き直しました。病気と出産の占いは載せていません。</p></details>`)};
// クイズ
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let Q=null;
function start(kind){const t=day(),due=KEYS.filter(k=>P.box[k]&&P.box[k].due<=t),nw=KEYS.filter(k=>!P.box[k]);let ks;
 if(kind==='tri')ks=sh(TRI.map(x=>'t'+x[0]));else if(kind==='weak')ks=sh(weak()).slice(0,10);
 else{ks=[...sh(due).slice(0,7)];ks.push(...nw.slice(0,Math.min(10-ks.length,ks.length?5:10)));if(ks.length<10)ks.push(...sh(KEYS.filter(k=>P.box[k]&&!ks.includes(k))).slice(0,10-ks.length));ks=sh(ks)}
 Q={kind,ks,i:0,ok:0,miss:[]};mk();go('quiz')}
function mk(){const k=Q.ks[Q.i];Q.pick=null;const m=Math.random()<.5;
 if(k[0]==='t'){const t=tri(k.slice(1)),f=x=>m?rb(`${x[3]}《${x[4]}》`):`<ruby>${x[1]}<rt>${x[2]}</rt></ruby>`;Q.b=t[0];Q.h=m?'この形は、自然では何？':'この形の名前は？';Q.o=sh([t,...sh(TRI.filter(x=>x!==t)).slice(0,3)]).map(x=>({h:f(x),r:x===t}));Q.e=`${rb(`${t[1]}《${t[2]}》`)}は「${rb(`${t[3]}《${t[4]}》`)}」。家族では${t[5]}です。`;Q.g=0}
 else{const g=GUA[k.slice(1)-1],near=GUA.filter(x=>x!==g&&(x.b.slice(0,3)===g.b.slice(0,3)||x.b.slice(3)===g.b.slice(3)));Q.b=g.b;Q.h=m?'この卦の名前は？':nm(g)+' の意味は？';Q.o=sh([g,...sh(near).slice(0,3)]).map(x=>({h:m?nm(x):x.k,r:x===g}));Q.e=`${nm(g)}：${g.k}。${g.g}。`;Q.g=g.n}}
V.quiz=()=>{if(!Q)return go('home');if(Q.i>=Q.ks.length){html(`<div class="card" style="text-align:center;margin-top:16px"><h2>${Q.ks.length}問中 ${Q.ok}問 正解</h2><p>${Q.miss.length?'まちがえた卦は、明日また出ます。':'全問正解です。間をあけて、また出します。'}</p></div>${[...new Set(Q.miss)].map(k=>k[0]==='g'?item(GUA[k.slice(1)-1]):'').join('')}<button class="big" data-quiz="mix">もう10問</button><div class="g2" style="grid-template-columns:1fr"><button data-go="home">ホームへ</button></div>`);return}
 const p=Q.pick;html(`<div class="row" style="flex-wrap:nowrap;margin-bottom:12px"><div class="bar" style="flex:1"><i style="width:${Q.i/Q.ks.length*100}%"></i></div><span class="s">${Q.i+1} / ${Q.ks.length}</span><button data-go="home" style="flex:none">やめる</button></div><div style="width:150px;margin:0 auto 6px">${hx(Q.b)}</div><h2 style="text-align:center">${Q.h}</h2><div class="ch">${Q.o.map((o,i)=>`<button data-ans="${i}" ${p!=null?'disabled':''} class="${p!=null?(o.r?'ok':i===p?'ng':''):''}">${o.h}</button>`).join('')}</div>${p!=null?`<div class="card" style="margin-top:12px" role="status"><b>${Q.o[p].r?'正解':'おしい'}</b><p>${Q.e}</p><button class="big" id="nx">次へ</button></div>`:''}`);if(p!=null){$('#nx').scrollIntoView({block:'nearest'});$('#nx').focus({preventScroll:true})}};
function ans(i){if(Q.pick!=null)return;Q.pick=i;const k=Q.ks[Q.i],r=Q.o[i].r,o=P.box[k],b=r?(o&&o.due>day()?o.b:Math.min((o?.b||0)+1,5)):0;if(r)Q.ok++;else Q.miss.push(k);P.box[k]={b,due:r&&o&&o.due>day()?o.due:plus([1,1,3,7,14,30][b]),t:Date.now()};P.days[day()]=1;saveP();draw()}
// 講義
V.learn=()=>html(`<h2>1分講義</h2><button class="li" data-go="vid"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" style="flex:none;fill:none;stroke:var(--yang);stroke-width:1.8;stroke-linejoin:round"><path d="M4 5h16v14H4zM10 9l5 3-5 3z"/></svg><span><b>動画の図書室</b>よもぎ倶楽部の207本と、ほかの3本</span><em>${Object.keys(P.seen).length?'開いた '+Object.keys(P.seen).length:''}</em></button><button class="li" data-go="ban"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" style="flex:none;fill:none;stroke:var(--yang);stroke-width:1.8;stroke-linejoin:round"><path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/></svg><span><b>方位盤</b>八卦と方位・季節・時刻</span></button>${LESSONS.map((l,i)=>`<button class="li" data-les="${i}"><b style="flex:none;width:1.6em;font-size:20px;color:var(--yang)">${i+1}</b><span>${rb(l.t)}</span>${P.done[i]?'<em>済み</em>':''}</button>${i===11?'<h3>もっと深く（よもぎ倶楽部の動画から）</h3>':i===23?'<h3>図と歴史（ほかの先生の動画から）</h3>':''}`).join('')}`);
let lp=null,lo=[];
V.lesson=()=>{const l=LESSONS[arg];html(`<button data-go="learn">一覧へ</button><h2>${arg+1}　${rb(l.t)}</h2>${l.p.map(p=>`<p style="font-size:18px;line-height:2">${rb(p)}</p>`).join('')}${arg===4?`<div class="g2" style="margin-bottom:14px">${TRI.map(t=>`<div class="card row" style="margin:0;padding:12px;flex-wrap:nowrap">${hx(t[0],[],'t')}<span>${rb(`${t[3]}《${t[4]}》`)}　${rb(`${t[1]}《${t[2]}》`)}</span></div>`).join('')}</div>`:''}${l.f?`<div class="card">${grid(['k','r','s'][l.f-1])}<button data-go="ban" style="width:100%;margin-top:12px">方位盤を開く</button></div>`:''}<div class="card"><h3 style="margin-top:0">${rb(l.q)}</h3><div class="ch">${lo.map((x,i)=>`<button data-la="${i}" class="${lp!=null?(x===0?'ok':i===lp?'ng':''):''}" ${lp!=null?'disabled':''}>${rb(l.a[x])}</button>`).join('')}</div>${lp!=null?`<p style="margin-top:12px" role="status">${rb(l.e)}</p>${l.v?`<p>${vl(l.v,'もとの動画を見る')}</p>`:''}<button class="big" ${arg+1<LESSONS.length?`data-les="${arg+1}"`:'data-go="home"'}>${arg+1<LESSONS.length?'次の講義':'ホームへ'}</button>`:''}</div>`)};
// 方位盤：後天図と先天図（南が上）
const KO=['011','101','000','100','','110','001','010','111'],SE=['110','111','011','101','','010','100','000','001'],RAKU=[4,9,2,3,5,7,8,1,6];
const KI={'011':['東南','春から夏','7時〜11時','辰《たつ》・巳《み》'],'101':['南','夏','11時〜13時','午《うま》'],'000':['西南','夏から秋','13時〜17時','未《ひつじ》・申《さる》'],'110':['西','秋','17時〜19時','酉《とり》'],'111':['西北','秋から冬','19時〜23時','戌《いぬ》・亥《い》'],'010':['北','冬','23時〜1時','子《ね》'],'001':['東北','冬から春','1時〜5時','丑《うし》・寅《とら》'],'100':['東','春','5時〜7時','卯《う》']};
let bm='k',bs='100';
const grid=(m,sel)=>{const G=m==='s'?SE:KO;return `<div class="bg"><span class="bn">南</span><div class="b9">${G.map((b,i)=>{const t=tri(b),n=m==='r'?RAKU[i]:0;return m==='r'?`<div class="bc"><strong>${n}</strong>${t?`<span class="s">${t[3]}</span>`:''}</div>`:!t?'<div class="bc"></div>':`<${sel!=null?'button data-bs="'+b+'" aria-pressed="'+(b===sel)+'"':'div'} class="bc">${hx(b,[],'t')}<b>${t[3]}</b></${sel!=null?'button':'div'}>`}).join('')}</div><span class="bn">北</span></div>`};
V.ban=()=>{const t=tri(bs),k=KI[bs],o=tri(inv(bs)),yo=(a,b)=>`<div class="yo" style="grid-template-columns:4.2em 1fr"><b>${a}</b><span>${rb(b)}</span></div>`;
html(`<button data-go="learn">講義へ</button><h2>方位盤</h2><div class="seg"><button data-bm="k" aria-pressed="${bm==='k'}">後天図（めぐり）</button><button data-bm="s" aria-pressed="${bm==='s'}">先天図（つり合い）</button></div><div class="card">${grid(bm,bs)}<p class="s" style="text-align:center;margin:10px 0 0">左が東、右が西。昔の図は南が上です。卦を押すと説明が変わります。</p></div>
<div class="card" aria-live="polite"><div class="nm">${rb(`${t[1]}《${t[2]}》`)}　${rb(`${t[3]}《${t[4]}》`)}</div>${bm==='k'?yo('方位',k[0])+yo('季節',k[1])+yo('時刻',k[2])+yo('十二支',k[3])+yo('数',String(RAKU[KO.indexOf(bs)])):yo('番号',String(TRI.indexOf(t)+1))+yo('向かい',`${o[3]}《${o[4]}》　陰陽がすべて逆です`)}${yo('家族',t[5])}</div><button class="big" data-les="${bm==='k'?25:28}">この図の講義</button>`)};
// 動画の図書室
let vo=-1;
const vrow=(id,t,m)=>`<a class="li vv" href="${yt(id)}" target="_blank" rel="noopener" data-v="${id}"><span>${t}</span><small>${m}分</small><em>${P.seen[id]?'開いた':''}</em></a>`;
V.vid=()=>html(`<button data-go="learn">講義へ</button><h2>動画の図書室</h2><p class="s">YouTube「よもぎ倶楽部」の『易経384の物語』全207本と、ほかの先生の3本の案内です。動画は YouTube で開きます。</p>
<details class="card vc"><summary>六十四卦<span class="s">　解説篇64本と占い篇64本</span></summary>${GUA.map((g,i)=>{const y=YOMI[i];return `<div class="vg"><span>${g.n}　${nm(g)}</span>${vl(y[1],'解説'+(P.seen[y[1]]?'<i>済</i>':''))}${vl(y[0],'占い'+(P.seen[y[0]]?'<i>済</i>':''))}</div>`}).join('')}</details>
${VIDS.map(([c,v],k)=>`<details class="card vc"><summary>${rb(c)}<span class="s">　${v.length}本</span></summary>${c.startsWith('東洋医学')?'<p class="s">昔の医学の考え方です。体の不調は、医師に相談してください。</p>':''}${v.map(x=>vrow(...x)).join('')}</details>`).join('')}`);
// 占う
const rnd=()=>{const a=new Uint8Array(3);crypto.getRandomValues(a);return [...a].map(x=>x&1?3:2)};
let coins=null,mode=get('mode','app');
V.cast=()=>{const n=D.v.length,z=D.r||[],rk=mode==='ryaku'&&(z.length||!n);html(`<h2>1卦を占う</h2><label for="q" class="s">問い。「どうすべきか」の形がおすすめです。</label><input id="q" value="${esc(D.q)}" placeholder="例：この商談に、どんな姿勢で臨むか" maxlength="120">
<div class="seg" style="margin-top:12px"><button data-mode="app" aria-pressed="${mode==='app'}">硬貨を投げる</button><button data-mode="own" aria-pressed="${mode==='own'}">自分の硬貨</button><button data-mode="ryaku" aria-pressed="${mode==='ryaku'}">3回で立てる</button></div>
<div class="card"><div style="width:170px;margin:auto;min-height:119px;display:flex;align-items:flex-end">${n?hx(D.v.map(x=>x%2?'1':'0').join(''),D.v.map((x,i)=>x===6||x===9?i:-1)):'<p class="s" style="margin:auto;text-align:center">下から1本ずつ<br>線が積み上がります</p>'}</div>
${rk?ryH(z):mode==='ryaku'?(n<6?'<p class="s" style="margin-top:12px">硬貨の線が残っています。「最初から」を押すと、3回の方法を始められます。</p>':''):mode==='app'?`<div class="coin" aria-live="polite">${(coins||[0,0,0]).map(c=>`<span class="${c===3?'h':''}">${c?(c===3?'表':'裏'):'–'}</span>`).join('')}</div><p class="s" style="text-align:center">${coins&&n?coins.join('＋')+'＝'+D.v[n-1]+'　'+NAMES[D.v[n-1]]:'表は3、裏は2として足します'}</p>${n<6?`<button class="big" data-act="toss">投げる（${n+1}本目 / 6）</button>`:''}`:n<6?`<p class="s" style="margin-top:12px">${n+1}本目の合計（表3・裏2）</p><div class="row">${[6,7,8,9].map(x=>`<button data-n="${x}">${x}<br><small>${NAMES[x].slice(0,2)}</small></button>`).join('')}</div>`:''}
${n===6?'<button class="big" data-act="res">結果を見る</button>':''}${n||z.length?`<div class="g2" ${z.length?'style="grid-template-columns:1fr"':''}>${z.length?'':'<button data-act="back">1本戻す</button>'}<button data-act="clear">最初から</button></div>`:''}</div>
<p class="s">同じ問いを、良い卦が出るまで占い直さないこと。お金や健康の判断には使いません。</p>`)};
// 略筮法：49本を2つに分け、片方に1本足して8で割った余り（下・上の八卦）、3回目は6で割った余り（変わる線）
const RY=['下の八卦','上の八卦','変わる線'];
const ryH=z=>`<div style="margin:12px 0">${RY.map((t,i)=>`<div class="yo"><b>${i+1}回目</b><span>${z[i]?`${z[i]}本＋1本＝${z[i]+1}、${i<2?8:6}で割った余り ${(z[i]+1)%(i<2?8:6)||'0（'+(i<2?8:6)+'と数える）'}<br><b>${i<2?rb(TRI[rem(z[i],8)-1][3]+'《'+TRI[rem(z[i],8)-1][4]+'》'):'下から'+rem(z[i],6)+'本目'}</b>`:`<span class="s">${t}</span>`}</span></div>`).join('')}</div>${z.length<3?`<button class="big" data-act="ry">竹を分ける（${RY[z.length]}）</button>`:''}`;
const rem=(x,m)=>(x+1)%m||m;
const NAMES={6:'老陰（変わる）',7:'少陽（そのまま）',8:'少陰（そのまま）',9:'老陽（変わる）'};
// 朱熹『易学啓蒙』の読み方
function read(v){const b=v.map(x=>x%2?'1':'0').join(''),c=v.flatMap((x,i)=>x===6||x===9?[i]:[]),b2=[...b].map((x,i)=>c.includes(i)?(x==='1'?'0':'1'):x).join(''),A=byB[b],B=byB[b2],n=c.length,still=[0,1,2,3,4,5].filter(i=>!c.includes(i));
 const J=g=>`${nm(g)} 全体：${g.j}`,Y=(g,i)=>`${nm(g)} ${i+1}本目：${g.l[i]}`;
 const r=n===0?['変わる線なし。元の卦の全体を読みます。',[J(A)]]:n===1?['変わる線が1本。その線を中心に読みます。',[Y(A,c[0])]]:n===2?['変わる線が2本。両方読み、上の線を重く見ます。',[Y(A,c[1]),Y(A,c[0])]]:n===3?['変わる線が3本。元の卦と、変化後の卦の全体を読みます。',[J(A),J(B)]]:n===4?['変わる線が4本。変化後の卦の、動かない2本を読み、下を重く見ます。',[Y(B,still[0]),Y(B,still[1])]]:n===5?['変わる線が5本。変化後の卦の、動かない1本を読みます。',[Y(B,still[0])]]:A.n===1?['すべて陽が変わる、特別な形です。',['竜の群れに、かしらがいない。皆が力を出し、いばらない。吉']]:A.n===2?['すべて陰が変わる、特別な形です。',['長く正しさを守るのがよい']]:['すべて変わる。変化後の卦の全体を読みます。',[J(B)]];
 return{A,B,c,r}}
const resH=v=>{const{A,B,c,r}=read(v),cd=(g,t,cc)=>`<button data-gua="${g.n}" style="flex:1;padding:14px"><span class="s">${t}</span><div style="width:88px;margin:8px auto">${hx(g.b,cc)}</div>${nm(g)}<br><span class="k">${g.k}</span></button>`;
 return `<div class="row" style="flex-wrap:nowrap;align-items:stretch;margin-bottom:12px">${cd(A,'今',c)}${c.length?cd(B,'これから',[]):''}</div><div class="card"><p class="s">${r[0]}</p>${r[1].map((x,i)=>`<p style="font-size:${i?16:19}px;font-weight:${i?500:700}">${x}</p>`).join('')}<div class="yo"><b>良い</b><span>${A.g}</span></div><div class="yo"><b>注意</b><span>${A.c}</span></div></div>${c.length?`<div class="card"><b>よもぎ倶楽部の読み</b><span class="s">　変わる線</span>${[...c].reverse().map(i=>yr(A,i)).join('')}<p class="s" style="margin:8px 0 0">${LEG}</p></div>`:''}`};
V.res=()=>{if(D.v.length<6)return go('cast');html(`<h2>${esc(D.q)||'結果'}</h2>${resH(D.v)}<label for="memo"><b>先に、自分の読みを書く</b></label><p class="s">後付けを防ぐためです。一言でかまいません。</p><textarea id="memo">${esc(D.memo)}</textarea><button class="big" data-act="save" style="margin-top:10px">記録する</button><div class="g2" style="grid-template-columns:1fr"><button data-act="clear">記録せずに終わる</button></div>`)};
// 辞典
let fq='',fu='',fl='';
const item=g=>`<button class="li" data-gua="${g.n}">${hx(g.b,[],'t')}<span><b>${nm(g)}</b>${g.k}</span></button>`;
const list=()=>{const q=fq.trim(),r=GUA.filter(g=>(!q||g.s.includes(q))&&(!fu||g.b.slice(3)===fu)&&(!fl||g.b.slice(0,3)===fl));$('#ls').innerHTML=r.map(item).join('')||'<p>見つかりません。別の言葉でさがしてください。</p>'};
V.book=()=>{const s=(id,v,t)=>`<label class="s" style="flex:1">${t}<select id="${id}" style="width:100%;min-height:46px;border:1px solid var(--line);border-radius:12px;background:var(--card);padding:0 10px;font-size:16px;color:var(--ink)"><option value="">すべて</option>${TRI.map(t=>`<option value="${t[0]}" ${t[0]===v?'selected':''}>${t[3]}（${t[2]}）</option>`).join('')}</select></label>`;html(`<h2>六十四卦の辞典</h2><input id="f" type="search" aria-label="さがす" placeholder="名前・よみ・意味でさがす" value="${esc(fq)}"><div class="row" style="margin:8px 0 14px;flex-wrap:nowrap">${s('fu',fu,'上')}${s('fl',fl,'下')}</div><div id="ls"></div>`);list()};
let from='book';
V.gua=()=>{const g=GUA[arg-1];html(`<button data-act="ret">戻る</button><div class="mk" style="margin:14px 0">${hx(g.b)}<div><div class="nm">${nm(g)}</div><div class="k">${g.k}</div><div class="s">第${g.n}卦　上は${tri(g.b.slice(3))[3]}、下は${tri(g.b.slice(0,3))[3]}</div></div></div><div class="card"><p style="font-size:18px">${g.j}。</p><div class="yo"><b>良い</b><span>${g.g}</span></div><div class="yo"><b>注意</b><span>${g.c}</span></div></div><h3>6本の線（上から）</h3><div class="card">${[5,4,3,2,1,0].map(i=>`<div class="yo"><b style="color:var(--${g.b[i]=='1'?'yang':'yin'})">${['初','二','三','四','五','上'][i]}</b><span>${g.l[i]}</span></div>`).join('')}<details><summary>原文を見る</summary><p>${g.oj}</p>${g.ol.map((x,i)=>`<p class="s">${['初','二','三','四','五','上'][i]}　${x}</p>`).reverse().join('')}</details></div><h3>よもぎ倶楽部の読み（上から）</h3><div class="card">${[5,4,3,2,1,0].map(i=>yr(g,i)).join('')}<p class="s" style="margin:10px 0">${LEG}<br>右の時刻を押すと、その線の話から動画が始まります。</p><div class="row">${vl(YOMI[arg-1][1],'解説篇 '+YOMI[arg-1][4]+'分')}${vl(YOMI[arg-1][0],'占い篇')}</div>${YOMI[arg-1][5]?`<p class="s" style="margin:10px 0 0">解説篇に出る漢字：${YOMI[arg-1][5]} など</p>`:''}</div>${ura(g)}<div class="g2" style="margin-top:18px"><button data-gua="${(arg+62)%64+1}">前の卦</button><button data-gua="${arg%64+1}">次の卦</button></div>`)};
// 記録・実験
let seg='log';
const binom=(n,k)=>{let p=Math.pow(.5,n),s=0;for(let i=0;i<=n;i++){if(i>=k)s+=p;p=p*(n-i)/(i+1)}return s};
V.log=()=>{const es=Object.entries(L).filter(e=>e[1].k==='c').sort((a,b)=>b[1].at-a[1].at),ms=Object.entries(L).filter(e=>e[1].k==='m').sort((a,b)=>b[0]<a[0]?-1:1);
 let h=`<h2>記録</h2><div class="seg"><button data-seg="log" aria-pressed="${seg==='log'}">占い</button><button data-seg="mk" aria-pressed="${seg==='mk'}">相場の実験</button></div>`;
 if(seg==='log')h+=es.map(([id,e])=>{const d=new Date(e.at),A=read(e.v).A;return `<details class="card" style="padding-block:4px"><summary><span class="s">${d.getMonth()+1}月${d.getDate()}日</span>　${A.m}<br>${esc(e.q)||'問いなし'}</summary>${resH(e.v)}<p><b>読み</b>　${esc(e.memo)||'なし'}</p><label for="r${id}"><b>実際はどうだったか</b></label><textarea id="r${id}" data-out="${id}">${esc(e.out)}</textarea><button data-del="${id}" style="margin:10px 0">この記録を消す</button></details>`}).join('')||'<div class="card"><p>まだ記録がありません。年の初めの1卦から始めてみましょう。</p><button class="big" data-go="cast">1卦を占う</button></div>';
 else{const f=ms.filter(e=>e[1].p&&e[1].r),n=f.length,k=f.filter(e=>e[1].p===e[1].r).length,u=f.filter(e=>e[1].r==='上').length,t='m'+day();
  h+=`<div class="card"><p>1日1卦で翌営業日の上下を予想し、偶然と差があるか確かめます。陽が4本以上で「上」、2本以下で「下」、3本は見送り。</p>${L[t]?`<p><b>今日は${L[t].p?'「'+L[t].p+'」と予想':'見送り'}</b>（陽${L[t].y}本）</p>`:'<button class="big" data-act="mk">今日の1卦を立てる</button>'}</div><div class="card"><div class="nm">${n?k+' / '+n+' 的中':'まだ結果なし'}</div>${n?`<p>的中率 ${(k/n*100).toFixed(1)}％　毎日「上」と予想した場合 ${(u/n*100).toFixed(1)}％</p><p>当てずっぽうで${k}回以上当たる確率は ${(binom(n,k)*100).toFixed(1)}％。${n<100?`100回まで、あと${100-n}回。`:binom(n,k)<.05?'5％未満です。ただし「毎日上」とも比べてください。':'偶然と区別できません。'}</p>`:''}<div class="bar"><i style="width:${Math.min(n,100)}%"></i></div><p class="s" style="margin:10px 0 0">実験だけに使い、売買の理由にしません。</p></div>${ms.map(([id,e])=>`<div class="card row" style="padding:10px 14px"><span style="flex:1 1 110px">${id.slice(6).replace('-','/')}　${e.p?'予想 '+e.p:'見送り'}</span>${e.p?['上','下'].map(x=>`<button data-mr="${id}|${x}" aria-label="結果は${x}" aria-pressed="${e.r===x}" style="flex:none;${e.r===x?'background:var(--ink);color:var(--bg)':''}">${x}</button>`).join(''):''}</div>`).join('')}`}
 html(h)};
// 操作
const act={ry(){const z=D.r=[...(D.r||[])];if(z.length>2)return;const u=new Uint32Array(1);crypto.getRandomValues(u);z.push(1+u[0]%48);if(z.length===3){const b=TRI[rem(z[0],8)-1][0]+TRI[rem(z[1],8)-1][0],c=rem(z[2],6)-1;D.v=[...b].map((x,i)=>x==='1'?(i===c?9:7):(i===c?6:8))}put('d',D);draw()},toss(){if(D.v.length>5)return;coins=rnd();D.v.push(coins.reduce((a,b)=>a+b));put('d',D);draw()},back(){D.v.pop();coins=null;put('d',D);draw()},clear(){D.v=[];D.r=[];D.q='';D.memo='';coins=null;put('d',D);go('cast')},res(){go('res')},
save(){const id='c'+Date.now().toString(36)+(Math.random()*1296|0).toString(36);saveL(id,{k:'c',at:Date.now(),q:D.q,v:[...D.v],memo:D.memo,out:''});P.days[day()]=1;saveP();D.v=[];D.r=[];D.q='';D.memo='';coins=null;put('d',D);seg='log';go('log');toast('記録しました')},
mk(){const y=[0,0,0,0,0,0].filter(()=>rnd().reduce((a,b)=>a+b)%2).length;saveL('m'+day(),{k:'m',at:Date.now(),y,p:y>3?'上':y<3?'下':'',r:''});draw()},ret(){go(from)},
copy(){navigator.clipboard.writeText(JSON.stringify({P,L})).then(()=>toast('コピーしました。メモ帳などに貼ってください')).catch(()=>toast('コピーできませんでした'))},
imp(){try{const o=JSON.parse($('#imp').value);if(!o.P||!o.L)throw 0;merge(o.P);saveP();for(const id in o.L){const e=o.L[id];if(/^[cm][\w-]+$/.test(id)&&!L[id]&&(e.k==='m'||(e.k==='c'&&Array.isArray(e.v)&&e.v.length===6&&e.v.every(x=>[6,7,8,9].includes(x)))))saveL(id,e)}draw();toast('記録を足しました')}catch{toast('控えの文字を読みとれませんでした')}}};
document.addEventListener('click',e=>{const w=e.target.closest('a[data-v]');if(w){P.seen[w.dataset.v]=1;P.days[day()]=1;saveP();const m=w.querySelector('em');if(m)m.textContent='開いた';return}const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.go)go(d.go);else if(d.bm){bm=d.bm;draw()}else if(d.bs){bs=d.bs;draw();$(`[data-bs="${bs}"]`).focus({preventScroll:true})}else if(d.quiz)start(d.quiz);else if(d.les){lp=null;lo=sh([0,1,2]);go('lesson',+d.les)}else if(d.la){lp=+d.la;P.done[arg]=1;P.days[day()]=1;saveP();draw()}
 else if(d.ans)ans(+d.ans);else if(b.id==='nx'){Q.i++;if(Q.i<Q.ks.length)mk();draw();scrollTo(0,0)}
 else if(d.flip){const a=[...D.b];a[d.flip]=a[d.flip]==='1'?'0':'1';D.b=a.join('');put('d',D);draw();$(`[data-flip="${d.flip}"]`).focus({preventScroll:true})}
 else if(d.gua){if(view!=='gua')from=view;go('gua',+d.gua)}else if(d.mode){mode=d.mode;put('mode',mode);draw()}else if(d.n){D.v.push(+d.n);coins=null;put('d',D);draw()}
 else if(d.seg){seg=d.seg;draw()}else if(d.mr){const[id,x]=d.mr.split('|');saveL(id,{...L[id],r:L[id].r===x?'':x});draw()}
 else if(d.del){const o=L[d.del];delL(d.del);draw();toast('消しました',()=>{saveL(d.del,o);draw()})}
 else if('c' in d){put('c',d.c);theme();document.querySelectorAll('[data-c].x,.seg [data-c]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===d.c))}else if(d.act)act[d.act]()});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){D.q=t.value;put('d',D)}else if(t.id==='memo'){D.memo=t.value;put('d',D)}else if(t.id==='f'){fq=t.value;list()}else if(t.id==='fu'){fu=t.value;list()}else if(t.id==='fl'){fl=t.value;list()}});
document.addEventListener('change',e=>{const id=e.target.dataset.out;if(id&&L[id]){saveL(id,{...L[id],out:e.target.value});toast('保存しました')}});
const theme=()=>{const c=get('c','');c?document.documentElement.dataset.c=c:delete document.documentElement.dataset.c};
const route=()=>{const h=location.hash.slice(1);if(NAV.some(n=>n[0]===h)&&h!==view)go(h)};
addEventListener('hashchange',route);theme();head();draw();route();link();
}
