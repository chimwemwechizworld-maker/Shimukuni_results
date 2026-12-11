const sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY),$=s=>document.querySelector(s),S=CFG.SCHOOL,P=CFG.PASS_MARK;
const E=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=(x,d=1)=>x==null?'-':(+x).toFixed(d),D={};let sess,cur=null,tab='class',timer,up=false,bulk=0;
const BANDS=[['0-39',0,40],['40-49',40,50],['50-59',50,60],['60-74',60,75],['75-100',75,101]];
const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,2200)};
const img=u=>{const m=String(u||'').match(/\/d\/([\w-]{10,})|[?&]id=([\w-]{10,})/);return m?`https://drive.google.com/thumbnail?id=${m[1]||m[2]}&sz=w500`:''};
const nv=v=>v===''||v==null||isNaN(+v)?null:+v;
const pc=v=>{if(v===''||v==null)return null;let x=parseFloat(v);if(isNaN(x))return null;if(typeof v==='number'&&x<=1)x*=100;return x};
const lay=n=>({mid:i=>4+3*i,end:i=>5+3*i,tot:i=>6+3*i,div:i=>4+3*n+3*i,cmt:i=>5+3*n+3*i,pos:i=>6+3*n+3*i,pas:4+6*n,sta:5+6*n,ovr:7+6*n,ctc:8+6*n,htc:9+6*n,gen:10+6*n,pho:11+6*n,tel:12+6*n,cls:13+6*n,trm:14+6*n});
function parse(c,j){const L=lay(c.subjects.length),t=j.top||[];return{cls:t[L.cls]||c.name,term:t[L.trm]||'',
 st:(j.rows||[]).filter(r=>String(r[0]).trim()).map(r=>({id:r[0],sn:r[1],on:r[2],g:String(r[3]).trim().toUpperCase()[0]||'',
 sub:c.subjects.map((_,i)=>({mid:r[L.mid(i)],end:r[L.end(i)],tot:nv(r[L.tot(i)]),div:r[L.div(i)],cmt:r[L.cmt(i)],pos:r[L.pos(i)]})),
 pas:r[L.pas],sta:r[L.sta],ovr:pc(r[L.ovr]),ctc:r[L.ctc],htc:r[L.htc],gen:r[L.gen],pho:r[L.pho],tel:r[L.tel]}))}}
async function load(c,force){if(D[c.id]&&!force)return D[c.id];
 const r=await fetch('/.netlify/functions/class?id='+c.id,{headers:{Authorization:'Bearer '+sess.access_token}}),j=await r.json();
 if(!r.ok||j.error)throw new Error(j.error||'Could not load');return D[c.id]=parse(c,j)}
const avg=a=>a.length?a.reduce((p,q)=>p+q,0)/a.length:null;
function stats(c,st){return c.subjects.map((nm,i)=>{const a=st.filter(s=>s.sub[i].tot!=null),t=a.map(s=>s.sub[i].tot),p=t.filter(x=>x>=P).length;
 return{nm,n:t.length,mean:avg(t),hi:t.length?Math.max(...t):null,lo:t.length?Math.min(...t):null,pass:p,fail:t.length-p,rate:t.length?p/t.length*100:null,
 mm:avg(a.filter(s=>s.g=='M').map(s=>s.sub[i].tot)),fm:avg(a.filter(s=>s.g=='F').map(s=>s.sub[i].tot))}})}
