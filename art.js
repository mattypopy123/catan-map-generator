// Original vector landscapes for the GitHub edition.
const art=[
['#23644a','#114333','#519461','<path d="M0 -13L9 1H5L12 10H-12L-5 1H-9Z"/><path d="M0 -13L0 10H-12L-5 1H-9Z" fill="#84c587"/>'],
['#91c758','#599b40','#c6e681','<path d="M-9 4Q-5 -4 0 4Q3 -8 8 -6Q3 -1 4 6Z"/>'],
['#f3ba43','#bb7727','#ffe083','<path stroke="#975517" stroke-width="2" d="M0 10V-7"/><path d="M0 5Q-9 4 -7 -2Q0 -1 0 5M0 0Q-9 -2 -6 -8Q0 -6 0 0M0 4Q0 -4 7 -4Q7 1 0 4M0 -2Q-3 -10 1 -12Q6 -7 0 -2"/>'],
['#d67344','#9f432f','#ef9562','<path d="M-14 6L-6 -6L5 -9L14 6Z"/><path d="M-14 6L-6 -6L5 -9L0 4Z" fill="#ffb37e"/>'],
['#83929b','#495663','#c9d6d9','<path d="M-16 12L0 -14L17 12Z"/><path fill="#edf2f4" d="M-8 -1L0 -14L9 0L3 -3L0 1L-4 -4Z"/>'],
['#e3ad68','#bf8649','#ffe0a0','<path d="M-22 6Q-4 -9 10 0L21 5Q1 1 -22 6"/>'],
['#278eba','#67c6de','#97ddea','<path fill="none" stroke="#a0ecff" stroke-width="2" d="M-12 0q6 6 12 0q6 6 12 0"/>'],
['#bb8a16','#fdd03b','#fff49c','<path d="M0 -11L9 0L0 10L-9 0Z"/><path d="M0 -11L0 10L-9 0Z" fill="#fff3a6"/>']
].map(([bg,dark,light,shape])=>{
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" preserveAspectRatio="none"><rect width="160" height="160" fill="'+bg+'"/>'
 for(let y=0;y<9;y++)for(let x=0;x<7;x++)svg+='<g transform="translate('+(x*28+(y%2)*14)+' '+(y*20)+')" fill="'+((x+y*2)%3?dark:light)+'">'+shape+'</g>'
 return 'data:image/svg+xml;base64,'+btoa(svg+'</svg>')
})
