/* Gestionale sul telefono: tiene l'app nel telefono per aprirla anche senza rete.
   I dati non passano di qui: arrivano da OneDrive e sono salvati dall'app. */
const CACHE='gestionale-tel-t0.10.0';
const FILE=['./','index.html','manifest.webmanifest','icona-192.png','icona-512.png','https://cdn.jsdelivr.net/npm/@azure/msal-browser@2.38.3/lib/msal-browser.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  /* Microsoft (accesso e OneDrive) sempre dalla rete */
  if(e.request.method!=='GET'||/(^|\.)(microsoft|microsoftonline|live|sharepoint|1drv)\.(com|net)$/.test(u.hostname)||u.hostname.endsWith('graph.microsoft.com'))return;
  /* la pagina: prima la rete (così arrivano gli aggiornamenti), senza rete quella salvata */
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