const bars=(it,mx,u='')=>it.map(x=>`<div class="bar"><span>${E(x.l)}</span><i style="width:${Math.min(100,(x.v||0)/mx*100)}%"></i><b>${f(x.v)}${u}</b></div>`).join('')||'<div class="empty">No data yet</div>';
const tbl=(h,rows)=>`<div class="wrap"><table><thead><tr>${h.map((x,i)=>`<th class="${i?'':'l'}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td class="${i?'':'l'}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const V=h=>$('#view').innerHTML=h,busy=()=>V('<div class="empty">Loading…</div>');
// ---------- auth ----------
let signup=false;const lm=m=>$('#lm').textContent=m;
$('#sw').onclick=()=>{signup=!signup;$('#ft').textContent=signup?'Create account':'Sign in';$('#go').textContent=signup?'Create account':'Sign in';$('#sw').textContent=signup?'Have an account? Sign in':'New here? Create an account'};
$('#go').onclick=async()=>{lm('');const e=$('#em').value.trim(),p=$('#pw').value;if(!e||p.length<6)return lm('Enter your email and a password of 6+ characters.');
 const r=signup?await sb.auth.signUp({email:e,password:p,options:{emailRedirectTo:location.origin}}):await sb.auth.signInWithPassword({email:e,password:p});
 if(r.error)return lm(r.error.message);if(signup&&!r.data.session)lm('Check your email and click the verification link, then sign in.')};
$('#g').onclick=()=>sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});
$('#fp').onclick=async()=>{const e=$('#em').value.trim();if(!e)return lm('Type your email first.');const r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin});lm(r.error?r.error.message:'Password reset link sent to your email.')};
$('#so').onclick=()=>sb.auth.signOut();$('#mn').onclick=()=>$('#side').classList.toggle('open');
sb.auth.onAuthStateChange((_e,s)=>{sess=s;if(s&&!up){up=true;start()}if(!s){up=false;clearInterval(timer);$('#app').hidden=true;$('#login').hidden=false}});
sb.auth.getSession().then(({data})=>{if(!data.session)$('#login').hidden=false});
function start(){$('#login').hidden=true;$('#app').hidden=false;$('#sn').textContent=S.name;document.title=S.name;
 const g={};CLASSES.forEach(c=>(g[c.group]=g[c.group]||[]).push(c));
 $('#nav').innerHTML=`<button class="nv on" data-k="home">Dashboard</button><button class="nv" data-k="cmp">Subject comparison</button>`+Object.keys(g).map(k=>`<small>${k}</small>`+g[k].map(c=>`<button class="nv" data-k="${c.id}">${c.name}</button>`).join('')).join('');
 $('#nav').onclick=e=>{const b=e.target.closest('.nv');if(!b)return;document.querySelectorAll('.nv').forEach(x=>x.classList.toggle('on',x==b));$('#side').classList.remove('open');go(b.dataset.k)};go('home')}
$('#rf').onclick=()=>{if(cur)D[cur.id]=null;else Object.keys(D).forEach(k=>D[k]=null);go(cur?cur.id:$('.nv.on').dataset.k)};
function go(k){clearInterval(timer);cur=CLASSES.find(c=>c.id==k)||null;if(cur){tab='class';return page()}
 $('#head').innerHTML=`<h1>${k=='home'?'Dashboard':'Subject comparison'}</h1><div class="sub"><span class="live"></span>Live from the teachers’ sheets</div>`;
 if(k=='home'){dash();timer=setInterval(()=>{Object.keys(D).forEach(x=>D[x]=null);dash(1)},60000)}else cmp()}
async function all(){return Promise.all(CLASSES.map(c=>load(c).then(d=>({c,d}),e=>({c,e:e.message}))))}
async function dash(quiet){if(!quiet)busy();const R=await all(),ok=R.filter(x=>x.d);let ent=0,cells=0,stu=0,pp=0,pn=0;
 const rows=R.map(({c,d,e})=>{if(!d)return[c.name,'-','-','-','-',`<span class="sub">${E(e)}</span>`];const s=stats(c,d.st),cl=d.st.length*c.subjects.length,en=d.st.reduce((a,x)=>a+x.sub.filter(y=>y.tot!=null).length,0),pa=s.reduce((a,x)=>a+x.pass,0),pw=s.reduce((a,x)=>a+x.n,0);
  ent+=en;cells+=cl;stu+=d.st.length;pp+=pa;pn+=pw;return[c.name,d.st.length,f(cl?en/cl*100:0,0)+'%',f(pw?pa/pw*100:null)+'%',f(avg(s.filter(x=>x.mean!=null).map(x=>x.mean))),d.term||'-']});
 V(`<div class="grid"><div class="card"><b>${stu}</b><span>Learners loaded</span></div><div class="card"><b>${f(cells?ent/cells*100:0,0)}%</b><span>Marks entered so far</span></div><div class="card"><b>${f(pn?pp/pn*100:null)}%</b><span>School pass rate (${P}+)</span></div><div class="card"><b>${ok.length}/${CLASSES.length}</b><span>Sheets connected</span></div></div>`+
 tbl(['Class','Learners','Entry progress','Pass rate','Mean','Term'],rows)+`<div class="card"><b style="font-size:1rem">Entry progress by class</b>${bars(R.filter(x=>x.d).map(({c,d})=>({l:c.name,v:d.st.length?d.st.reduce((a,x)=>a+x.sub.filter(y=>y.tot!=null).length,0)/(d.st.length*c.subjects.length)*100:0})),100,'%')}</div>`)}
