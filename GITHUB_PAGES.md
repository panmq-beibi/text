# GitHub Pages Configuration

## 自定义域名设置

1. 在仓库根目录创建 `CNAME` 文件，内容为您的自定义域名，例如：
   ```
   yourdomain.com
   ```

2. 在域名提供商处添加DNS记录：
   - 类型：CNAME
   - 主机记录：www（或@）
   - 记录值：yourusername.github.io
   - TTL：自动

## HTTPS设置

GitHub Pages默认提供HTTPS支持。如果您使用自定义域名，请确保：

1. 在仓库设置中启用"Enforce HTTPS"选项
2. 等待SSL证书颁发（可能需要24小时）

## 构建和部署

项目已配置GitHub Actions自动部署，当您推送到main分支时，将自动：

1. 构建项目
2. 优化图片资源
3. 运行性能审计
4. 部署到GitHub Pages

## 性能优化

项目已实施以下性能优化措施：

1. 图片懒加载和响应式处理
2. CSS和JavaScript压缩
3. Service Worker缓存策略
4. 预加载关键资源
5. 字体预连接

## 故障排除

如果遇到部署问题，请检查：

1. 所有资源路径是否使用相对路径
2. 文件名是否区分大小写
3. Service Worker是否正确注册
4. 控制台是否有错误信息

## 维护建议

1. 定期更新依赖项
2. 监控性能指标
3. 检查断链和404错误
4. 定期备份内容