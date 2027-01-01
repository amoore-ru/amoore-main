(function(){
var $=function(s){return document.querySelector(s)},sb=supabase.createClient('https://wogouiecoigzmxqccnsk.supabase.co','sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q',{auth:{storageKey:'amoore-id-amoore-chat',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
var API=$('meta[name=amoore-api]').content,feed=$('#feed'),ta=$('textarea'),go=$('#go'),ctl=null,uid=null;
setTimeout(function(){$('#splash').remove()},1400);
function theme(t,keep){document.documentElement.dataset.theme=t;if(!keep)localStorage.setItem('theme',t)}
theme(localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),true);
$('#theme').onclick=function(){theme(document.documentElement.dataset.theme==='dark'?'light':'dark')};
function el(tag,cls,text,parent){var e=document.createElement(tag);e.className=cls;e.textContent=text;(parent||feed).appendChild(e);return e}
function day(date){var d=new Date(date||Date.now()),k=d.toDateString(),n=new Date();if(feed.querySelector('.day[data-d="'+k+'"]'))return;var t=d.toDateString()===n.toDateString();n.setDate(n.getDate()-1);el('div','day',t?'Сегодня':k===n.toDateString()?'Вчера':d.toLocaleDateString('ru',{day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})).dataset.d=k}
function bubble(role,text,date){day(date);var b=el('div','m '+role,text);el('small','',new Date(date||Date.now()).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}),b);if(role==='assistant'&&text)rich(b);return b}
/* **жирный** и `код` без innerHTML; нажатие на ответ копирует его */
function rich(b){var t=b.firstChild;if(!t||t.nodeType!==3)return;var f=document.createDocumentFragment();t.data.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).forEach(function(p){var m=p.match(/^\*\*(.+)\*\*$/),c=p.match(/^`(.+)`$/),n=m?document.createElement('b'):c?document.createElement('code'):null;if(n){n.textContent=(m||c)[1];f.appendChild(n)}else if(p)f.appendChild(document.createTextNode(p))});var raw=t.data;b.replaceChild(f,t);b.title='Нажмите, чтобы скопировать';b.onclick=function(){if(String(getSelection()))return;navigator.clipboard&&navigator.clipboard.writeText(raw).then(function(){b.classList.add('copied');setTimeout(function(){b.classList.remove('copied')},900)},function(){})}}
function actions(q,raw,ans){ans._q=q;if(near())bottom()}
function near(){return feed.scrollHeight-feed.scrollTop-feed.clientHeight<90}
function bottom(){feed.scrollTop=feed.scrollHeight;$('#down').hidden=true}
$('#down').onclick=bottom;feed.onscroll=function(){if(near())$('#down').hidden=true};
function chips(){el('div','hello','Привет! Я amoore. С чего начнём?');['Кто ты?','Что умеешь?','Расскажи о amoore ecosystem'].forEach(function(q){el('button','chip',q).onclick=function(){send(q)}})}
function busy(on){$('#status').textContent=on?'печатает…':'онлайн';go.classList.toggle('stop',on);go.setAttribute('aria-label',on?'Остановить':'Отправить')}
async function send(text,again){
 if(ctl||!text.trim())return;
 if(!uid){$('#app').hidden=true;$('#auth').hidden=false;return}
 feed.querySelectorAll('.chip,.retry,.acts,.hello').forEach(function(x){x.remove()});
 if(!again)bubble('user',text).classList.add('new');var wait=el('div','m new dots','');wait.setAttribute('aria-label','amoore печатает');for(var k=0;k<3;k++)el('i','','',wait);bottom();
 ctl=new AbortController();busy(true);
 var t=null,ans=null;
 try{
  var s=(await sb.auth.getSession()).data.session;
  var r=await fetch(API+'/api/v1/chat?stream=true',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json',authorization:'Bearer '+s.access_token},body:JSON.stringify({message:text})});
  if(!r.ok)throw new Error(r.status);
  var rd=r.body.getReader(),dec=new TextDecoder(),buf='',done=false;
  while(!done){
   var x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});
   var ev=buf.split('\n\n');buf=ev.pop();
   ev.forEach(function(line){if(line.indexOf('data:')!==0)return;var d=line.slice(5).trim();if(d==='[DONE]'){done=true;return}
    var stick=near();if(!t){wait.remove();var b=bubble('assistant','');b.classList.add('new');t=document.createTextNode('');b.prepend(t);ans=b}
    t.data+=JSON.parse(d).t;if(stick)bottom();else $('#down').hidden=false});
  }
  if(!done)throw new Error('cut');
  if(ans){var raw=t.data;rich(ans);actions(text,raw,ans)}
 }catch(e){wait.remove();if(e.name==='AbortError'){if(t)t.data+=' (остановлено)'}else{el('button','retry','Ответ не получен. Повторить').onclick=function(){me.remove();if(ans)ans.remove();send(text)};bottom()}}
 ctl=null;busy(false);
}
$('#send').onsubmit=function(e){e.preventDefault();if(ctl){ctl.abort();return}var v=ta.value;ta.value='';ta.style.height='';send(v)};
$('#go').addEventListener('mousedown',function(e){e.preventDefault()});
ta.oninput=function(){var stick=near();setTimeout(function(){if(stick)bottom()});ta.style.height='';ta.style.height=ta.scrollHeight+'px'};
ta.onkeydown=function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('#send').requestSubmit()}};
async function news(){var box=$('#news');box.textContent='';for(var i=0;i<4;i++)el('div','skel','',box);
 var r=await sb.from('news').select('*').eq('is_published',true).order('published_at',{ascending:false}).limit(30);box.textContent='';
 (r.data||[]).forEach(function(n){var c=el('button','card news','',box),date=new Date(n.display_date||n.published_at).toLocaleDateString('ru'),cover=el('span','cover','amoore',c);
  if(/^https:/.test(n.image_url||'')){cover.textContent='';var im=el('img','','',cover);im.src=n.image_url;im.alt=''}
  el('b','',n.title,c);el('small','',date+' · amoore',c);
  c.onclick=function(){var d=$('#story');d.querySelector('h2').textContent=n.title;d.querySelector('small').textContent=date;d.querySelector('p').textContent=n.body||'';d.showModal()}});
 if(!box.children.length)el('p','card',r.error?'Новости не загрузились. Откройте вкладку ещё раз.':'Новостей пока нет',box)}
