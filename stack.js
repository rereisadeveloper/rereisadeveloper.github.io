(function(root){
function createStack(total){var stacked=[];return{
 total:total,
 stack:function(id){if(stacked.indexOf(id)>-1||stacked.length>=total)return false;stacked.push(id);return true;},
 reset:function(){stacked=[];},
 count:function(){return stacked.length;},
 isComplete:function(){return stacked.length===total;},
 list:function(){return stacked.slice();}
};}
if(typeof module!=='undefined'&&module.exports){module.exports={createStack:createStack};}
if(typeof document==='undefined')return;
document.addEventListener('DOMContentLoaded',function(){
 var tray=document.getElementById('block-tray'),tower=document.getElementById('block-tower'),
 count=document.getElementById('stack-count'),msg=document.getElementById('stack-msg'),
 reset=document.getElementById('stack-reset'),bar=document.getElementById('stack-bar');
 if(!tray||!tower)return;
 var blocks=[].slice.call(tray.querySelectorAll('.mc-block'));
 var state=createStack(blocks.length);
 function render(){count.textContent=state.count()+' / '+state.total+' blocks stacked';
  bar.style.width=(state.count()/state.total*100)+'%';
  if(state.isComplete()){msg.hidden=false;msg.textContent='Everything you need to be a Cybersecurity Intern.';tower.classList.add('complete');}
  else{msg.hidden=true;tower.classList.remove('complete');}}
 blocks.forEach(function(b){b.addEventListener('click',function(){
   if(!state.stack(b.dataset.block))return;
   var clone=b.cloneNode(true);clone.classList.add('stacked');clone.removeAttribute('id');
   clone.disabled=true;clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;
   tower.appendChild(clone);b.disabled=true;b.classList.add('placed');render();
 });});
 reset.addEventListener('click',function(){state.reset();tower.innerHTML='';
  blocks.forEach(function(b){b.disabled=false;b.classList.remove('placed');});render();});
 render();
});
})(this);
