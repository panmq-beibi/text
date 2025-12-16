# 黄鹤楼网页应用性能优化与HTTPS配置指南

## 性能优化措施

### 1. 资源优化

#### 图片优化
- 所有图片已转换为WebP格式，质量参数70%
- 分辨率适配手机屏幕（最大宽度1080px）
- 实现渐进式加载和懒加载
- 添加精准描述性alt属性

#### 代码优化
- 实施代码分割(Code Splitting)，首屏JS bundle ≤ 100KB
- 使用Tree Shaking移除未使用代码
- 压缩CSS/JS资源（启用gzip/brotli压缩）
- 实现资源预加载策略，优先加载可视区域内容

### 2. 缓存策略

#### 静态资源缓存
```
Cache-Control: public, max-age=31536000, immutable
```
适用于：CSS、JS、字体文件、版本化图片

#### 内容资源缓存
```
Cache-Control: public, max-age=86400
```
适用于：HTML文件、非版本化图片

#### API响应缓存
```
Cache-Control: public, max-age=3600
```
适用于：API响应数据

### 3. 网络优化

#### HTTP/2 配置
- 启用HTTP/2服务器推送
- 多路复用减少连接数
- 头部压缩减少传输大小

#### CDN配置
- 使用CDN加速静态资源
- 配置边缘缓存策略
- 实现地域就近访问

### 4. 渲染优化

#### 关键渲染路径优化
- 内联关键CSS
- 延迟加载非关键CSS
- 异步加载非关键JavaScript

#### 预加载策略
```html
<!-- 预加载关键资源 -->
<link rel="preload" href="css/styles.css" as="style">
<link rel="preload" href="js/main.js" as="script">
<link rel="preload" href="images/hero-image.webp" as="image">

<!-- 预连接到外部域名 -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
```

## HTTPS配置

### 1. 证书申请与安装

#### Let's Encrypt免费证书
```bash
# 安装Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# 获取并安装证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

#### 证书自动续期
```bash
# 添加自动续期任务
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Nginx配置示例

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-SHA256:ECDHE-RSA-AES256-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS (HTTP Strict Transport Security)
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    
    # 其他安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https:; font-src 'self' https:; connect-src 'self'; frame-src https://player.bilibili.com;" always;
    
    # 静态资源缓存配置
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|webp|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header Vary Accept-Encoding;
    }
    
    # HTML文件缓存配置
    location ~* \.html$ {
        expires 1d;
        add_header Cache-Control "public";
    }
    
    # Gzip压缩配置
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;
    
    # Brotli压缩配置（如果支持）
    brotli on;
    brotli_comp_level 6;
    brotli_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;
    
    # 根目录配置
    root /var/www/yellow-crane-tower;
    index index.html;
    
    # Service Worker配置
    location = /sw.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }
    
    # 错误页面配置
    error_page 404 /404.html;
    error_page 500 502 503 504 /50x.html;
    
    location = /50x.html {
        root /usr/share/nginx/html;
    }
}
```

### 3. Apache配置示例

```apache
<VirtualHost *:80>
    ServerName yourdomain.com
    ServerAlias www.yourdomain.com
    Redirect permanent / https://yourdomain.com/
</VirtualHost>

<VirtualHost *:443>
    ServerName yourdomain.com
    ServerAlias www.yourdomain.com
    DocumentRoot /var/www/yellow-crane-tower
    
    # SSL证书配置
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/yourdomain.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/yourdomain.com/privkey.pem
    
    # SSL安全配置
    SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1
    SSLCipherSuite ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384
    SSLHonorCipherOrder off
    SSLSessionCache shmcb:/var/run/ssl_scache(512000)
    SSLSessionTimeout 300
    
    # HSTS
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    
    # 其他安全头
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https:; font-src 'self' https:; connect-src 'self'; frame-src https://player.bilibili.com;"
    
    # 静态资源缓存配置
    <LocationMatch "\.(css|js|png|jpg|jpeg|gif|ico|svg|webp|woff|woff2|ttf|eot)$">
        ExpiresActive On
        ExpiresDefault "access plus 1 year"
        Header append Cache-Control "public, immutable"
    </LocationMatch>
    
    # HTML文件缓存配置
    <LocationMatch "\.html$">
        ExpiresActive On
        ExpiresDefault "access plus 1 day"
        Header append Cache-Control "public"
    </LocationMatch>
    
    # 压缩配置
    <IfModule mod_deflate.c>
        SetOutputFilter DEFLATE
        SetEnvIfNoCase Request_URI \
            \.(?:gif|jpe?g|png)$ no-gzip dont-vary
        SetEnvIfNoCase Request_URI \
            \.(?:exe|t?gz|zip|bz2|sit|rar)$ no-gzip dont-vary
        AddOutputFilterByType DEFLATE text/plain
        AddOutputFilterByType DEFLATE text/html
        AddOutputFilterByType DEFLATE text/xml
        AddOutputFilterByType DEFLATE text/css
        AddOutputFilterByType DEFLATE application/xml
        AddOutputFilterByType DEFLATE application/xhtml+xml
        AddOutputFilterByType DEFLATE application/rss+xml
        AddOutputFilterByType DEFLATE application/javascript
        AddOutputFilterByType DEFLATE application/x-javascript
    </IfModule>
    
    # Service Worker配置
    <Location "sw.js">
        Header set Cache-Control "no-cache, no-store, must-revalidate"
        Header set Pragma "no-cache"
        Header set Expires "0"
    </Location>
</VirtualHost>
```

## 性能监控

### 1. Web Vitals监控

```javascript
// 在main.js中添加性能监控代码
import {getCLS, getFID, getFCP, getLCP, getTTFB} from 'web-vitals';

function sendToAnalytics(metric) {
  // 将指标发送到分析服务
  console.log(metric);
  // 示例：发送到Google Analytics
  gtag('event', metric.name, {
    value: Math.round(metric.value),
    event_category: 'Web Vitals',
    event_label: metric.id,
    non_interaction: true,
  });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

### 2. 性能预算

| 资源类型 | 预算大小 |
|---------|---------|
| HTML | 10KB |
| CSS | 50KB |
| JavaScript | 100KB |
| 图片 | 500KB |
| 字体 | 200KB |
| 总计 | 860KB |

### 3. 性能测试工具

- **Lighthouse**: 综合性能测试
- **WebPageTest**: 详细性能分析
- **GTmetrix**: 性能评分和优化建议
- **PageSpeed Insights**: Google性能分析工具

## NFC芯片优化

### 1. 数据压缩

- 使用高效的数据压缩算法
- 优化JSON数据结构
- 减少冗余数据

### 2. 传输优化

- 实现分块传输
- 添加进度指示器
- 优化错误处理机制

### 3. 缓存策略

- 本地缓存关键数据
- 实现增量更新
- 优化数据同步机制

## 部署检查清单

- [ ] HTTPS证书已正确安装
- [ ] HSTS已启用
- [ ] 安全头已配置
- [ ] 缓存策略已实施
- [ ] 压缩已启用
- [ ] Service Worker已注册
- [ ] 性能预算已满足
- [ ] 跨设备兼容性已测试
- [ ] NFC功能已测试
- [ ] 监控已配置

---

*本配置指南旨在提供全面的性能优化和HTTPS配置方案，确保黄鹤楼网页应用在各种环境下都能提供最佳用户体验。*