const statusEl = document.getElementById('offline-status');
if ('serviceWorker' in navigator) {

 (async () => {
 try {
 await navigator.serviceWorker.register('/inspiration-offline.js',{scope:'/inspiration/'});
 await navigator.serviceWorker.register('/reserve-collection/sw.js');
 const reg = await navigator.serviceWorker.ready;
 const channel = new MessageChannel();
 channel.port1.onmessage = ({data}) => { statusEl.hidden = !!data.ok; statusEl.textContent = data.ok ? '' : 'Offline download incomplete. Reconnect and reload to retry.'; };
 reg.active.postMessage({type:'prepare'}, [channel.port2]);
 } catch(e) { statusEl.hidden = false; statusEl.textContent = 'Offline setup unavailable. Reconnect and reload to retry.'; }
 })();
}
