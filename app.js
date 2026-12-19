const $=s=>document.querySelector(s),paths={
book:'M6 3H18V21L12 17L6 21Z',help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14M12 17v.2',
shuffle:'M3 6H6C11 6 13 18 18 18H21M18 15L21 18 18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6 18 9',
hex:'M12 2L21 7V17L12 22L3 17V7Z',dice:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M7.5 7.5h.4M16 16h.4M12 12h.4',
anchor:'M15 5a3 3 0 1 1-6 0a3 3 0 1 1 6 0M12 8V22M3 14Q4 21 12 22Q20 21 21 14M2 17L3 14L6 16M18 16L21 14L22 17M8 11H16',
reset:'M3 10A9 9 0 1 1 5 18M3 4V10H9',download:'M12 3V15M7 10L12 15L17 10M4 15V21H20V15',fit:'M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15'}
document.querySelectorAll('i').forEach(e=>e.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[e.dataset.i]+'"/></svg>')
const illustrations=[
'<path fill="#daa245" d="M1 31L8 13L14 31M24 32L30 10L38 32"/><path fill="#348964" d="M0 31Q19 24 40 31L30 36H10Z"/><path fill="#f2cf88" d="M10 18H30V31H10Z"/><path fill="#ab472e" d="M6 21L15 8H26L35 21Z"/><path fill="#ffdf9b" d="M9 21L16 12L23 21V31H9Z"/><path fill="#75452a" d="M14 31V23H18V31M25 23H28V27H25Z"/>',
'<path fill="#94532e" d="M2 25L37 22L30 32H9Z"/><path fill="#267f9b" d="M1 31Q8 27 15 31T29 31T40 31L30 36H11Z"/><path stroke="#6d4528" stroke-width="2" d="M20 3V26"/><path fill="#e7ae51" d="M17 6Q17 15 5 23L17 22Z"/><path fill="#79baca" d="M22 7L34 20L22 21Z"/><path fill="#b23823" d="M20 2L31 5L20 8Z"/>',
'<path fill="#827587" d="M3 34L5 16H12V7H26V16H35L37 34Z"/><path fill="#b5acb6" d="M3 34V16H7V19H10V16H14V34M26 34V16H30V19H33V16H37V34"/><path fill="#954542" d="M10 11L19 0L29 11Z"/><path fill="#443c52" d="M16 34V27Q20 20 24 27V34M18 14H21V20H18M7 23H10V27H7M30 23H33V27H30"/>']
const names=['Forest','Pasture','Fields','Hills','Mountains','Desert','Sea','Gold field'],nums=[2,3,4,5,6,8,9,10,11,12],red=n=>n==6||n==8
// Counts are templates. Only the five resources, middle numbers (no 7)
// and the pair of endpoints get shuffled, each in their own group.
const baseBoards=[
 [[3,4,5,4,3],[4,4,4,3,3,1,0,0],[1,2,2,2,2,2,2,2,2,1],9],
 [[3,4,5,6,5,4,3],[6,6,6,5,5,2,0,0],[2,3,3,3,3,3,3,3,3,2],11]
]
// Forest, pasture, fields, hills, mountains, desert, sea, gold.
// Tokens in order: 2, 3, 4, 5, 6, 8, 9, 10, 11, 12.
const seaBoards=[
 {
  Small:[[4,4,4,4,3,1,13,2],[1,3,3,2,2,2,2,2,2,2],8],
  Large:[[5,5,5,5,5,1,14,2],[2,3,3,3,3,3,3,3,2,2],9],
  Both: [[5,5,5,5,5,2,20,2],[2,3,3,3,3,3,3,3,2,2],10]
 },
 {
  Small:[[6,6,6,6,6,1,16,2],[3,4,4,3,3,3,3,3,3,3],11],
  Large:[[7,7,6,6,6,2,20,2],[2,4,4,4,4,4,3,3,3,3],11],
  Both: [[7,7,7,7,6,2,25,2],[2,4,4,4,4,4,4,4,3,3],11]
 }
]
function preset(extended=big,mode=frameMode){
 const i=Number(extended)
 if(!sea)return baseBoards[i]
 const width=insertWidths(extended,mode).reduce((a,b)=>a+b,0)
 return [[3,4,5,4,5,4,3].map(n=>n+width),...seaBoards[i][mode]]
}
const sum=a=>a.reduce((x,y)=>x+y,0),expand=(a,b)=>a.flatMap((v,i)=>Array(v).fill(b?b[i]:i))
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let sea=false,big=false,knight=false,tiles,tokens,ports,board,harbors,zoom=1,x=0,y=0
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const standardRules={reds:false,matching:true,islands:false}
let rules={...standardRules}