/* Админский режим: только после входа через «Для администраторов» и ответа current_admin(). */
var ADM='amoore-admin',adm=$('#adm'),am=adm.querySelector('form');
if(localStorage.getItem(ADM)){
 $('nav').insertAdjacentHTML('beforeend','<button data-tab="core" data-ico="dashboard" aria-label="Core">Core</button>');
 $('#profile').insertAdjacentHTML('afterend','<div id="core" class="page" hidden><iframe title="amoore core" allow="clipboard-write"></iframe></div>');
 sb.auth.getSession().then(async function(s){if(s.data.session){try{if(await isAdmin())return}catch(x){return}}dropAdmin()});
}
async function isAdmin(){var r=await sb.rpc('current_admin');if(r.error)throw r.error;return !!(r.data&&r.data.id)}
/* Core внутри приложения: тот же amoore id передаётся одноразовым SSO-токеном. */
var CORE='https://core.amoore.cc.cd';
async function openCore(){var f=$('#core iframe');if(f.src)return;var url=CORE+'/?embed=1';
 try{var r=await sb.rpc('sso_issue',{p_target:'dev'});if(!r.error&&r.data)url+='#sso='+r.data}catch(x){}
 if(!f.src)f.src=url}
addEventListener('message',function(e){if(e.origin===CORE&&e.data==='amoore:home')$('nav [data-tab=chat]').click()});
function dropAdmin(){localStorage.removeItem(ADM);location.reload()}
sb.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT'&&localStorage.getItem(ADM))dropAdmin()});
$('.adm').onclick=function(){am.reset();am.querySelector('p').textContent='';adm.showModal()};
adm.onclick=function(e){if(e.target===adm||e.target.value==='x')adm.close()};
am.onsubmit=async function(e){e.preventDefault();var msg=am.querySelector('p'),b=am.querySelector('.gold');msg.textContent='';b.disabled=true;
 try{var r=await sb.auth.signInWithPassword({email:am.email.value,password:am.pass.value});
  if(r.error)msg.textContent='Не удалось войти. Проверьте почту и пароль.';
  else if(await isAdmin()){localStorage.setItem(ADM,'1');location.reload()}
  else{adm.close();var t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent='Доступ только для команды';document.body.appendChild(t);setTimeout(function(){t.remove()},3500)}
 }catch(x){msg.textContent='Нет соединения. Повторите.'}b.disabled=false};
