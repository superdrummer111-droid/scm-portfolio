const $=s=>document.querySelector(s),main=$('main'),menu=$('dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const list=v=>[].concat(v||[]).map(x=>esc(x.label||x.title||x.name||x))
const pad=n=>String(n).padStart(2,'0')
const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
let root,data,index=0,playing=!reduced.matches,timer,version=0,labels
onresize=()=>$('#stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'
onresize()
let meter
function schedule(fn,ms,step=0,total=1){
 clearTimeout(timer)
 if(!playing)return
 const current=$('#progress').children[index]
 if(current&&!reduced.matches)meter=current.animate([{backgroundSize:100*step/total+'% 100%'},{backgroundSize:100*(step+1)/total+'% 100%'}],{duration:ms,fill:'forwards'})
 timer=setTimeout(fn,ms)
}
function toggle(){playing=!playing;$('#auto').textContent=playing?'Ⅱ　일시정지':'▷　자동재생';if(!playing){meter?.pause();$('.screen')?.getAnimations().forEach(a=>a.cancel());clearTimeout(timer);$('video')?.pause()}else if($('video'))$('video').play();else resume()}
let resume=()=>{}
function pause(){if(playing)toggle()}
function go(n,automatic=false){
 if(!automatic||n===labels.length-1)pause()
 index=Math.max(0,Math.min(labels.length-1,n))
 menu.close();clearTimeout(timer);version++;main.scrollTop=0
 const {contact:info={},closing:end={},cover:c,overview:o,modules:m}=data
 $('#section').textContent=labels[index]
 $('#count').textContent=pad(index+1)+' / '+labels.length
 $('#progress').innerHTML=labels.map((l,j)=>'<button data-go="'+j+'" aria-label="'+esc(l)+'" class="'+(j<index?'active':'')+'"></button>').join('')
 const links=m.map((x,j)=>`<button data-go="${j+3}"><b>${pad(x.no)}　↗</b> ${esc(x.title)}</button>`).join('')
 resume=()=>schedule(()=>index===labels.length-1?toggle():go(index+1,true),Math.max(6000,Math.min(15000,main.innerText.length*42)))
 if(!index)main.innerHTML=`<div class="row"><div class="hero"><em>공급망 관리　 /　 업무 개선 사례</em><h1>${esc(c.title).replace(' SYSTEM','<br><strong>SYSTEM</strong>')}</h1><h3>${esc(c.subtitle)}</h3><p>${esc(c.tagline)}</p>${list([c.name,c.role].filter(Boolean)).join(' · ')}<br><button class="active" data-go="3">대표 데모 보기　→</button></div><div class="poster">${links}</div></div>`
else if(index===1)main.innerHTML=`<div class="biz"><em>${esc(o.keyMessage?.title)}</em><h2>${esc(o.headline)}</h2><p>${esc(o.summary)}</p><div class="points">${(o.keyMessage?.points||[]).map(x=>'<section class="card"><strong>'+esc(x.label)+'</strong><p>'+esc(x.text)+'</p></section>').join('')}</div><h3>업무 개선 효과</h3><div class="results">${list(o.results).map(r=>"<section>"+r+"</section>").join("")}</div><div class="systems"><b>${esc(o.architectureTitle)}</b>　 ${list(o.architecture).join('　↔　')}</div></div>`
 else if(index===2)main.innerHTML=`<div class="biz"><em>파트별 업무 개선</em><h2>반복 업무를 자동화하고 현장의 판단에 집중</h2><table class="impact"><thead><tr><th>파트</th><th>기존 수작업</th><th>→　자동화한 업무</th><th>→　집중하게 된 일</th></tr></thead><tbody>${(o.partImpact||[]).map(x=>'<tr>'+list([x.part,x.before,x.after,x.focus]).map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
 else if(index===labels.length-1)main.innerHTML=`<div class="row"><div class="hero closing"><em>담당 업무</em><h2>${esc(end.title||c.title)}</h2><p>${esc(end.summary||c.role)}</p>${list(end.contributions).map(t=>'<section>'+t+'</section>').join('')}<address>${list([info.name,c.period,info.email,info.phone].filter(Boolean)).join('　 ·　 ')}${(info.links||[]).map(l=>'<a target="_blank" rel="noopener" href="'+esc(l.url)+'">'+esc(l.label)+'　'+esc(l.url)+'</a>').join('')}</address><button data-go="0">처음으로 ↗</button></div><div class="hero card"><em>업무 역량</em><ol>${list(o.stack).map(x=>"<li>"+x+"</li>").join("")}</ol></div></div>`
 else {moduleScene(m[index-3],version);return}
 resume()
}
async function moduleScene(m,v,pet=false){
 clearTimeout(timer);resume=()=>{}
 main.innerHTML=`<div class="row"><article><em>${pad(m.no)}　 /　 ${esc(m.title)}</em><h2>${esc(m.headline)}</h2>${[['기존 업무',m.before],['개선 방법',m.how.slice(0,1)],['업무 효과',m.after]].map(([k,a])=>'<b>'+k+'</b><p>'+list(a).join('<br>')+'</p>').join('')}${index===3&&data.comparison?'<button class="summary"><strong>SAP 표준 절차 5단계 → 정전개 한 화면</strong><br>SAP 표준 예시 · 국내 ERP 3~4개 메뉴<br>SB SCM 정전개 1개 화면 + 견적 메일 작성창<br><b>전체 비교표 보기 ↗</b></button>':''}</article><div class="window"><nav>● ● ●　　 /　${esc(m.title)}${index===3?'<button id="switch">'+(pet?'펫의약':'펫푸드')+' 데모 ↗</button>':''}<small></small></nav><div class="view"><div class="screen"><img alt=""><div class="box"></div><div class="pointer">➤</div></div></div><button class="caption"></button></div></div>`
 const clip=String(m.clip?.file||m.clip?.path||m.clip||pad(m.no)+'-'+m.id).replace(/^.*?clips\//,'').replace(/\/steps.json$/,'')
 const path=root+'captures/clips/'+(pet?'01b-bom-forward-petfood':clip)
 if($('.summary'))$('.summary').onclick=openComparison
 if($('#switch'))$('#switch').onclick=()=>{pause();moduleScene(m,++version,!pet)}
 let frames=m.captures.map(c=>({...c,highlight:c.highlights?.[0]}))
 if(/\.(mp4|webm)$/i.test(path)){
 const video=document.createElement('video');video.controls=true;video.muted=true;video.playsInline=true;video.src=path
 video.onended=()=>{if(v===version&&playing)go(index+1)}
 $('.view').replaceChildren(video);if(playing)video.play();return
 }
 const steps=await json(path+'/steps.json').catch(()=>null)
 if(v!==version)return
 if(steps?.frames?.length)frames=steps.frames
 let i=0
 function show(){
 if(v!==version)return
 const f=frames[i];if(!f){$('.view').textContent='화면 준비 중';resume();return}
 const h=f.highlight,z=f.zoom||(h?{x:h.x+h.w/2,y:h.y+h.h/2,scale:Math.max(1,Math.min(1.65,1840/h.w,1010/h.h))}:null),c=f.cursor||h||{x:960,y:540},s=reduced.matches?1:Math.max(1,z?.scale||1)
 const offset=(a,w)=>s===1?0:Math.min(0,Math.max(w*(1-s),w/2-a*s))
 const screen=$('.screen'),base='scale('+(2/3)+')'
 screen.getAnimations().forEach(a=>a.cancel())
 const focus='scale('+(2/3)+') translate('+offset(z?.x,1920)+'px,'+offset(z?.y,1080)+'px) scale('+s+')'
 const img=$('img')
 const url=file=>(steps?path+'/':root+'captures/masked/')+file.split('/').pop()
 if(img.src&&!reduced.matches){
 const previous=img.cloneNode()
 previous.style.cssText='position:absolute;inset:0'
 img.after(previous)
 previous.animate([{opacity:1},{opacity:0}],{duration:360}).onfinish=()=>previous.remove()
 }
 img.src=url(f.file)
 if(frames[i+1])new Image().src=url(frames[i+1].file)
 $('.box').style.cssText=h?`left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px`:'display:none'
 const p=$('.pointer');p.style.left=c.x+'px';p.style.top=c.y+'px';p.classList.remove('hit');void p.offsetWidth;p.classList.toggle('hit',!!f.click)
 $('nav small').textContent=pad(i+1)+' / '+pad(frames.length)
 $('.caption').textContent=(f.caption||h?.label||m.title)+'　→'
 $('.caption').style.bottom=c.y>810?'auto':'22px';$('.caption').style.top=c.y>810?'22px':'auto'
 $('.caption').onclick=()=>{pause();i=(i+1)%frames.length;show()}
 resume=()=>{
 const duration=Math.max(f.durationMs||0,2400,f.caption.length*75)
 if(playing && s>1 && duration>=1800)screen.animate([
  {transform:base,offset:0},{transform:base,offset:.45},
  {transform:focus,offset:.62},{transform:focus,offset:.74},
  {transform:base,offset:.91},{transform:base,offset:1}
 ],{duration})
 schedule(()=>++i<frames.length?show():go(index+1,true),duration,i,frames.length)
 };resume()
 }
 show()
}
async function init(){
 for(const base of ['./','../'])try{data=await json(base+'content/content.json');root=base;break}catch{}
 if(!data)throw Error('content.json')
 if(!data.comparison){
 const response=await fetch(root+'content/erp-comparison.md')
 if(response.ok)data.comparison=(await response.text()).split(/\r?\n/).filter(line=>line.startsWith('|')&&!line.startsWith('|---')).map(line=>line.split('|').slice(1,-1).map(cell=>cell.trim()))
 }
 document.title=data.cover.title; $('header strong').textContent='◩　'+data.cover.title;
 labels=['포트폴리오','시스템 개요','파트별 업무 개선',...data.modules.map(m=>m.title),'담당 업무와 역량']
 menu.innerHTML=labels.map((l,i)=>`<button data-go="${i}">${pad(i+1)}　　 ${esc(l)}</button>`).join('')
 document.onclick=e=>{const n=e.target.closest('[data-go]')?.dataset.go;if(n!=null)go(+n)}
 $('#toc').onclick=()=>{if(playing)toggle();menu.open?menu.close():menu.show()}
 $('#auto').onclick=toggle;$('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1)
 onkeydown=e=>{if(comparison.open)return;if(e.key==='Escape')menu.close();if(e.key==='ArrowRight'||e.key==='ArrowLeft')go(index+(e.key==='ArrowRight'?1:-1))}
 let last=0,x,y
 onwheel=e=>{if(comparison.open||menu.open||Date.now()-last<750||Math.abs(e.deltaY)<10)return
 const a=e.target.closest('article')||main
 if(e.deltaY>0?a.scrollHeight-a.clientHeight>a.scrollTop+2:a.scrollTop>0)return
 last=Date.now();go(index+Math.sign(e.deltaY))}
 ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 ontouchend=e=>{const d=x-e.changedTouches[0].clientX;if(!comparison.open&&!menu.open&&Math.abs(d)>Math.max(45,Math.abs(y-e.changedTouches[0].clientY)))go(index+Math.sign(d))}
 playing=!playing;toggle();go(0,true)
}
init().catch(e=>main.textContent=e.message)

const comparison=document.body.appendChild(document.createElement('dialog'))
comparison.id='comparison'
function openComparison(){
 const active=playing
 if(active)toggle()
 const [headers,...rows]=data.comparison
 comparison.innerHTML='<div><button>닫기 ×</button><strong>계산에서 입고 확인까지</strong><p>표준 절차 기준이며 회사별 설정에 따라 달라질 수 있습니다.</p></div><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((cell,i)=>'<td data-label="'+esc(headers[i])+'">'+esc(cell).replace(/\([^)]*M[DE]\d[^)]*\)/g,'<small>$&</small>')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 comparison.querySelector('button').onclick=()=>comparison.close()
 comparison.onclose=null
 comparison.showModal()
 comparison.scrollTop=0
}