async function cmp(){busy();const R=(await all()).filter(x=>x.d),names=[...new Set(CLASSES.flatMap(c=>c.subjects))];
 const draw=()=>{const s=$('#cs').value,it=R.filter(x=>x.c.subjects.includes(s)).map(({c,d})=>{const t=stats(c,d.st)[c.subjects.indexOf(s)];return{l:c.name,m:t.mean,r:t.rate}});
  $('#co').innerHTML=`<div class="two"><div class="card"><b style="font-size:1rem">Mean score</b>${bars(it.map(x=>({l:x.l,v:x.m})),100)}</div><div class="card"><b style="font-size:1rem">Pass rate</b>${bars(it.map(x=>({l:x.l,v:x.r})),100,'%')}</div></div>`};
 V(`<div class="ctl"><select id="cs">${names.map(n=>`<option>${n}</option>`).join('')}</select></div><div id="co"></div>`);$('#cs').onchange=draw;draw()}
// ---------- class pages ----------
const TABS=[['class','Class analysis'],['sched','Mark schedule'],['res','Results analysis'],['rc','Report cards'],['send','Send results'],['prog','Progress']];
async function page(){busy();let d;try{d=await load(cur)}catch(e){$('#head').innerHTML=`<h1>${cur.name}</h1>`;return V(`<div class="empty">${E(e.message)}</div>`)}
 $('#head').innerHTML=`<h1>${E(d.cls)}</h1><div class="sub">${E(d.term)} · ${d.st.length} learners</div>`;
 const r={class:vClass,sched:vSched,res:vRes,rc:vRc,send:vSend,prog:vProg}[tab];
 V(`<div class="tabs">${TABS.map(([k,l])=>`<button class="btn alt sm ${k==tab?'on':''}" data-t="${k}">${l}</button>`).join('')}</div><div id="tv"></div>`);
 document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;page()}};r(cur,d,$('#tv'))}
const subSel=c=>`<div class="ctl"><select id="ss">${c.subjects.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select><button class="btn sm" onclick="window.print()">Print / download</button></div>`;
function vClass(c,d,o){const s=stats(c,d.st),w=s.filter(x=>x.mean!=null),b=[...w].sort((x,y)=>y.mean-x.mean),tp=s.reduce((a,x)=>a+x.pass,0),tn=s.reduce((a,x)=>a+x.n,0);
 const top=[...d.st].filter(x=>x.ovr!=null).sort((x,y)=>y.ovr-x.ovr).slice(0,10);
 o.innerHTML=`<div class="grid"><div class="card"><b>${d.st.length}</b><span>Students</span></div><div class="card"><b>${b[0]?.nm||'-'}</b><span>Best subject</span></div><div class="card"><b>${b.at(-1)?.nm||'-'}</b><span>Weakest subject</span></div><div class="card"><b>${f(tn?tp/tn*100:null)}%</b><span>Overall pass rate</span></div><div class="card"><b>${f(b[0]?.mean)}</b><span>Best mean</span></div><div class="card"><b>${f(b.at(-1)?.mean)}</b><span>Weakest mean</span></div></div>`+
 tbl(['Subject','Wrote','Mean','Highest','Lowest','Passed','Failed','Pass rate','Male mean','Female mean'],s.map(x=>[x.nm,x.n,f(x.mean),f(x.hi,0),f(x.lo,0),x.pass,x.fail,f(x.rate)+'%',f(x.mm),f(x.fm)]))+
 `<div class="two"><div class="card"><b style="font-size:1rem">Pass rate by subject</b>${bars(s.map(x=>({l:x.nm,v:x.rate})),100,'%')}</div><div class="card"><b style="font-size:1rem">Mean score by subject</b>${bars(s.map(x=>({l:x.nm,v:x.mean})),100)}</div></div><h3 style="margin:1rem 0 .5rem">Top 10 learners</h3>`+
 tbl(['#','Student','Gender','Overall %','Status'],top.map((x,i)=>[i+1,E(x.sn+' '+x.on),x.g,f(x.ovr)+'%',E(x.sta)]))}