document.querySelectorAll('nav button').forEach(function(btn,i){btn.onclick=function(){var tab=btn.dataset.tab;document.querySelectorAll('nav button').forEach(function(x){x.removeAttribute('aria-current')});btn.setAttribute('aria-current','page');$('nav i').style.setProperty('--i',i);
 ['#feed','#send'].forEach(function(s){$(s).hidden=tab!=='chat'});$('#down').hidden=true;$('#news').hidden=tab!=='news';$('#profile').hidden=tab!=='profile';if($('#core')){$('#core').hidden=tab!=='core';document.body.classList.toggle('in-core',tab==='core');if(tab==='core')openCore()}if(tab==='news')news();if(tab==='profile')openProfile(wanted),wanted=''}});
$('#af').onsubmit=async function(e){e.preventDefault();var f=e.target,msg=$('#autherr');msg.textContent='';
 try{var r=await sb.auth.signInWithPassword({email:f.email.value,password:f.pass.value});if(r.error)msg.textContent='Не удалось войти. Проверьте почту и пароль.'}catch(x){msg.textContent='Нет соединения. Повторите.'}};
/* Регистрация и вход по коду из письма. */
var rf=$('#rf'),isNew=true,sentTo='',title=$('#auth h1');
function view(code,create){isNew=create;sentTo='';rf.reset();rf.hidden=!code;$('#login').hidden=code;rf.code.hidden=true;rf.email.readOnly=false;rf.querySelector('.gold').textContent='Получить код';$('#gologin').textContent=create?'Уже есть аккаунт? Войти':'Назад ко входу';$('#autherr').textContent='';title.textContent=!code?'Вход в amoore':create?'Добро пожаловать в amoore':'Вход по коду'}
$('#goreg').onclick=function(){view(true,true)};$('#bycode').onclick=function(){view(true,false)};$('#gologin').onclick=function(){view(false,true)};
rf.onsubmit=async function(e){e.preventDefault();var msg=$('#autherr'),go=rf.querySelector('.gold');msg.textContent='';go.disabled=true;
 try{if(!sentTo){var mail=rf.email.value,r=await sb.auth.signInWithOtp({email:mail,options:{shouldCreateUser:isNew}});
   if(r.error)msg.textContent='Не удалось отправить код. Проверьте почту и повторите позже.';
   else{sentTo=mail;rf.email.readOnly=true;rf.code.hidden=false;rf.code.focus();go.textContent=isNew?'Создать аккаунт':'Войти';msg.textContent='Код отправлен на почту.'}}
  else{var v=await sb.auth.verifyOtp({email:sentTo,token:rf.code.value.trim(),type:'email'});if(v.error)msg.textContent='Код не подошёл или устарел.';else view(false,true)}
 }catch(x){msg.textContent='Нет соединения. Повторите.'}go.disabled=false};
