(function(){var k='rf-theme';function get(){try{return localStorage.getItem(k)||'dark'}catch(e){return 'dark'}}
function apply(t){document.documentElement.dataset.theme=t;document.querySelectorAll('[data-theme-toggle]').forEach(function(b){b.setAttribute('aria-pressed',t==='light');b.querySelector('.theme-label').textContent=t==='light'?'Dark':'Light';});}
window.__rfTheme={get:get,apply:apply};
document.addEventListener('DOMContentLoaded',function(){apply(get());
document.querySelectorAll('[data-theme-toggle]').forEach(function(b){b.addEventListener('click',function(){var t=get()==='light'?'dark':'light';try{localStorage.setItem(k,t)}catch(e){}apply(t);});});});
})();
