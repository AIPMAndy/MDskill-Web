import { useLocale } from '../../locale'
import React, { useRef } from 'react'
import { Bold, Code2, Italic, List, Minus, Quote, Table2, FileText, ShieldCheck } from 'lucide-react'
import { countWords, estimateReadingTime } from '../../utils/renderer'

interface EditorProps {
  value: string
  draftFailed: boolean
  onChange: (value: string) => void
}

export default function Editor({ value, onChange, draftFailed }: EditorProps) {
  const { english, t } = useLocale()
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const words = countWords(value)

  const insert = (before: string, after = '', placeholder = '') => {
    const editor = editorRef.current
    if (!editor) return
    const start = editor.selectionStart
    const end = editor.selectionEnd
    const selected = value.slice(start, end) || placeholder
    onChange(value.slice(0, start) + before + selected + after + value.slice(end))
    requestAnimationFrame(() => {
      editor.focus()
      editor.setSelectionRange(start + before.length, start + before.length + selected.length)
    })
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Escape followed by Tab moves focus out of the Markdown editor.
    if (event.key === 'Escape') {
      event.currentTarget.dataset.leave = 'true'
      return
    }
    const leave = event.currentTarget.dataset.leave === 'true'
    delete event.currentTarget.dataset.leave
    if (event.key === 'Tab' && !event.shiftKey && !leave) {
      event.preventDefault()
      insert('  ')
    }
    if ((event.metaKey || event.ctrlKey) && ['b', 'i'].includes(event.key.toLowerCase())) {
      event.preventDefault()
      const marker = event.key.toLowerCase() === 'b' ? '**' : '*'
      insert(marker, marker, event.key.toLowerCase() === 'b' ? t('粗体文字') : t('斜体文字'))
    }
  }

  const tools = [
    { label: '粗体', icon: Bold, action: () => insert('**', '**', t('粗体文字')) },
    { label: '斜体', icon: Italic, action: () => insert('*', '*', t('斜体文字')) },
    { label: '引用', icon: Quote, action: () => insert('\n> ', '\n', t('引用文字')) },
    { label: '列表', icon: List, action: () => insert('\n- ', '\n', t('列表内容')) },
    { label: '代码块', icon: Code2, action: () => insert('\n```\n', '\n```\n', t('代码')) },
    { label: '分割线', icon: Minus, action: () => insert('\n---\n') },
    {
      label: '表格',
      icon: Table2,
      action: () =>
        insert(
          english
            ? '\n| A | B | C |\n|---|---|---|\n| Text | Text | Text |\n'
            : '\n| 列1 | 列2 | 列3 |\n|-----|-----|-----|\n| 内容 | 内容 | 内容 |\n',
        ),
    },
  ]

  return (
    <section className="editor-area" aria-label={t('Markdown 编辑器')}>
      <div className="panel-heading">
        <div>
          <FileText size={15} />
          <h2>{t('内容编辑')}</h2>
        </div>
        <span className="format-label">Markdown</span>
      </div>
      <div className="format-toolbar" role="toolbar" aria-label={t('文本格式')}>
        {tools.map(({ label, icon: Icon, action }) => (
          <button
            key={label}
            className="format-button"
            onClick={action}
            aria-label={t(label)}
            title={t(label)}
          >
            <Icon size={16} strokeWidth={1.7} />
          </button>
        ))}
        <span className="toolbar-hint">{english ? 'Select text to format' : '选中文字后应用格式'}</span>
      </div>
      <textarea
        ref={editorRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className="markdown-editor"
        aria-label={t('Markdown 内容')}
        aria-describedby="editor-shortcuts"
        placeholder={
          english
            ? '# Start a new article'
            : '从一个标题开始。\n\n# 我的新文章\n\n在这里写下你的想法，右侧会实时呈现排版效果。'
        }
        spellCheck={false}
      />
      <span id="editor-shortcuts" className="sr-only">
        {english
          ? 'Press Escape, then Tab to move out of the editor.'
          : '先按退出键，再按 Tab 键离开编辑器。'}
      </span>
      <footer className="editor-status">
        <span>
          {words.toLocaleString()} {english ? 'words' : '字'}
          {words > 0 && !draftFailed && (
            <>
              <span className="status-separator">·</span>
              {english
                ? estimateReadingTime(words) + ' min read'
                : '约 ' + estimateReadingTime(words) + ' 分钟阅读'}
            </>
          )}
        </span>
        {draftFailed ? (
          <span role="alert" className="draft-warning">{t('草稿未保存，请先导出 HTML。')}</span>
        ) : (
          <span className="save-status">
            <ShieldCheck size={13} />
            {t('本地草稿')}
          </span>
        )}
      </footer>
    </section>
  )
}