/* Вернулись из amoore ID без входа: показываем вход по почте. */
addEventListener('pageshow',async function(){
 if(!localStorage.getItem('sso-wait')||location.hash.indexOf('sso=')>-1)return;
 if((await sb.auth.getSession()).data.session)return;
 $('#af').hidden=false;$('#autherr').textContent='Не получилось через amoore ID? Войдите по почте.'});
document.querySelectorAll('.sso').forEach(function(b){b.onclick=function(){localStorage.setItem('sso-wait',Date.now());location.href='https://amoore.cc.cd/sso.html'}});
(async function(){
 var tok=new URLSearchParams(location.hash.slice(1)).get('sso');if(!tok)return;
 history.replaceState(null,'',location.pathname);
 var at=+localStorage.getItem('sso-wait');localStorage.removeItem('sso-wait');
 try{
  if(!at||Date.now()-at>600000)throw 0;
  var r=await fetch('https://wogouiecoigzmxqccnsk.supabase.co/functions/v1/sso-exchange',{method:'POST',headers:{'content-type':'application/json',apikey:'sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q'},body:JSON.stringify({token:tok,target:'app'})});
  if(!r.ok)throw 0;var d=await r.json();
  if((await sb.auth.verifyOtp({token_hash:d.token_hash,type:d.type})).error)throw 0;
 }catch(e){$('#af').hidden=false;$('#autherr').textContent='Ссылка входа устарела. Нажмите «Войти» ещё раз.'}
})();
var openProfile=window.amooreProfile(sb),wanted=location.hash.indexOf('#profile/')===0?location.hash.slice(9):'';
sb.auth.onAuthStateChange(function(_,s){setTimeout(async function(){
 $('#auth').hidden=!!s;$('#app').hidden=!s;var id=s&&s.user.id;if(id===uid)return;uid=id;feed.textContent='';if(!s)return;
 var r=await sb.from('chat_messages').select('role,content,created_at').order('created_at',{ascending:false}).limit(50);
 /* amoore пишет первой: свежие новости идут в ленту как её сообщения. */
 var all=(r.data||[]).slice(),had=all.length;try{var nw=await sb.from('news').select('*').eq('is_published',true).order('published_at',{ascending:false}).limit(3);(nw.data||[]).forEach(function(n){var d=new Date(n.published_at||n.created_at||Date.now());all.push({role:'assistant',created_at:new Date(Math.min(d,Date.now())).toISOString(),content:'📣 **'+n.title+'**\n'+(n.body||n.content||n.description||'')})})}catch(x){}
 all.sort(function(a,b){return new Date(a.created_at)-new Date(b.created_at)}).forEach(function(m){bubble(m.role,m.content,m.created_at)});if(!had)chips();bottom();if(wanted)$('nav [data-tab=profile]').click()})});
var dlg=$('#search'),q=dlg.querySelector('input'),list=dlg.querySelector('div');
[['Чат','chat'],['Новости','news'],['Профиль','profile'],['Настройки бота','#bot'],['Баллы','#rewards'],['Экосистема','https://amoore.cc.cd/'],['Студия','https://studio.amoore.cc.cd/']].forEach(function(x){
 el('button','',x[0],list).onclick=function(){dlg.close();if(x[1][0]==='h')return window.open(x[1],'_blank','noopener');var sec=x[1][0]==='#';if(sec)wanted=x[1].slice(1);$('nav [data-tab='+(sec?'profile':x[1])+']').click()}});
var people=el('div','people','',dlg),ptm;
function findPeople(){clearTimeout(ptm);people.textContent='';var v=q.value.trim().replace(/^@/,'');if(v.length<2)return;
 ptm=setTimeout(async function(){var r;try{r=await sb.rpc('search_profiles',{p_q:v})}catch(e){r={error:e}}
  if(q.value.trim().replace(/^@/,'')!==v)return;people.textContent='';
  if(r.error||!r.data||!r.data.length){el('p','',r.error?'Поиск людей сейчас недоступен':'Людей не найдено',people);return}
  r.data.forEach(function(x){el('button','',(x.display_name||x.username)+' · @'+x.username,people).onclick=function(){dlg.close();window.amooreID.openPerson(x.username)}})},250)}
