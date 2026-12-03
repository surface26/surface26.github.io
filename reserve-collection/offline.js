const statusEl = document.getElementById('offline-status');
if ('serviceWorker' in navigator) {
 statusEl.hidden = false; statusEl.textContent = 'Preparing offline collection…';
 (async () => {
 try {
 await navigator.serviceWorker.register('/reserve-collection/sw.js');
 const reg = await navigator.serviceWorker.ready;
 const channel = new MessageChannel();
 channel.port1.onmessage = ({data}) => { statusEl.textContent = data.ok ? 'Offline ready' : 'Offline download incomplete. Reconnect and reload to retry.'; };
 reg.active.postMessage({type:'prepare'}, [channel.port2]);
 } catch(e) { statusEl.textContent = 'Offline setup unavailable. Reconnect and reload to retry.'; }
 })();
}