function vSched(c,d,o){o.innerHTML=subSel(c)+'<div id="sv"></div>';const draw=()=>{const i=+$('#ss').value,r=[...d.st].sort((a,b)=>(b.sub[i].tot??-1)-(a.sub[i].tot??-1));
 $('#sv').innerHTML=`<h3 style="margin-bottom:.5rem">${S.name}: ${E(d.cls)} ${c.subjects[i]} mark schedule, ${E(d.term)}</h3>`+tbl(['Student ID','Surname','Other names','Gender','Mid','End','Total','Division','Position','Remarks'],r.map(s=>{const x=s.sub[i];return[E(s.id),E(s.sn),E(s.on),s.g,E(x.mid),E(x.end),E(x.tot??''),E(x.div),E(x.pos),E(x.cmt)]}))};$('#ss').onchange=draw;draw()}
function vRes(c,d,o){o.innerHTML=subSel(c)+'<div id="sv"></div>';const draw=()=>{const i=+$('#ss').value,a=d.st.filter(s=>s.sub[i].tot!=null),M=a.filter(s=>s.g=='M'),F=a.filter(s=>s.g=='F'),pt=(n,t)=>t?f(n/t*100)+'%':'0.0%';
 const bd=BANDS.map(([l,lo,hi])=>{const m=M.filter(s=>s.sub[i].tot>=lo&&s.sub[i].tot<hi).length,fe=F.filter(s=>s.sub[i].tot>=lo&&s.sub[i].tot<hi).length;return{l,m,f:fe}});
 const sm=(l,x)=>{const t=x.map(s=>s.sub[i].tot),p=t.filter(v=>v>=P).length;return[l,t.length,p,t.length-p,t.length?f(p/t.length*100)+'%':'-',f(avg(t)),t.length?f(Math.max(...t),0):'-']},mx=Math.max(1,...bd.map(x=>x.m+x.f));
 $('#sv').innerHTML=`<h3 style="margin-bottom:.5rem">${E(d.cls)} · ${c.subjects[i]} · ${E(d.term)}</h3>`+tbl(['Score range','Male','Male %','Female','Female %','Total'],bd.map(x=>[x.l,x.m,pt(x.m,M.length),x.f,pt(x.f,F.length),x.m+x.f]))+
 tbl(['Gender','Wrote','Pass (40+)','Fail (0-39)','Pass rate','Mean','Highest'],[sm('Male',M),sm('Female',F),sm('All',a)])+
 `<div class="two"><div class="card"><b style="font-size:1rem">Score distribution</b>${bars(bd.map(x=>({l:x.l,v:(x.m+x.f)/mx*100})),100,'')}<div class="sub">Bar length shows learners per range (longest = ${mx}).</div></div><div class="card"><b style="font-size:1rem">Male vs female pass rate and mean</b>${bars([{l:'Male pass %',v:M.length?M.filter(s=>s.sub[i].tot>=P).length/M.length*100:0},{l:'Female pass %',v:F.length?F.filter(s=>s.sub[i].tot>=P).length/F.length*100:0},{l:'Male mean',v:avg(M.map(s=>s.sub[i].tot))},{l:'Female mean',v:avg(F.map(s=>s.sub[i].tot))}],100)}</div></div>`};$('#ss').onchange=draw;draw()}