q.oninput=function(){[].forEach.call(list.children,function(b){b.hidden=b.textContent.toLowerCase().indexOf(q.value.toLowerCase())<0});findPeople()};
dlg.addEventListener('touchmove',function(e){var box=e.target.closest&&e.target.closest('.people');if(!box||box.scrollHeight<=box.clientHeight)e.preventDefault()},{passive:false});
$('#find').onclick=function(){q.value='';q.oninput();dlg.showModal()};dlg.onclick=function(e){if(e.target===dlg)dlg.close()};
var story=$('#story');story.onclick=function(e){if(e.target===story||e.target.tagName==='BUTTON')story.close()};
var notes=$('#notes');notes.onclick=function(e){if(e.target===notes||e.target.textContent==='Закрыть')notes.close()};
$('#bell').onclick=async function(){var box=notes.querySelector('div');box.textContent='Загрузка…';notes.showModal();
 var a=await sb.from('notifications').select('id,title,body,link,created_at').order('created_at',{ascending:false}).limit(10),n=await sb.from('news').select('*').eq('is_published',true).order('published_at',{ascending:false}).limit(5);box.textContent='';
 (a.data||[]).forEach(function(x){el('button','note-item',x.title+(x.body?'\n'+x.body:''),box).onclick=function(){notes.close();sb.from('notifications').update({read_at:new Date().toISOString()}).eq('id',x.id).then(function(){});if(/^https:/.test(x.link||''))window.open(x.link,'_blank','noopener');else if(/^#(profile|news)/.test(x.link||'')){wanted=x.link.split('/')[1]||'';$('nav [data-tab='+x.link.slice(1).split('/')[0]+']').click()}}});
 (n.data||[]).forEach(function(x){el('button','note-item','Новость: '+x.title,box).onclick=function(){notes.close();$('nav [data-tab=news]').click();var d=$('#story');d.querySelector('h2').textContent=x.title;d.querySelector('small').textContent='';d.querySelector('p').textContent=x.body||'';d.showModal()}});
 if(!box.children.length)box.textContent='Пока тихо.'};
window.amooreBack=function(){if(notes.open){notes.close();return true}if(story.open){story.close();return true}if(dlg.open){dlg.close();return true}if($('#feed').hidden&&!$('#app').hidden){$('nav [data-tab=chat]').click();return true}return false};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
/* Меню по долгому нажатию на сообщение и ответ с цитатой. */
(function(){
var css=document.createElement('style');css.textContent='.m{-webkit-touch-callout:none}@media(pointer:coarse){.m{-webkit-user-select:none;user-select:none}}.lp{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.45);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);animation:lpf .35s ease both}.lp>*{position:absolute}.lp .m{margin:0;animation:lpu .45s cubic-bezier(.2,.8,.2,1) both;overflow:auto}.lp-menu{width:236px;border-radius:26px;background:rgba(44,44,46,.92);color:#fff;overflow:hidden;animation:lpu .45s cubic-bezier(.2,.8,.2,1) both}.lp-menu button{display:flex;gap:14px;align-items:center;width:100%;height:48px;padding:0 20px;border:0;background:none;color:inherit;font:inherit;text-align:left}.lp-menu svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.m .q,.rbar{border-left:3px solid #d4a94e;padding:2px 8px;border-radius:6px;background:rgba(127,127,127,.18);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.85em}.m .q{display:block;margin-bottom:4px;max-width:100%}.rbar{display:flex;align-items:center;gap:8px;margin:0 12px 6px;min-width:0}.rbar span{flex:1;overflow:hidden;text-overflow:ellipsis}.rbar button{border:0;background:none;color:inherit;font-size:20px;min-width:32px}@keyframes lpf{from{opacity:0}}@keyframes lpu{from{opacity:0;transform:scale(.94)}}';document.head.appendChild(css);
var reply='',bar,tm,sx,sy,ov;
var I={'Ответить':'M9 5 3 11l6 6M3 11h10c5 0 8 3 8 8','Копировать':'M9 9h11v12H9zM5 15H4V3h11v2','Ещё раз':'M20 11a8 8 0 1 0-2 6M20 4v7h-7','Удалить':'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6','Не нравится':'M7 3v11M7 14l4 7c2 0 2-2 1.500-6H19c1.500 0 2-1 2-2l-2-8c-.3-1-1-2-2-2H7H3v11h4'};
function text(m){var c=m.cloneNode(true);c.querySelectorAll('small,.q').forEach(function(x){x.remove()});return c.textContent.trim()}
function quote(t){reply=t.replace(/\s+/g,' ').slice(0,200);if(bar)bar.remove();bar=document.createElement('div');bar.className='rbar';var s=document.createElement('span'),x=document.createElement('button');s.textContent=reply;x.type='button';x.textContent='×';x.setAttribute('aria-label','Убрать ответ');x.onclick=clear;bar.append(s,x);var box=ta.closest('form')||ta.parentNode;box.parentNode.insertBefore(bar,box);ta.focus()}
function clear(){reply='';if(bar)bar.remove();bar=null}
function close(){if(ov)ov.remove();ov=null}
/* Без права на удаление база молча не удаляет ничего, поэтому проверяем, что строка действительно ушла. */
async function remove(m){if(!confirm('Удалить сообщение? Вернуть его будет нельзя.'))return;var st=document.getElementById('status');
 try{var f=await sb.from('chat_messages').select('id').eq('role','user').eq('content',m._raw).order('created_at',{ascending:false}).limit(20);if(f.error||!f.data.length)throw 0;
  var same=[].filter.call(feed.querySelectorAll('.m.user'),function(x){return x._raw===m._raw}),row=f.data[same.length-1-same.indexOf(m)];if(!row)throw 0;
  var r=await sb.from('chat_messages').delete().eq('id',row.id).select('id');if(r.error||!r.data.length)throw 0;m.remove();if(st)st.textContent='онлайн'
 }catch(e){if(st){st.textContent='не удалилось';setTimeout(function(){st.textContent='онлайн'},3000)}}}
function open(m){close();var r=m.getBoundingClientRect(),t=text(m),mine=m.classList.contains('user'),items=[['Ответить',function(){quote(t)}],['Копировать',function(){navigator.clipboard&&navigator.clipboard.writeText(t)}]];
 if(mine)items.push(['Удалить',function(){remove(m)}]);
 if(!mine){if(m._q&&m===[].slice.call(feed.querySelectorAll('.m.assistant')).pop())items.push(['Ещё раз',function(){var q=m._q;m.remove();send(q,1)}]);
  items.push(['Не нравится',function(){sb.from('chat_feedback').insert({reply:t.slice(0,8000)}).then(function(x){var s=document.getElementById('status');if(s)s.textContent=x.error?'не отправилось':'отмечено'})}])}
 ov=document.createElement('div');ov.className='lp';var c=m.cloneNode(true),menu=document.createElement('div'),H=items.length*48,h=Math.min(r.height,innerHeight-H-130),top=Math.max(60,Math.min(r.top,innerHeight-h-H-40));
 c.style.cssText='left:'+r.left+'px;top:'+top+'px;width:'+r.width+'px;max-height:'+h+'px';menu.className='lp-menu';menu.style.cssText='top:'+(top+h+8)+'px;'+(mine?'right:'+(innerWidth-r.right)+'px':'left:'+r.left+'px');
 items.forEach(function(i){var b=document.createElement('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+I[i[0]]+'"/></svg>';b.append(i[0]);b.onclick=function(){close();i[1]()};menu.append(b)});
 ov.append(c,menu);ov.onclick=function(e){if(e.target===ov)close()};document.body.append(ov);if(navigator.vibrate)navigator.vibrate(10)}
function stop(){clearTimeout(tm)}
feed.addEventListener('pointerdown',function(e){var m=e.target.closest('.m:not(.dots)');stop();if(!m||e.target.closest('a'))return;sx=e.clientX;sy=e.clientY;tm=setTimeout(function(){open(m)},450)});
feed.addEventListener('pointermove',function(e){if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()});
['pointerup','pointercancel','scroll'].forEach(function(n){feed.addEventListener(n,stop)});
feed.addEventListener('contextmenu',function(e){var m=e.target.closest('.m:not(.dots)');if(m){e.preventDefault();stop();open(m)}});
feed.addEventListener('click',function(e){if(e.target.closest('.m')&&!e.target.closest('a'))e.stopPropagation()},true);
addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var B=bubble;bubble=function(role,t,date){var q=role==='user'&&/^> (.*)\n\n([\s\S]*)$/.exec(t),b=B(role,q?q[2]:t,date);b._raw=t;if(q){var d=document.createElement('span');d.className='q';d.textContent=q[1];b.prepend(d)}return b};
var S=send;send=function(t,again){if(reply&&!again&&t.trim()){t='> '+reply+'\n\n'+t;clear()}return S(t,again)};
})();
/* Карточка amoore по нажатию на название в шапке. */
(function(){var st=document.getElementById('status');if(!st)return;var head=st.parentNode,d=document.createElement('dialog');d.className='am-card';
var k=document.createElement('style');k.textContent='.am-card{width:min(100vw - 24px,406px);border:0;border-radius:26px;padding:20px 16px;background:#000;color:#fff;text-align:center}.am-card::backdrop{background:rgba(0,0,0,.5);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.am-card h2{margin:8px 0 2px}.am-card p{margin:0;color:#8e8e93}.am-card .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0}.am-card .g>*,.am-card .o{display:flex;align-items:center;justify-content:center;margin:0;padding:14px 4px;border-radius:999px;border:0;background:#1c1c1e;color:inherit;font:inherit;font-size:14px;text-decoration:none}.am-card .o{background:#d4a94e;color:#000;font-weight:700;margin-bottom:8px}.am-card .o+button{width:100%;border:0;background:none;color:#8e8e93;font:inherit;padding:10px}';document.head.appendChild(k);
d.innerHTML='<h2>amoore</h2><p>ИИ-подруга · @asoave_bot</p><div class="g"><button data-a="find">Поиск</button><button data-a="news">Новости</button><a href="https://t.me/amoore_support" target="_blank" rel="noopener">Поддержка</a></div><a class="o" href="https://t.me/asoave_bot" target="_blank" rel="noopener">Открыть в Telegram</a><button>Закрыть</button>';document.body.appendChild(d);
head.style.cursor='pointer';head.onclick=function(){d.showModal()};
d.onclick=function(e){var b=e.target.closest('button');if(e.target===d||b){d.close();var a=b&&b.dataset.a,t=a&&document.querySelector(a==='find'?'#find':'nav [data-tab=news]');if(t)t.click()}}})();
})();

/* Приложение с экрана «Домой»: после клавиатуры iOS оставляет страницу сдвинутой — возвращаем на место. */
(function(){var vv=window.visualViewport,r=document.documentElement;
 function fit(){var kb=vv&&innerHeight-vv.height>120;if(kb)r.style.setProperty('--app-h',vv.height+'px');else r.style.removeProperty('--app-h');if(window.scrollX||window.scrollY)window.scrollTo(0,0)}
 if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
 addEventListener('focusout',function(){setTimeout(fit,60);setTimeout(fit,350)});addEventListener('orientationchange',function(){setTimeout(fit,350)});fit()})();
