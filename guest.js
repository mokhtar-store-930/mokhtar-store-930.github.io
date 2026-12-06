/* Orvix temporary GUEST (no-login) mode. To switch off: set ON=false (or publish the login-restored build). */
(function(){
var ON=false;
window.MK_GUEST=ON?{on:true}:undefined;if(!ON)return;
try{if(/[?&]login=1\b/.test(location.search)||location.hash.indexOf('login')>=0)sessionStorage.setItem('mk_guest_skip','1')}catch(e){}
var P=location.pathname,role='manager';
if(/\/rep\.html$/.test(P))role='rep';
else if(/\/accountant\//.test(P))role='accountant';else if(/\/storekeeper\//.test(P))role='storekeeper';
else if(/\/cashier\//.test(P))role='cashier';else if(/\/orderclerk\//.test(P))role='orderclerk';
else if(/\/(admin)\//.test(P)||/\/admin\.html$/.test(P))role='admin';
else if(!/\/manager\//.test(P))return; /* customer store and unknown pages: nothing */
var EMAIL='guest-'+role+'@example.com',PASS='Guest@Orvix2026',tries=0,last=0;
function setv(el,v){var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
function btn(from){var c=from;for(var i=0;i<7&&c;i++){var b=c.querySelector&&c.querySelector('button[data-a="login"]');if(b)return b;c=c.parentElement}return null}
setInterval(function(){
 try{if(sessionStorage.getItem('mk_guest_skip'))return}catch(e){}
 var em=document.getElementById('a_email'),pw=document.getElementById('a_pass');
 if(!em||!pw||tries>=2||Date.now()-last<4000)return;
 var b=btn(pw);if(!b)return;
 tries++;last=Date.now();setv(em,EMAIL);setv(pw,PASS);setTimeout(function(){b.click()},80)
},500);
})();