// ---------- report cards ----------
const RCSS=`<style>*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif}@page{size:A4;margin:8mm}.pg{width:194mm;height:281mm;page-break-after:always;border:1.5px solid #1a3c5e;display:flex;flex-direction:column;font-size:8pt;overflow:hidden}.h{display:flex;align-items:center;gap:3mm;padding:3mm 4mm 2mm;border-bottom:2px solid #1a3c5e}.c{flex:1;text-align:center}.sn{font-size:13pt;font-weight:bold;text-transform:uppercase}.ab{border:1px solid #333;display:inline-block;padding:1.5mm 4mm;margin-top:1.5mm;font-size:6.8pt;line-height:1.5}.t{font-size:12pt;font-weight:bold;letter-spacing:2.5px;text-align:center;padding:2.5mm;background:#f0f4f8;text-transform:uppercase}.s{margin:2mm 4mm 0}.sh{background:#1a3c5e;color:#fff;font-weight:bold;text-align:center;padding:1.8mm;text-transform:uppercase}table{width:100%;border-collapse:collapse}.sd td{padding:1.2mm;font-size:8pt}.sd .v{border-bottom:1px dotted #999}.ph{width:26mm;height:32mm;border:1px solid #555;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:6.5pt;color:#777;text-align:center}.pf th{background:#2c5f8a;color:#fff;border:1px solid #1a3c5e;padding:1.6mm}.pf td{border:1px solid #bbb;padding:1.5mm;text-align:center}.pf .n{text-align:left;padding-left:2mm}.cm{padding:2mm 6mm;flex:1;display:flex;flex-direction:column;justify-content:center;gap:3mm;line-height:1.7}.ft{border-top:1.5px solid #1a3c5e;padding:2mm 4mm;display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto;font-size:7pt;line-height:1.5}</style>`;
function card(c,d,s,pics){const L=u=>img(u)?`<img src="${img(u)}" style="width:100%;height:100%;object-fit:contain">`:'';
 return`<div class="pg"><div class="h"><div style="flex:0 0 28mm;font-size:7pt"><b>Motto:</b><br><i>${E(S.motto)}</i></div><div class="c"><div class="sn">${E(S.name)}</div><div class="ab">${E(S.address)}<br>${E(S.phones)}<br>${E(S.email)}</div></div><div style="flex:0 0 21mm;height:19mm">${L(CFG.LOGO_URL)}</div></div><div class="t">School Report Card</div>
 <div class="s"><div class="sh">Student Details</div><div style="display:flex;gap:3mm;padding:2mm"><table class="sd" style="flex:1"><tr><td><b>Student Number:</b></td><td class="v">${E(s.id)}</td><td><b>Gender:</b></td><td class="v">${E(s.g)}</td></tr><tr><td><b>Student Surname:</b></td><td class="v" colspan="3">${E(s.sn)}</td></tr><tr><td><b>Other Names:</b></td><td class="v" colspan="3">${E(s.on)}</td></tr><tr><td><b>Class:</b></td><td class="v">${E(d.cls)}</td><td><b>School Year:</b></td><td class="v">${E(d.term)}</td></tr></table><div class="ph">${img(s.pho)?L(s.pho):'Student<br>Picture'}</div></div></div>
 <div class="s"><div class="sh">Academic Performance</div><table class="pf"><thead><tr><th style="text-align:left;width:20%">Subject</th><th>MID</th><th>END</th><th>TOTAL</th><th>DIVISION</th><th>POSITION</th><th>REMARKS</th></tr></thead><tbody>${c.subjects.map((n,i)=>{const x=s.sub[i];return`<tr><td class="n">${n}</td><td>${E(x.mid)}</td><td>${E(x.end)}</td><td>${E(x.tot??'')}</td><td>${E(x.div)}</td><td>${E(x.pos)}</td><td>${E(x.cmt)}</td></tr>`}).join('')}</tbody></table></div>
 <div class="s"><div class="sh">Summary</div><table class="pf"><thead><tr><th>Overall Performance</th><th>Subjects Passed</th><th>Status</th><th>Remark</th></tr></thead><tbody><tr><td style="padding:3mm">${s.ovr==null?'':f(s.ovr)+'%'}</td><td>${E(s.pas)}</td><td>${E(s.sta)}</td><td>${E(s.gen)}</td></tr></tbody></table></div>
 <div class="cm"><div><b>Class Teacher's Comment:</b> ${E(s.ctc)}</div><div><b>Head Teacher's Comment:</b> ${E(s.htc)}</div></div>
 <div class="ft"><div>${E(S.footer)}<br>${E(S.credit)}</div><div style="width:42mm;height:42mm">${L(CFG.STAMP_URL)}</div></div></div>`}