// Keep preset() deterministic for frame measurements, previews and validation.
function randomCounts(){
 const [,t,n]=preset()
 const resources=shuffle(t.slice(0,5))
 const middle=shuffle(n.slice(1,-1))
 const ends=shuffle([n[0],n.at(-1)])
 return [[...resources,...t.slice(5)],[ends[0],...middle,ends[1]]]
}
function fixedSeaCount(){return !sea||(!big&&frameMode==='Both')}
function correctFixedTiles(t){
 const fixed=preset()[1]
 return t[5]===fixed[5]&&t[7]===fixed[7]&&(!fixedSeaCount()||t[6]===fixed[6])
}
function requiredTokens(t){
 return sum(preset()[0])-t[5]-t[6]
}

// Each island starts with three pairwise adjacent hexes around one vertex.
// Remove the neighboring water ring before starting the next island.
function islandLand(cells,near,total){
 if(total<10)return null
 const free=new Set(cells),land=[],gold=[]
 function grow(seeds,size){
  let patch
  for(const seed of seeds){
   const neighbors=shuffle(near.get(seed).filter(c=>free.has(c)))
   const corner=neighbors.find(a=>neighbors.some(b=>near.get(a).includes(b)))
   if(!corner)continue
   patch=[seed,corner,neighbors.find(b=>near.get(corner).includes(b))]
   break
  }
  if(!patch)return null
  const frontier=new Set()
  function add(c){
   free.delete(c);frontier.delete(c)
   for(const adj of near.get(c))if(free.has(adj))frontier.add(adj)
  }
  patch.forEach(add)
  while(patch.length<size){
   if(!frontier.size)return null
   let best,score=Infinity
   for(const c of frontier){
    const d=dist(c,patch[0])+Math.random()*145
    if(d<score){best=c;score=d}
   }
   patch.push(best);add(best)
  }
  for(const c of frontier)free.delete(c)
  return patch
 }
 const rim=cells.filter(c=>near.get(c).length<6)
 const limit=Math.min(Math.floor((total-1)/3),3+Math.floor(total/8))
 for(let i=0;i<2;i++){
  const seeds=shuffle(rim.filter(c=>free.has(c)&&land.every(l=>dist(l,c)>260)))
  const size=limit===3?3:4+Math.floor(Math.random()*(limit-3))
  const island=grow(seeds,size)
  if(!island)return null
  gold.push(island[Math.floor(Math.random()*size)])
  land.push(...island)
 }
 const remaining=total-land.length
 if(free.size<remaining)return null
 const seeds=shuffle([...free]).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))
 const main=grow(seeds,remaining)
 return main?{gold,land:land.concat(main).filter(c=>!gold.includes(c))}:null
}
// Check the final land groups independently of how their tiles were chosen.
function validIslandLayout(cells,near){
 const left=new Set(cells.filter(c=>c.t!==6)),groups=[]
 while(left.size){
  const group=[left.values().next().value]
  left.delete(group[0])
  for(const c of group)for(const a of near.get(c))if(left.delete(a))group.push(a)
  groups.push(group)
 }
 groups.sort((a,b)=>b.length-a.length)
 if(groups.length!==3||groups[0].length<=groups[1].length)return false
 return groups.every((group,i)=>{
  if(group.filter(c=>c.t===7).length!==(i===0?0:1))return false
  return group.some(c=>near.get(c).some(a=>a.t!==6&&near.get(a).some(b=>b.t!==6&&near.get(c).includes(b))))
 })
}
function placeTerrain(cells,near,t){
 const count=cells.length-t[6]
 let land,gold=[]
 if(sea&&rules.islands){
  const layout=islandLand(cells,near,count)
  if(!layout)return false
  land=layout.land
  gold=layout.gold
 }else{
  // Original random placement, including both gold fields in the terrain bag.
  land=shuffle([...cells]).slice(0,count)
 }
 for(const c of cells){c.t=6;c.n=null}
 const left=t.slice();left[6]=0
 for(const c of gold){c.t=7;left[7]--}
 if(rules.matching){
  const bag=shuffle(expand(left))
  land.forEach((c,i)=>c.t=bag[i])
  return true
 }
 // Fill the most constrained tiles first, breaking ties randomly.
 const open=new Set(shuffle(land))
 while(open.size){
  let target,best=-1
  for(const c of open){
   const adj=near.get(c)
   const score=adj.filter(a=>a.t!==6).length*7+adj.length
   if(score>best){best=score;target=c}
  }
  const options=shuffle([0,1,2,3,4,5,7]).filter(k=>left[k]&&!near.get(target).some(a=>a.t===k))
  if(!options.length)return false
  target.t=options.sort((a,b)=>left[b]-left[a])[0]
  left[target.t]--;open.delete(target)
 }
 return true
}
function make(t,n,p){
let rows=preset()[0],cells=rows.flatMap((w,j)=>Array.from({length:w},(_,i)=>({x:(i-(w-1)/2)*100,y:(j-(rows.length-1)/2)*86.60254})))
if(!correctFixedTiles(t)||sum(t)!==cells.length||sum(n)!==requiredTokens(t))return false
const near=new Map(cells.map(c=>[c,cells.filter(a=>a!==c&&dist(a,c)<101)]))
for(let tries=0;tries<300;tries++){
if(!placeTerrain(cells,near,t))continue
if(sea&&rules.islands&&!validIslandLayout(cells,near))continue
let pool=shuffle(expand(n,nums)),hot=pool.filter(red),rest=pool.filter(v=>!red(v))
for(let c of shuffle(cells.filter(c=>c.t<5))){
 if(!hot.length)break
 if(rules.reds||!near.get(c).some(a=>red(a.n)))c.n=hot.pop()
}
if(hot.length)continue
cells.forEach(c=>{if(c.t!==5&&c.t!==6&&!c.n)c.n=rest.pop()})
const list=sea?randomCoast(cells,p):coastSlots(cells,p)
if(list.length<p)continue
board=cells;harbors=list;return true
}return false}
// Commit the counts only after a compatible map has been placed.
function generateWith(t,n,p){
 if(!make(t,n,p))return false
 tiles=t;tokens=n;ports=p
 fit();render()
 return true
}
function defaults(){
 if(!generateWith(...randomCounts(),preset()[3]))throw Error('Unable to build the selected frame')
}
// Older saved boards can still be viewed exactly as saved. When generating
// from one with incompatible fixed tiles, start with this frame's current mix.
function currentCounts(){
 return correctFixedTiles(tiles)?[[...tiles],[...tokens]]:randomCounts()
}
const ruleError='No layout found. Check terrain counts, adjacency and island settings.'
const layoutPicker=$('#islands')
function selectedIslands(){return layoutPicker.value==='yes'}
layoutPicker.onchange=()=>{
 const previous=rules.islands
 rules.islands=selectedIslands()
 if(!generateWith(...currentCounts(),ports)){
  rules.islands=previous
  layoutPicker.value=previous?'yes':'no'
  toast(ruleError)
 }
}
for(const key of ['reds','matching']){
 $('#'+key).onchange=e=>{
  const previous=rules[key]
  rules[key]=e.target.value==='yes'
  if(!generateWith(...currentCounts(),ports)){
   rules[key]=previous
   e.target.value=previous?'yes':'no'
   toast(ruleError)
  }
 }
}
function render(){
 for(const key of Object.keys(standardRules))$('#'+key).value=rules[key]?'yes':'no'
 const extra=tiles[6]-19
 $('#supply').textContent=sea&&!big&&extra>0?'This layout needs '+extra+' extra sea '+(extra===1?'hex.':'hexes.'):''
$('#frames').hidden=!sea
const perEdge=frameMode==='Both'?'1 small + 1 large':'1 '+frameMode.toLowerCase()
$('#inventory').textContent='Top and bottom each use '+perEdge+(big?' plus one large 5–6 extension piece.':'.')
$('#choices').innerHTML=['Small','Large','Both'].map((v,i)=>'<button aria-pressed="'+(frameMode===v)+'"><svg width="56" height="18" viewBox="0 0 56 18" fill="#108cc0">'+(i!==1?'<path transform="translate('+(i?1:20)+' 0)" d="M0 6L8 1L16 6V17H0Z"/>':'')+(i?'<path transform="translate('+(i===1?12:21)+' 0)" d="M0 6L8 1L16 6L24 1L32 6V17H0Z"/>':'')+'</svg>'+v+'<small>'+sum(preset(big,v)[0])+' hexes</small></button>').join('')
Array.from($('#choices').children).forEach((b,i)=>b.onclick=()=>{
 const next=['Small','Large','Both'][i]
 if(next===frameMode)return
 frameMode=next
 defaults()
})

$('#sets').innerHTML=['Base Game','Seafarers','Cities & Knights'].map((name,i)=>'<button role="switch" aria-checked="'+[true,sea,knight][i]+'" '+(!i?'disabled':'')+'><svg width="37" height="37" viewBox="0 0 40 40">'+illustrations[i]+'</svg>'+name+'<span class="switch"></span></button>').join('')
$('#sets').children[1].onclick=()=>{sea=!sea;defaults()}
$('#sets').children[2].onclick=()=>{knight=!knight;render();if(knight)guide()}
$('#sizes').innerHTML=['3–4','5–6'].map((v,i)=>'<button aria-pressed="'+(big===!!i)+'">'+v+' players<small>'+sum(preset(!!i)[0])+' hexes</small></button>').join('')
Array.from($('#sizes').children).forEach((b,i)=>b.onclick=()=>{if(big!==!!i){big=!!i;defaults()}})
;[sum(tiles),sum(tokens),ports||'Off'].forEach((v,i)=>document.querySelectorAll('.options small')[i].textContent=v)
$('#notes').hidden=!sea&&!knight
draw()
}
const poly='0,-57.735 50,-28.868 50,28.868 0,57.735 -50,28.868 -50,-28.868'
const map=$('#map')
function coastEdges(cells){
let edges=[]
for(let c of cells.filter(c=>c.t!==6))for(let i=0;i<6;i++){
 let a=i*Math.PI/3,u=Math.cos(a),v=Math.sin(a),adj=cells.find(b=>dist(b,{x:c.x+100*u,y:c.y+100*v})<1)
 if(adj&&adj.t!==6)continue
 let X=c.x+u*50,Y=c.y+v*50
 edges.push({x:X+u*33,y:Y+v*33,X,Y,u,v,a:Math.atan2(Y,X),inside:!!adj})
}
edges.sort((a,b)=>a.a-b.a)
return edges
}
// Reserve one water space per token. Two ports cannot share a corner.
function openPort(e,list){
 return list.every(b=>Math.hypot(b.X-e.X,b.Y-e.Y)>61&&
  Math.hypot(b.X+b.u*50-e.X-e.u*50,b.Y+b.v*50-e.Y-e.v*50)>1)
}
function randomCoast(cells,p){
 const edges=coastEdges(cells).filter(e=>!knight||!onTrack(e))
 const list=[]
 // Shuffle all available coasts, including the shores inside the frame.
 for(const e of shuffle(edges)){
  if(list.length===p)break
  if(openPort(e,list))list.push(e)
 }
 return shuffle(list).map((e,i)=>({...e,k:i<5?i:i===5&&p===11?1:5}))
}
function clearTrack(){
 if(!sea)return
 const keep=[],move=[]
 for(const h of harbors){
  if((knight&&onTrack(h))||!openPort(h,keep))move.push(h)
  else keep.push(h)
 }
 if(!move.length)return
 const edges=coastEdges(board).filter(e=>!knight||!onTrack(e))
 for(const h of move){
  const slot=edges.filter(e=>openPort(e,keep)).sort((a,b)=>dist(a,h)-dist(b,h))[0]
  if(slot){Object.assign(h,slot);keep.push(h)}
 }
}
function draw(){
clearTrack()
// Tile orientations are stable when a map is reopened or exported.
const copies=Array(8).fill(0)
let defs=art.map((src,i)=>{let w=[130,130,130,130,130,109,103,130][i],h=i===5?127:i===6?119:w;return '<image id="t'+i+'" href="'+src+'" x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'}).join('')
map.innerHTML='<defs><clipPath id="clip"><polygon points="'+poly+'"/></clipPath>'+defs+portDefs()+'<filter id="shadow" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx=".65" dy="1.6" stdDeviation="1.12" flood-opacity=".55"/></filter><linearGradient id="disc" x2="0" y2="1"><stop stop-color="#ffe5a6"/><stop offset="1" stop-color="#ebc47c"/></linearGradient></defs><g stroke-linejoin="round" text-anchor="middle">'+
border()+track()+
board.map(({x,y,t,n})=>{
let color=red(n)?'#c33421':'#33281e',dots=6-Math.abs(7-n)
if(t===6)return '<g transform="translate('+x+' '+y+')"><title>Sea</title><use href="#t6" clip-path="url(#clip)"/><polygon points="'+poly+'" fill="none" stroke="#05739e" stroke-width="1"/></g>'
const turn=t===5||t===7?0:[0,60,-60,120,-120,180][copies[t]++%6]
const tile='<use href="#t'+t+'" transform="rotate('+turn+')" clip-path="url(#clip)"/>'+
 '<polygon points="'+poly+'" fill="none" stroke="#927349" stroke-width=".82"/>'+
 '<polygon points="'+poly+'" transform="scale(.983)" fill="none" stroke="#fff3cf" stroke-opacity=".72" stroke-width=".64"/>'
const token=!n?'':'<g filter="url(#shadow)"><circle r="15.75" fill="url(#disc)" stroke="#ffedbc" stroke-width=".52"/>'+
 '<g fill="'+color+'"><text y="4.4" font-family="Georgia,Times New Roman,serif" font-weight="bold" font-size="'+(n>=10?16.8:20.4)+'">'+n+'</text>'+
 Array.from({length:dots},(_,i)=>'<circle r="1.04" cx="'+((i-(dots-1)/2)*2.88)+'" cy="8.4"/>').join('')+'</g></g>'
return '<g transform="translate('+x+' '+y+')"><title>'+names[t]+(n?' · '+n:'')+'</title>'+tile+token+'</g>'
}).join('')+
portTokens()+'</g>'
view()
}
function bounds(exporting=false){
// Keep scale constant as inserts change. Exports crop to the chosen frame.
const rows=preset(big,sea&&!exporting?'Both':frameMode)[0]
const w=Math.max(...rows)*100+(knight?260:218),h=rows.length*86.603+180
return [-w/2,-h/2,w,h]}
function view(){let [a,b,w,h]=bounds(),pad=map.clientWidth<600?1.09:1;map.setAttribute('viewBox',[a*pad/zoom+x,b*pad/zoom+y,w*pad/zoom,h*pad/zoom].join(' '))}
function fit(){x=y=0;zoom=1;view()}
$('#fit').onclick=fit
$('#minus').onclick=()=>{zoom=Math.max(.6,zoom/1.22);view()}
$('#plus').onclick=()=>{zoom=Math.min(4,zoom*1.22);view()}
window.onresize=view
let drag
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
map.onpointermove=e=>{if(!drag)return;let s=map.getScreenCTM().a;x=drag[2]+(drag[0]-e.clientX)/s;y=drag[3]+(drag[1]-e.clientY)/s;view()}
map.onlostpointercapture=()=>drag=null
$('#reset').onclick=()=>{rules={...standardRules};frameMode="Large";sea=big=knight=false;defaults()}
let timer
function toast(msg){let el=$('output');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2300)}
$('#generate').onclick=()=>{
 const previous=rules.islands
 if(sea)rules.islands=selectedIslands()
 if(!generateWith(...randomCounts(),ports)){
  rules.islands=previous
  layoutPicker.value=previous?'yes':'no'
  toast(ruleError)
 }
}
const dialog=$('dialog'),body=$('#body')
function show(title,html){$('#heading').textContent=title;body.innerHTML=html;dialog.showModal()}
$('#close').onclick=()=>dialog.close()
function guide(){show('Setup guide','<p><b>'+(sea?'Seafarers · '+frameMode+' frame':'Base island')+' · '+(big?'5–6':'3–4')+' players</b></p><p>Match the terrain and numbered discs to the map. Dots indicate how often a number rolls. Choose Yes to allow neighboring red tokens or matching land tiles. No keeps them apart. Sea tiles can always touch. Drag to move the map and use + to zoom.</p><p>'+(knight?'Cities & Knights uses the same terrain. Place a settlement in round one and a city in round two. Use the barbarian track on the lower right edge and leave the robber off the board until the first attack.':'Place one settlement in each starting round. '+(sea?'Start the robber beside the right edge.':'Place the robber on a desert if present.'))+'</p>'+(sea?'<p>Two gold fields are included. The fixed edges stay the same size. Each insert pair adds one or two hexes to every row. Changing frames generates a fresh board with matching terrain and tokens. Save your current map first to keep it.</p><p>Rows from top to bottom · '+preset()[0].join(' – ')+'.  '+(knight?'Start the pirate on the last space of the barbarian track until the first attack.':'Start the pirate at the left edge.')+' Ships can replace coastal starting roads. Place the loose harbor pieces along the marked shores. Generate a new map to shuffle them. Gold fields never receive red tokens.</p>':'<p>Use the printed side of the frame. Match the ships and their piers to the coast.</p>')+(sea&&knight?'<p>With both expansions, small islands can make barbarian defense harder. Consider grouping more land together.</p>':'')+(big?'<p>Use the 5–6 player extensions for the selected sets.</p>':'')+'<p>Edit terrain or numbers under Board options. Custom counts can require extra pieces. Saved maps live in this browser.</p><small>Unofficial setup tool. Independent fan project. Terrain, sea, harbor and barbarian track artwork © CATAN GmbH and CATAN Studio.</small>')}
$('#notes').onclick=$('#help').onclick=guide
function edit(mode){
let [t,n]=currentCounts(),p=ports
const desertText=t[5]===2?'two deserts':'one desert'
const fixedSea=fixedSeaCount()
const note=correctFixedTiles(tiles)?'':'<p>This saved map uses older counts. The editor shows the new defaults.</p>'
function fields(a,labels,key){return a.map((v,i)=>!sea&&key==='t'&&i>=6?'':'<label class="row">'+labels[i]+'<input type="number" '+(key==='t'&&(i===5||i===7||(i===6&&fixedSea))?'readonly':'')+' min="0" max="63" value="'+v+'" data-key="'+key+'" data-index="'+i+'"></label>').join('')}
show(['Terrain tiles','Number tokens','Harbors'][mode],mode===2?'<p>Choose how many trading ports to place along the coast. Set to zero to hide them.</p><label class="row">Harbors<input id="count" type="number" min="0" max="'+preset()[3]+'" value="'+p+'"></label>':note+'<p>This board uses '+desertText+'. Each producing hex needs one token.'+(sea?' Gold never gets a 6 or 8.':'')+' <b>Apply and generate</b> uses your edits. <b>Generate map</b> shuffles the default counts.</p>'+[fields(t,names,'t'),fields(n,nums,'n')][mode]+'<details><summary style="padding:14px 0;cursor:pointer">Edit '+(mode?'terrain tiles':'number tokens')+'</summary>'+[fields(n,nums,'n'),fields(t,names,'t')][mode]+'</details>')
body.insertAdjacentHTML('beforeend','<p id="totals"></p><div class="err" role="alert"></div><button id="restore">Restore default counts</button><button class="primary" id="apply">Apply and generate</button>')
function update(){
if(mode===2)p=Number($('#count').value)
else{body.querySelectorAll('input').forEach(e=>(e.dataset.key==='t'?t:n)[e.dataset.index]=Number(e.value));$('#totals').textContent=sum(t)+' / '+sum(preset()[0])+' hexes · '+sum(n)+' / '+(sum(t)-t[5]-t[6])+' tokens'}
}
body.oninput=update;update()
$('#restore').onclick=()=>{
 if(mode===2)$('#count').value=preset()[3]
 else{
  const [terrain,discs]=randomCounts()
  body.querySelectorAll('input').forEach(e=>e.value=(e.dataset.key==='t'?terrain:discs)[e.dataset.index])
 }
 update()
}
$('#apply').onclick=()=>{
update();let error=$('.err')
if([...body.querySelectorAll('input')].some(e=>!e.value||!e.validity.valid)){error.textContent='Use whole numbers within the allowed range.';return}
if(!correctFixedTiles(t)){error.textContent='Restore the fixed tile counts for this board.';return}
if(!sum(n)){error.textContent='Include at least one producing tile and a number token.';return}
if(sum(t)!==sum(preset()[0])||sum(n)!==requiredTokens(t)){error.textContent='Match both totals above. Expand the other list to adjust its counts.';return}
if(!generateWith(t,n,p)){error.textContent=ruleError;return}
dialog.close()
}}
;['tiles','numbers','ports'].forEach((k,i)=>$('#'+k).onclick=()=>edit(i))
dialog.onclose=()=>body.oninput=null
let library=JSON.parse(localStorage.getItem('hexhaven')||'[]')
function persist(){try{localStorage.setItem('hexhaven',JSON.stringify(library));return true}catch{return false}}
$('#save').onclick=()=>{
show('Save map','<form><input aria-label="Map name" type="text" required maxlength="50" value="'+(sea?'Seafarers '+board.length:'Island')+' '+(library.length+1)+'"><button class="primary">Save map</button></form>')
$('form').onsubmit=e=>{e.preventDefault();library.unshift(structuredClone({name:$('form input').value,sea,big,knight,tiles,tokens,ports,board,harbors,frameMode,rules}));dialog.close();if(persist())toast('Map saved');else{library.shift();toast('Storage full')}}
}
$('#saved').onclick=()=>{
show('Saved maps',library.length?'':'<p>No saved maps yet. Choose Save map to keep a layout in this browser.</p>')
library.forEach((item,i)=>{let row=document.createElement('div');row.className='row';row.innerHTML='<span style="overflow-wrap:anywhere"></span><button>Open</button><button>Delete</button>';row.firstChild.textContent=item.name;row.children[1].onclick=()=>{({sea,big,knight,tiles,tokens,ports,board,harbors}=structuredClone(item));
// Older base maps had floating labels. Apply the printed panel layout to
// the opened copy, keeping the original save and the chosen port count.
if(!sea&&harbors.some(h=>!h.slot))harbors=coastSlots(board,ports)
// Earlier saves used the same row widths for every selector value.
rules={...standardRules,...item.rules}
frameMode=sea?['Small','Large','Both'].find(mode=>sum(preset(big,mode)[0])===board.length)||'Large':item.frameMode||'Large'
dialog.close();fit();render()
if(!correctFixedTiles(tiles))toast('Saved layout preserved. New maps use the updated tile counts.')
};row.lastChild.onclick=()=>{if(confirm('Delete this saved map?')){library.splice(i,1);persist();row.remove()}};body.append(row)})
}
$('#download').onclick=()=>{
let svg=map.cloneNode(true),[a,b,w,h]=bounds(true),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),img=new Image()
svg.setAttribute('viewBox',[a,b,w,h].join(' '));svg.setAttribute('width',canvas.width=w*3);svg.setAttribute('height',canvas.height=h*3)
img.onload=()=>{ctx.fillStyle='#1a5868';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);let link=document.createElement('a');link.download='Hexhaven.png';link.href=canvas.toDataURL();link.click()}
img.onerror=()=>toast('Download unavailable')
img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))}
defaults()
