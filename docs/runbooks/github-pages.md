# GitHub Pages 维护

使用启用 GitHub Actions 的公开项目仓库，Pages 来源为 GitHub Actions。站点由 GitHub 托管，无自管服务器或独立数据盘。默认入口、冰可乐版和键帽池塘使用同一份 HTML，分别通过根路径、`?mode=cola` 和 `?scene=keys` 访问。

1. 使用 Node.js 运行 `node pack.mjs`，按 [README](../../README.md) 安装 Playwright 后运行 `python tests/play.py --packed` 和 `python tests/summer.py`。
2. 检查变更和公开内容。推送到 `main` 的游戏脚本、样式、入口、打包脚本或发布工作流变更会触发 [发布工作流](../../.github/workflows/pages.yml)。也可从 Actions 手动发布。构建只把 `out/夜钓.html` 作为 `site/index.html` 上传，Pages 中间产物保留一天，可从 Git 重新生成。
3. 确认构建和部署都成功，再用 `python tests/play.py --live` 和 `python tests/summer.py --live` 检查公开网址。此测试使用独立浏览器会话。必要时核对构建日志的 SHA-256 和线上解压后的 HTML。
4. 出现回归时，在 `main` 上用 `git revert` 撤销相关变更，重新验证并发布。若发布工作流本身出错，先恢复可用的工作流。回滚代码不会回滚玩家浏览器中的存档。
