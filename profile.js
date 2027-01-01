/* Настройки чата — общий модуль amoore id: те же разделы и вид, что на остальных сайтах. */
window.amooreProfile=function(sb){
 var host=document.getElementById('profile'),key=(document.querySelector('meta[name=amoore-vapid-public-key]')||{}).content;
 /* Уведомления чата в том виде, в каком их ждёт общий раздел «Уведомления». */
 function sub(){return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()})}
 window.amoorePush=window.amoorePush||{
  configured:function(){return !!key},
  supported:function(){return 'PushManager'in window&&'serviceWorker'in navigator&&'Notification'in window},
  isSubscribed:function(){return sub().then(function(s){return !!s})},
  enable:async function(){if(await Notification.requestPermission()!=='granted')throw new Error('Уведомления запрещены в настройках устройства.');
   var raw=atob(key.replace(/-/g,'+').replace(/_/g,'/')),reg=await navigator.serviceWorker.ready;
   var j=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,function(c){return c.charCodeAt(0)})})).toJSON();
   await sb.from('push_subscriptions').delete().eq('endpoint',j.endpoint);
   var r=await sb.from('push_subscriptions').insert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,user_agent:navigator.userAgent.slice(0,300)});if(r.error)throw r.error},
  disable:async function(){var s=await sub();if(!s)return;await sb.from('push_subscriptions').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}
 };
 window.amooreID.init({sb:sb,site:'amoore-chat'});
 return function(tab){return window.amooreID.renderProfile(host,tab==='rewards'?'points':tab||'')};
};