function printWin(h){const w=window.open('','_blank');if(!w)return toast('Allow pop-ups to print');w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Report cards</title>${RCSS}</head><body>${h}</body></html>`);w.document.close();w.onload=()=>setTimeout(()=>w.print(),900)}
function vRc(c,d,o){o.innerHTML=`<div class="ctl"><input id="q" placeholder="Search by surname or ID"><button class="btn sm" id="pa">Print all report cards</button></div><div id="rl"></div>`;
 const draw=()=>{const q=$('#q').value.toLowerCase(),r=d.st.map((s,i)=>[s,i]).filter(([s])=>(s.sn+' '+s.id).toLowerCase().includes(q));
  $('#rl').innerHTML=tbl(['ID','Student','Overall %','Status',''],r.map(([s,i])=>[E(s.id),E(s.sn+' '+s.on),s.ovr==null?'-':f(s.ovr)+'%',E(s.sta),`<button class="btn sm" data-p="${i}">Print</button>`]))};
 $('#q').oninput=draw;draw();$('#rl').onclick=e=>{const b=e.target.closest('[data-p]');if(b)printWin(card(c,d,d.st[b.dataset.p]))};$('#pa').onclick=()=>printWin(d.st.map(s=>card(c,d,s)).join(''))}
// ---------- send results ----------
const ph=r=>{let p=String(r??'').replace(/[^\d+]/g,'');if(p.startsWith('+260'))return p.slice(1);if(p.startsWith('260'))return p;if(p[0]=='0'&&p.length==10)return'260'+p.slice(1);if(p.length==9)return'260'+p;return p};
function msg(c,d,s){const D='─'.repeat(23),L=[`✅ *${S.name}*`,`_${d.term} | ${d.cls}_`,'',D,'*👤 STUDENT DETAILS*',D,`*Full Name:*   ${s.sn} ${s.on}`,`*Student No:*  ${s.id}`,`*Gender:*      ${s.g}`,`*Class:*       ${d.cls}`,'',D,'*📚 ACADEMIC PERFORMANCE*',D];
 c.subjects.forEach((n,i)=>{const x=s.sub[i];if(x.tot==null)return;let l=`*${n}:*`;if(x.mid!=='')l+=` Mid=${x.mid} `;if(x.end!=='')l+=` End=${x.end} `;l+=` *Tot=${x.tot}*`;if(x.div!=='')l+=`  Div=${x.div}`;if(x.pos!=='')l+=`  Pos=${x.pos}`;L.push(l)});
 L.push('',D,'*📊 SUMMARY*',D,`*Overall Performance:* ${s.ovr==null?'':f(s.ovr)+'%'}`,`*Subjects Passed:*     ${s.pas}`,`*Status:*              *${s.sta}*`);if(s.gen)L.push(`*Remark:*              ${s.gen}`);
 if(s.ctc)L.push('','*Class Teacher:*',s.ctc);if(s.htc)L.push('*Head Teacher:*',s.htc);L.push('',D,`_${S.name}_`,`_${S.footer}_`,`_${S.credit}_`);return L.join('\n')}
function vSend(c,d,o){const r=d.st.map((s,i)=>[s,i]);o.innerHTML=`<div class="ctl"><button class="btn sm wa" id="bk">Start bulk WhatsApp</button><span class="sub" style="align-self:center">Opens each parent’s chat with the message ready. You tap Send.</span></div>`+
 tbl(['Student','Parent number','WhatsApp','SMS'],r.map(([s,i])=>[E(s.sn+' '+s.on),ph(s.tel)?'+'+ph(s.tel):'<span class="bad">No number</span>',`<button class="btn sm wa" data-w="${i}">WhatsApp</button>`,`<button class="btn sm cp" data-c="${i}">Copy</button>`]));
 const wa=i=>{const s=d.st[i];if(!ph(s.tel))return toast('No valid number');window.open(`https://wa.me/${ph(s.tel)}?text=${encodeURIComponent(msg(c,d,s))}`,'_blank')};
 o.onclick=e=>{const w=e.target.closest('[data-w]'),k=e.target.closest('[data-c]');if(w)wa(+w.dataset.w);if(k)navigator.clipboard.writeText(msg(c,d,d.st[k.dataset.c])).then(()=>toast('Message copied. Paste it into SMS.'))};
 $('#bk').onclick=function(){const n=r.filter(([s])=>ph(s.tel)).map(x=>x[1]);if(!n.length)return toast('No numbers found');bulk=0;this.textContent=`Next (1/${n.length})`;this.onclick=()=>{wa(n[bulk]);bulk++;this.textContent=bulk>=n.length?'Done':`Next (${bulk+1}/${n.length})`;if(bulk>=n.length)this.disabled=true};this.onclick()}}
