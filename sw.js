// 黄鹤楼网页应用 Service Worker

// 从URL参数获取版本号，默认为1.0.0
const getVersionFromUrl = () => {
  const url = new URL(self.location);
  return url.searchParams.get('v') || '1.0.0';
};

const APP_VERSION = getVersionFromUrl();
const CACHE_NAME = `yellow-crane-tower-v${APP_VERSION}`;
const RUNTIME_CACHE = 'runtime-cache';

// 需要缓存的资源列表
const STATIC_CACHE_URLS = [
  './',
  './index.html',
  './css/styles.css',
  './js/main.js',
  './js/video-loader.js',
  './images/placeholder.jpg',
  './images/placeholder.svg'
];

// 安装事件 - 缓存静态资源
self.addEventListener('install', event => {
  console.log('Service Worker 安装中...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('缓存静态资源');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('静态资源缓存完成');
        return self.skipWaiting(); // 强制激活新的 Service Worker
      })
      .catch(error => {
        console.error('缓存失败:', error);
      })
  );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', event => {
  console.log('Service Worker 激活中...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            // 删除旧版本缓存
            if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
              console.log('删除旧缓存:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('旧缓存清理完成');
        return self.clients.claim(); // 使新的 Service Worker 立即生效
      })
  );
});

// 拦截网络请求
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  
  // 只处理 HTTP/HTTPS 请求
  if (!request.url.startsWith('http')) {
    return;
  }
  
  // 对于同源请求，优先使用缓存优先策略
  if (url.origin === location.origin) {
    event.respondWith(cacheFirstStrategy(request));
  } 
  // 对于外部资源（如图片），使用网络优先策略
  else if (request.destination === 'image' || request.destination === 'media') {
    event.respondWith(networkFirstStrategy(request));
  }
  // 对于其他外部资源，使用网络优先策略
  else {
    event.respondWith(networkFirstStrategy(request));
  }
});

// 缓存优先策略
function cacheFirstStrategy(request) {
  return caches.match(request)
    .then(response => {
      // 如果缓存中有响应，直接返回
      if (response) {
        return response;
      }
      
      // 否则从网络获取
      return fetch(request)
        .then(response => {
          // 检查是否是有效响应
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // 克隆响应，因为响应是流，只能消费一次
          const responseToCache = response.clone();
          
          // 将响应添加到运行时缓存
          caches.open(RUNTIME_CACHE)
            .then(cache => {
              cache.put(request, responseToCache);
            });
          
          return response;
        })
        .catch(error => {
          console.error('网络请求失败:', error);
          
          // 如果是HTML请求，返回离线页面
          if (request.destination === 'document') {
            return caches.match('./index.html');
          }
          
          // 如果是图片请求，返回占位图
          if (request.destination === 'image') {
            return caches.match('./images/placeholder.jpg');
          }
        });
    });
}

// 网络优先策略
function networkFirstStrategy(request) {
  return fetch(request)
    .then(response => {
      // 检查是否是有效响应
      if (!response || response.status !== 200) {
        return response;
      }
      
      // 克隆响应
      const responseToCache = response.clone();
      
      // 将响应添加到运行时缓存
      caches.open(RUNTIME_CACHE)
        .then(cache => {
          cache.put(request, responseToCache);
        });
      
      return response;
    })
    .catch(() => {
      // 网络失败，尝试从缓存获取
      return caches.match(request)
        .then(response => {
          if (response) {
            return response;
          }
          
          // 如果是图片请求，返回占位图
          if (request.destination === 'image') {
            return caches.match('./images/placeholder.jpg');
          }
          
          // 其他情况返回错误
          return new Response('网络请求失败且无缓存', {
            status: 408,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
    });
}

// 后台同步事件（可选）
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    console.log('后台同步事件触发');
    event.waitUntil(doBackgroundSync());
  }
});

// 后台同步函数
function doBackgroundSync() {
  // 在这里可以执行后台同步任务，如上传用户数据等
  return Promise.resolve();
}

// 推送通知事件（可选）
self.addEventListener('push', event => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: './images/icon-192x192.png',
      badge: './images/badge-72x72.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: 1
      }
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// 通知点击事件（可选）
self.addEventListener('notificationclick', event => {
  console.log('通知点击事件:', event);
  
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});