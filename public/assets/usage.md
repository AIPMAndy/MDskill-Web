# MDskill-Web · 使用说明

[MDskill-Web](https://aipmandy.github.io/MDskill-Web/) · [JSON 示例](https://aipmandy.github.io/MDskill-Web/assets/usage.json)

## 如何把 Markdown 排成公众号图文？海报能保存全文吗？

在 MDskill-Web 粘贴 Markdown，选主题后用「复制排版」取得富文本。保存全文用「导出 HTML」。PNG 海报提取标题、首条引用和最多四个二级标题，正文不会完整铺到海报上。

## 输入与预期结果

这是可离线核对的静态示例。只读取示例无需登录、上传或调用接口。

```json
{
  "input": {
    "markdown": "# 春季读书会\n\n> 周六共读\n\n## 导读\n\n带上一本书。",
    "template": "wechat-elegant",
    "view": "mobile"
  },
  "expected": {
    "title": "春季读书会",
    "body": "带上一本书。",
    "html": "春季读书会.html",
    "poster": "春季读书会-poster.png",
    "posterParts": [
      "春季读书会",
      "周六共读",
      "导读"
    ]
  }
}
```

## 操作顺序

1. 只读核对示例时，提取一级标题、引用、二级标题和正文。
2. 实际排版可选「公众号·优雅」，进入手机预览看换行。
3. 需要网页就导出 HTML。需要摘要卡片再选海报。

## 限制与排错

初次打开有示例，回访可能恢复同一浏览器的草稿。先备份旧稿，再替换正文。不要把稿件写进网址。导出 HTML 中的远程图片仍可能依赖网络。

空白文稿无法复制排版。先添加正文。剪贴板受限时在弹窗内手动复制，粘贴后再检查目标平台的样式。

## How can I format a WeChat article? Does a poster include the full text?

Paste Markdown, choose a theme and copy rich text. Export HTML for the full article. The PNG poster uses the title, the first blockquote and up to four level-two headings.

1. Identify the sample title, quote, heading and body.
2. For a live preview, select WeChat Elegant and the phone layout.
3. Export HTML for the article or PNG for a summary card.

A new editor starts with a sample. A returning browser may restore a draft. Back it up before replacing text. Keep drafts out of URLs. Remote images may still need a connection.

Enter text before copying. If clipboard access fails, copy manually from the dialog and check formatting in the destination editor.

## 来源与下一步 · References

- [排版指南](https://aipmandy.github.io/MDskill-Web/guide/)
- [仅指定主题与预览宽度](https://aipmandy.github.io/MDskill-Web/?template=wechat-elegant&view=mobile)
- [海报字段](https://github.com/AIPMAndy/MDskill-Web/blob/5aef54faf04f88a070cbfd8b6a315d861c42f11c/src/components/Poster/PosterModal.tsx)
- [预览与导出](https://github.com/AIPMAndy/MDskill-Web/blob/5aef54faf04f88a070cbfd8b6a315d861c42f11c/src/App.tsx)
