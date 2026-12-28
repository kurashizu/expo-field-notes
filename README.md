# Field Notes

Expo (SDK 58) 小样：带照片和到期提醒的事项清单。

- Expo Router 三个标签页：列表、添加、设置
- Supabase 邮箱登录；数据库和照片存储都用 RLS 按用户隔离
- 拍照或从相册选图，上传到 Supabase Storage（私有桶，签名链接读取）
- 到期本地提醒（iOS / Android）
- 中文、English、العربية 切换，阿拉伯语下整个界面从右到左

**在线演示 / Live demo:** https://kurashizu.github.io/expo-field-notes/ （网页版；注册任意邮箱即可使用，请勿放真实数据）

**Quick start (English):** create a Supabase project, run `supabase/migrations/0001_init.sql` in its SQL Editor, copy `.env.example` to `.env` and fill it in, then `npm install && npm start`.

## 运行

需要 Node 22 和一个 Supabase 项目。

1. **建表和存储桶**：Supabase 控制台 → SQL Editor，执行 `supabase/migrations/0001_init.sql`（只需一次）。
2. **登录设置**：Authentication → Providers → Email。新项目默认要求邮件确认，而自带邮件服务发不到团队以外的地址；演示时关掉 “Confirm email”，注册后直接登录（也可改好 `supabase/config.jsonc` 里的 `site_url`，`npx supabase link` 后执行 `npx supabase config push`）。正式上线应配置自己的 SMTP 并重新开启确认。
3. **环境变量**：
   ```sh
   cp .env.example .env   # 填入 Project URL 和 publishable key
   ```
   这两个值本来就会打进客户端，数据靠 RLS 保护。**不要**填 secret / service_role key。
4. **启动**：
   ```sh
   npm install
   npm start        # 按 w 打开网页版，或用手机扫码
   ```

### 手机上用哪种方式

| 方式 | 说明 |
| --- | --- |
| 开发构建 `npm run ios` / `npm run android` | 全部功能。需要 Xcode（仅 macOS）或 Android Studio。 |
| Expo Go | 需要支持 SDK 58 的版本。**无法在应用内切换成从右到左**（Expo Go 会重置该设置）。 |
| 网页版 | 支持 RTL；**没有本地提醒**。“拍照”在手机浏览器上调用相机，桌面浏览器上是选文件。 |

切换到或离开阿拉伯语时，原生应用会自动重载一次以应用布局方向。

## 打安卓安装包

需要 JDK 17 和 Android SDK（`ANDROID_HOME`）。打出的是独立 APK（调试签名，只用于演示）：

```sh
npx expo prebuild -p android
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# 产物：app/build/outputs/apk/release/app-release.apk
```

安卓的定时提醒是非精确闹钟，通常晚一分钟以内；省电待机时可能更久。

## 部署网页版

```sh
npm run deploy   # 导出并推送到 gh-pages 分支（GitHub Pages）
```

产物是单页应用，`404.html` 是 `index.html` 的副本，用来支持直接访问子路径。部署路径在 `app.json` 的 `experiments.baseUrl`（现为 `/expo-field-notes`），换仓库名或域名时要改。`.env` 的值在导出时写进产物。

## 检查

```sh
npm run typecheck
npm run lint
npm run test:rls   # 在本地 Postgres 上验证 RLS：用户 B 读不到、改不了用户 A 的数据
```

`test:rls` 用最小桩模拟 Supabase 的 `auth` 和 `storage`，需要本地 Postgres 14+ 的超级用户连接，只应指向一次性的测试实例。

## 目录

```
src/app/          路由：sign-in 和 (tabs)/{index, add, settings}
src/lib/          Supabase 客户端、登录状态、数据读写、提醒、多语言
src/components/   通用控件和日期选择（原生 / 网页各一份）
supabase/         建表脚本和 RLS 测试
```

## 提醒的行为

提醒按服务器上的数据同步：打开列表时，取消全部本地通知，再为未完成、未过期的事项重新安排（最多 60 条，iOS 上限 64）。退出登录时清空。在另一台设备上的改动，要在本机打开一次列表后才会反映到提醒里。
