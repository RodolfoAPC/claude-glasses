/* Fala, Claude - service worker
   TROQUE A VERSAO A CADA PUBLICACAO. Sem isso, quem ja instalou continua abrindo a versao antiga. */
var VERSAO = 'fala-claude-v1';
var ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-maskable-512.png', 'icones/apple-touch-icon.png'];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== VERSAO; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  /* So os arquivos do proprio app passam pelo cache. A conversa com o Claude (POST para outro
     endereco) nunca e guardada nem interceptada. */
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith(caches.match(req, {ignoreSearch: true}).then(function (guardado) {
    return guardado || fetch(req).then(function (resp) {
      if (resp && resp.ok) { var copia = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(req, copia); }); }
      return resp;
    }).catch(function () { return caches.match('index.html'); });
  }));
});
