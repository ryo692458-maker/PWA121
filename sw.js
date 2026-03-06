// KAI-X Service Worker - Ver.10.7 Tactical Kelly
const CACHE_NAME = 'kaix-tactical-cache-v10.7';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png'
];

// インストール時にキャッシュを保存
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  // 新しいサービスワーカーを強制的にアクティブにする
  self.skipWaiting();
});

// アクティベート時に古いバージョンのキャッシュを削除
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // すぐにコントロールを開始する
  self.clients.claim();
});

// ネットワークリクエストのインターセプト (Network First 戦略)
// 常に最新の予想ロジック(JS)を取得しつつ、オフライン時はキャッシュを返す
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // レスポンスが正しいかチェック
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        // 動的キャッシュを更新
        let responseToCache = response.clone();
        caches.open(CACHE_NAME)
          .then((cache) => {
            cache.put(event.request, responseToCache);
          });
        return response;
      })
      .catch(() => {
        // ネットワークが繋がらない（オフライン）場合はキャッシュを返す
        return caches.match(event.request);
      })
  );
});
