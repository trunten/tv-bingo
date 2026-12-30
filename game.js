const $=s=>document.querySelector(s), main=$('main');
// Keep the unscaled 1920x1080 board inside a clipped, safe-area-sized frame.
// iOS can send resize before the standalone window finishes rotating.
(function () {
 const stage = $('#stage');
 let frame, retry;
 function fit() {
  const width = stage ? stage.clientWidth : innerWidth;
  const height = stage ? stage.clientHeight : innerHeight;
  if (!width || !height) return;
  const scale = Math.min(width / 1920, height / 1080);
  const center = stage ? 'translate(-50%, -50%)' :
   'translate(' + (width - 1920 * scale) / 2 + 'px,' + (height - 1080 * scale) / 2 + 'px)';
  main.style.transform = center + ' scale(' + scale + ')';
 }
 function settle() {
  cancelAnimationFrame(frame);
  clearTimeout(retry);
  frame = requestAnimationFrame(fit);
  retry = setTimeout(fit, 500);
 }
 if (stage && window.ResizeObserver) new ResizeObserver(fit).observe(stage);
 for (const event of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(event, settle);
 if (window.visualViewport) window.visualViewport.addEventListener('resize', settle);
 document.addEventListener('visibilitychange', settle);
 fit();
 settle();
})();
for(let i=0;i<56;i++)$('#stars').innerHTML+='<i style="opacity:.55;left:'+((i*269)%1920)+'px;top:'+(150+i*193%769)+'px;font-size:'+(12+i%5*9)+'px">'+(i%3?'✦':'•')+'</i>';
for(let n=1;n<=90;n++)$('#board').innerHTML+='<div>'+n+'</div>';
let opt={host:0,auto:true,delay:4,music:true,tune:playlist[0].id};
try{Object.assign(opt,JSON.parse(localStorage.buddies))}catch(e){}
if(!playlist.some(t=>t.id===opt.tune))opt.tune=playlist[0].id;
function selectedTune(){return playlist.find(t=>t.id===opt.tune)}
function cycleTune(step){
 const index=playlist.indexOf(selectedTune());
 opt.tune=playlist[(index+step+playlist.length)%playlist.length].id;
 opt.music=true;
}
let historyList=[],bag=[],running=false,phase='play',panel='',focusId='go',timer,voice=null,busy=false,token=0;
let ctx,gain,track,activeTune=null,requestId=0,soundError=false;
function init(){
 try{
 if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}
 ctx.resume();
 }catch(e){soundError=true}
}
function decode(key){return decodeAudio(clips[key])}
function decodeAudio(encoded){
 const raw=atob(encoded),a=new Uint8Array(raw.length);
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);
 return ctx.decodeAudioData(a.buffer)
}
function music(){
 if(!ctx)return;
 gain.gain.setTargetAtTime(opt.music&&!document.hidden?(busy ? .065 : .19):0,ctx.currentTime,.12);
 const tune=selectedTune();
 if(!opt.music||document.hidden||activeTune===tune.id)return;
 activeTune=tune.id;
 const id=++requestId;
 Promise.resolve().then(()=>decodeAudio(tune.data||clips[tune.clip])).then(buffer=>{
  if(id!==requestId)return;
  const source=ctx.createBufferSource(),level=ctx.createGain(),now=ctx.currentTime;
  source.buffer=buffer;
  source.loop=true;
  source.connect(level);
  level.connect(gain);
  source.level=level;
  source.onended=()=>{source.disconnect();level.disconnect()};
  level.gain.setValueAtTime(0,now);
  level.gain.linearRampToValueAtTime(1,now+.14);
  source.start();
  if(track){
   const old=track.level.gain;
   old.cancelScheduledValues(now);
   old.setTargetAtTime(0,now,.035);
   track.stop(now+.18);
  }
  track=source;
 }).catch(()=>{
  if(id!==requestId)return;
  activeTune=null;opt.music=false;music();render()
 })
}
let opening=false,openingTimer;
function stopVoice(){
 clearTimeout(openingTimer);opening=false;
 token++;if(voice){voice.onended=null;voice.stop();voice=null}
 busy=false;$('#fox').className='';music()
}
function speak(n){
 stopVoice();opening=n==='intro';let id=token;busy=true;music();$('#fox').className='talk';
 function done(){
  if(token!==id)return;
  voice=null;$('#fox').className='';
  if(opening){
   // Keep the music low and the first ball hidden during the beat after the welcome.
   openingTimer=setTimeout(()=>{
    if(token!==id)return;
    opening=false;busy=false;draw()
   },soundError?0:420);
   return
  }
  busy=false;music();render();schedule()
 }
 Promise.resolve().then(()=>decode(opt.host+'-'+n)).then(b=>{
 if(id!==token)return;
 voice=ctx.createBufferSource();voice.buffer=b;voice.connect(ctx.destination);voice.onended=done;voice.start()
 }).catch(()=>{soundError=true;done()})
}
function pause(){
 clearTimeout(timer);running=false;
 if(opening)stopVoice()
}
function schedule(){
 clearTimeout(timer);
 if(running&&!busy&&bag.length&&phase==='play'&&!panel)timer=setTimeout(draw,opt.delay*1000)
}
function reset(){
 pause();stopVoice();phase='play';historyList=[];bag=Array.from({length:90},(_,i)=>i+1);
 for(let i=89;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 focusId='go';panel='';render()
}
function draw(){
 if(!bag.length||busy||panel||phase!=='play')return;
 let n=bag.pop();historyList.push(n);if(!bag.length){pause();focusId='claim'}
 speak(n);render();let ball=$('#orb');ball.className='';void ball.offsetWidth;ball.className='pop'
}
const btn=(id,name,style='',disabled=false)=>'<button id="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+name+'</button>';
const ticketLink='<a class="ticketLink" href="https://trunten.github.io/tv-bingo/card/" target="_blank" rel="noopener noreferrer"><img src="ticket-qr.png" alt="QR code for a bingo ticket"><span><b>Get a ticket</b>Scan or tap to play</span></a>';
$('#join').innerHTML=ticketLink;
function render(){
 let h=historyList,l=h.length,n=h[l-1],won=phase==='won',check=phase==='check';
 $('#status').innerHTML='<b>'+l+' / 90 called</b>'+(soundError?'Audio unavailable':won?'Winner!':check?'Check the ticket':!bag.length?'All called':opt.auto?(running?'Auto • '+opt.delay+'s':l?'Paused':'Auto • '+opt.delay+'s'):'Manual');
 const ready=!l&&!opening;
 $('#join').hidden=!ready;
 $('#call').hidden=ready;
 $('#trail').hidden=ready;
 $('#top').innerHTML=btn('tickets','Tickets')+btn('music','♫ Music '+(opt.music?'on':'off'))+btn('settings','Settings');
 $('#fox').style.backgroundPosition=opt.host?'right center':'left center';
 $('#num').textContent=n||'?';
 $('#call').textContent=won?'Bingo! Well done!':check?'Got a winner?':n?calls[n]:opening?'Eyes down, look in!':'Ready to play?';
 $('#recent').innerHTML=Array.from({length:5},(_,i)=>'<div class="'+(h[l-2-i]?'old':'')+'">'+(h[l-2-i]||'')+'</div>').join('');
 Array.from($('#board').children).forEach((el,i)=>el.className=i+1===n?'last':h.includes(i+1)?'hit':'');
 $('footer').innerHTML=won?btn('new','Play again','gold'):check?btn('cancel','Keep playing')+btn('win','Confirm bingo!','pink'):
 btn('go',opening?(opt.auto?'Pause':'Eyes down…'):!l?'Start game':!bag.length?'All called':opt.auto?(running?'Pause':'Resume'):'Next number','gold',!bag.length)+btn('repeat','Repeat','',!l)+btn('claim','Bingo!','pink',!l)+btn('mode',opt.auto?'Auto • '+opt.delay+'s':'Manual');
 let box='';
 if(panel==='tickets')box=ticketLink+btn('close','Done','gold');
 if(panel==='settings')box='<h2>Game settings</h2>'+btn('host','Caller • '+(opt.host?'Freddie (British male)':'Fifi (British female)'))+btn('auto','Play • '+(opt.auto?'Automatic':'Manual'))+btn('delay','After each call • '+opt.delay+' seconds')+btn('song','Music • '+(opt.music?'On':'Off'))+btn('tune','')+(l?btn('restart','New game'):'')+btn('close','Done','gold');
 if(panel==='restart'||panel==='exit')box='<h2>'+(panel==='exit'?'Exit Bingo Buddies?':'Start a new game?')+'</h2>'+(l&&!won?'This will end your round.':'')+btn('stay','Go back','gold')+btn('yes',panel==='exit'?'Exit':'New game');
 $('#shade').innerHTML=box?'<article>'+box+'</article>':'';
 if(panel==='settings'){
  const index=playlist.indexOf(selectedTune());
  $('#tune').textContent='‹   '+selectedTune().title+'   ·   '+(index+1)+' / '+playlist.length+'   ›';
 }
 if(!available().some(b=>b.id===focusId))focusId=available()[0].id;
 highlight()
}
function available(){return Array.from(document.querySelectorAll((panel?'article ':'')+'button:enabled'))}
function highlight(){document.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.id===focusId))}
function closePanel(){panel='';focusId=phase==='won'?'new':phase==='check'?'cancel':bag.length?'go':'claim'}
function action(id,step=1){
 init();focusId=id;
 switch(id){
 case 'go':
 if(opening){if(opt.auto)pause();break}
 if(!historyList.length&&!busy){running=opt.auto;speak('intro')}
 else if(opt.auto){if(running)pause();else{running=true;schedule()}}
 else if(!busy)draw();break;
 case 'repeat':clearTimeout(timer);speak(historyList[historyList.length-1]);if(bag.length)focusId='go';break;
 case 'claim':pause();stopVoice();phase='check';focusId='cancel';break;
 case 'cancel':phase='play';closePanel();break;
 case 'win':phase='won';focusId='new';speak(0);celebrate();break;
 case 'new':reset();break;
 case 'mode':case 'auto':pause();opt.auto=!opt.auto;if(!panel)focusId='go';break;
 case 'tickets':pause();panel='tickets';focusId='close';break;
 case 'settings':pause();panel='settings';focusId='host';break;
 case 'music':case 'song':opt.music=!opt.music;break;
 case 'tune':cycleTune(step);break;
 case 'host':opt.host=1-opt.host;speak(historyList[historyList.length-1]||1);break;
 case 'delay':opt.delay=({2:4,4:6,6:8,8:2})[opt.delay];break;
 case 'restart':case 'exit':pause();panel=id;focusId='stay';break;
 case 'close':case 'stay':if(!historyList.length||panel==='settings')stopVoice();closePanel();break;
 case 'yes':if(panel==='exit'){if(window.tizen)tizen.application.getCurrentApplication().exit();else reset()}else reset()
 }
 try{localStorage.buddies=JSON.stringify(opt)}catch(e){}
 music();render()
}
function celebrate(){
 for(let i=0;i<70;i++){let el=document.createElement('i');el.className='rain';el.textContent=i%2?'★':'♦';el.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()+'s;color:'+['#ffde51','#74ffe2','#ff6cb9'][i%3];main.appendChild(el);setTimeout(()=>el.remove(),4000)}
}
main.onclick=e=>{if(available().includes(e.target))action(e.target.id,e.target.id==="tune"&&e.offsetX<e.target.clientWidth*.25?-1:1)};
onkeydown=e=>{
 if(e.target.closest && e.target.closest('.ticketLink') && e.key==='Enter')return;
 if(document.getElementById('splash')){e.preventDefault();dismissSplash();return}
 let k=e.keyCode;
 if(![13,32,37,38,39,40,8,27,10009].includes(k))return;
 e.preventDefault();
 if([8,27,10009].includes(k)){if(!e.repeat)action(panel?'close':phase==='check'?'cancel':running?'go':'exit');return}
 if(k===13||k===32){if(!e.repeat)action(focusId);return}
 if(focusId==='tune'&&(k===37||k===39)){if(!e.repeat)action('tune',k===37?-1:1);return}
 let a=available(),current=document.getElementById(focusId);
 if(!panel){
 let row=current.parentNode;
 if(k===38||k===40){focusId=row.tagName==='NAV'?$('footer button:enabled').id:'music';highlight();return}
 a=a.filter(b=>b.parentNode===row)
 }
 focusId=a[(a.indexOf(current)+(k===37||k===38?-1:1)+a.length)%a.length].id;highlight()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopVoice();render()}music()});
reset()

function dismissSplash(){
 const splash=document.getElementById('splash');
 if(!splash||splash.classList.contains('fade'))return;
 splash.classList.add('fade');
 setTimeout(()=>splash.remove(),320)
}
$('#splash').onclick=dismissSplash;
setTimeout(dismissSplash,Math.max(0,2000-(performance.now()-splashStart)));
