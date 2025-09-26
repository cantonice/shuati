简单题库网站（最小骨架）

说明
- 已包含一个最小 Express 服务器，API 路径：/api/import, /api/questions
- 使用 mammoth 解析 docx（scripts/parse_docx.js）并把预览写入 data/parsed_preview.json
- 数据库使用 better-sqlite3，文件位于 data/shuati.db

快速开始（Windows PowerShell）
```powershell
npm install
node server.js
# 或先预览解析结果
npm run parse-docx
```

下一步
- 我会运行解析并把前十条结果展示给你。如果你满意，我会实现练习页面和判题逻辑。