// ---------- progress across terms ----------
async function vProg(c,d,o){o.innerHTML=`<div class="ctl"><button class="btn sm" id="sv">Save ${E(d.term)} to the archive</button><span class="sub" style="align-self:center">Do this before clearing the sheet for a new term.</span></div><div id="pv" class="empty">Loading…</div>`;
 $('#sv').onclick=async()=>{const rows=d.st.map(s=>({class_id:c.id,term:d.term,student_id:String(s.id),name:s.sn+' '+s.on,gender:s.g,overall:s.ovr,passed:nv(s.pas),status:s.sta,subjects:c.subjects.map((n,i)=>({n,t:s.sub[i].tot,p:s.sub[i].pos}))}));
  const r=await sb.from('results_archive').upsert(rows);toast(r.error?r.error.message:'Saved '+rows.length+' learners');draw()};
 const draw=async()=>{const {data,error}=await sb.from('results_archive').select('*').eq('class_id',c.id).order('saved_at');if(error)return $('#pv').textContent=error.message;
  const T=[...new Set(data.map(x=>x.term))],mean=t=>avg(data.filter(x=>x.term==t&&x.overall!=null).map(x=>+x.overall));
  $('#pv').className='';$('#pv').innerHTML=(T.length?`<div class="card"><b style="font-size:1rem">Class average overall % by term</b>${bars(T.map(t=>({l:t,v:mean(t)})),100,'%')}</div>`:'<div class="empty">No saved terms yet. Save the current term to start tracking.</div>')+
  `<div class="ctl" style="margin-top:1rem"><input id="lid" placeholder="Learner ID, e.g. 2026001"><button class="btn sm" id="lk">Show learner progress</button></div><div id="lp"></div>`;
  $('#lk').onclick=()=>{const id=$('#lid').value.trim(),r=data.filter(x=>String(x.student_id)==id);$('#lp').innerHTML=r.length?`<div class="card"><b style="font-size:1rem">${E(r[0].name)}: overall % by term</b>${bars(r.map(x=>({l:x.term,v:x.overall})),100,'%')}</div>`+tbl(['Subject',...r.map(x=>E(x.term))],c.subjects.map((n,i)=>[n,...r.map(x=>E(x.subjects?.[i]?.t??'-'))])):'<div class="empty">No archived results for that ID in this class.</div>'}};draw()}
