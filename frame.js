let frameMode='Large'
const inserts={Small:[1],Large:[2],Both:[1,2]}
function insertWidths(extended,mode){
 // The 5–6 Seafarers box contributes one additional double piece per edge.
 return extended?[2,...inserts[mode]]:inserts[mode]
}
function frameGeometry(){
 // Units are hundredths of a tile width. Each corner is split at a tile tip.
 const wideEnd=800/3,shortEnd=200/3,side=wideEnd+shortEnd
 const widths=sea?insertWidths(big,frameMode):[]
 const T=(side+sum(widths)*100)/2
 const rise=side+(big&&!sea?100:0)
 const W=T+rise/2,Y=sea?50*Math.sqrt(3):0,H=Y+rise*Math.sqrt(3)/2
 const pts=[[-T,-H],[T,-H],[W,-Y],[W,Y],[T,H],[-T,H],[-W,Y],[-W,-Y]]
 const edges=[]
 for(let i=0;i<pts.length;i++){
  const [a,b]=pts[i],[c,d]=pts[(i+1)%8]
  if(a===c)continue // uninterrupted Seafarers end piece
  let cuts
  if(b===d&&sea){
   let pos=shortEnd
   cuts=[pos]
   for(let width of widths){pos+=width*100;cuts.push(pos)}
  }else if(sea)cuts=[i===1||i===5?wideEnd:shortEnd]
  else cuts=big&&b!==d?[wideEnd,wideEnd+100]:[wideEnd]
  edges.push({a,b,c,d,cuts,angle:Math.atan2(d-b,c-a)*180/Math.PI})
 }
 return {pts,edges,W,Y,H}
}
function border(){
 const {pts,edges}=frameGeometry()
 const shape=pts.map(p=>p.join(',')).join(' ')
 let out='<defs><linearGradient id="deep" x2="0" y2="1"><stop stop-color="#139ed3"/><stop offset=".55" stop-color="#067ab5"/><stop offset="1" stop-color="#005386"/></linearGradient><clipPath id="rim"><polygon points="'+shape+'"/></clipPath></defs><polygon points="'+shape+'" fill="url(#deep)" stroke="#003d62" stroke-width="5"/><polygon points="'+shape+'" fill="none" stroke="#74d8ed" stroke-width="1.6"/><g clip-path="url(#rim)">'
 for(const {a,b,c,d,cuts,angle} of edges){
  const length=Math.hypot(c-a,d-b)
  for(const pos of cuts){
   const f=pos/length
   out+='<path transform="translate('+(a+(c-a)*f)+' '+(b+(d-b)*f)+') rotate('+angle+')" d="M0 0v12c0 4 10 -5 10 5s-10 2 -10 6v80" fill="none" stroke="#004674" opacity=".65" stroke-width="1.6"/>'
  }
 }
 for(let pass of ['#90e3ed','#fff6d6','#d9b574'])for(let c of board)out+='<polygon points="'+poly+'" transform="translate('+c.x+' '+c.y+')" fill="#1093c3" stroke="'+pass+'" stroke-width="'+(pass==='#90e3ed'?21:pass==='#fff6d6'?15:10)+'"/>'
 return out+'</g>'
}
function track(){
 if(!knight)return ''
 const {W,Y}=frameGeometry()
 // The special piece follows the lower right slant of the board.
 const offset=sea?200/3:0
 let s='<g transform="translate('+W+' '+Y+') rotate(120) translate('+offset+' 0)"><title>BARBARIAN TRACK</title><path d="M-1 2L22 -33H245L267 2" fill="#067bb1" stroke="#73d4eb" stroke-width="2"/><path d="M22 -15H245" stroke="#b6f4ff" stroke-width="2" stroke-dasharray="3 3"/>'
 for(let i=0;i<=7;i++){
  const cx=245-i*32
  s+='<g transform="translate('+cx+' -15) rotate(-120)"><circle r="12" fill="'+(i===7?'#b04a32':'#004670')+'" stroke="#d8f8ff"/>'+(i===0||i===7&&sea?'<path fill="'+(i?'#202731':'#fff2cf')+'" d="M-10 3H10L6 8H-6ZM-1 1V-10L-8 1ZM1 1V-8L8 1Z"/>':'<text y="5" font-family="Georgia" font-size="15" fill="white">'+i+'</text>')+'</g>'
 }
 return s+'</g>'
}
