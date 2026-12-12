import { Locale, initialLanguage, saveLanguage, translate } from './locale'
import ThemeStrip from './components/ThemeStrip'
import Contact from './components/Contact'
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import Header from './components/Header/Header'
import Sidebar from './components/Sidebar/Sidebar'
import Editor from './components/Editor/Editor'
import Preview from './components/Preview/Preview'
import PosterModal from './components/Poster/PosterModal'
import { allTemplates, type Template } from './templates'
import { defaultMarkdown, englishSample } from './utils/defaultContent'
import {
  parseMarkdown,
  generateTemplateCSS,
  generateExportHTML,
  extractTitle,
  copyHTMLSource,
  copyRichHTML,
} from './utils/renderer'
import {
  parseOpenClawURLParams,
  resolveTemplateById,
  isOpenClawMessage,
  postOpenClawAck,
  type OpenClawCommand,
  type ViewMode,
} from './utils/openclaw'

type ToastType = 'success' | 'error'

declare global {
  interface Window {
    PageSkillOpenClaw?: {
      dispatch: (command: OpenClawCommand) => Promise<boolean>
      getState: () => {
        markdown: string
        templateId: string
        viewMode: ViewMode
        darkMode: boolean
      }
    }
  }
}

function Toast({ message, type, onClose }: { message: string; type: ToastType; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="workspace-toast toast-enter" role={type === 'error' ? 'alert' : 'status'}>
      <div className="toast-content">
        <span className={type === 'success' ? 'text-green-400' : 'text-red-400'}>
          {type === 'success' ? '✓' : '✕'}
        </span>
        {message}
      </div>
    </div>
  )
}

export default function App() {
  const [english, setEnglish] = useState(initialLanguage)
  const t = useMemo(() => translate(english), [english])
  useEffect(() => {
    document.documentElement.lang = english ? 'en' : 'zh-CN'
    const title = document.querySelector('title')!
    title.dataset.zh ??= title.textContent || ''
    title.textContent = english ? title.dataset.en! : title.dataset.zh
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')!
    description.dataset.zh ??= description.content
    description.content = english ? description.dataset.description! : description.dataset.zh
  }, [english])
  const toggleLanguage = () => {
    setEnglish(!english)
    saveLanguage(!english)
    if (markdown === (english ? englishSample : defaultMarkdown))
      setMarkdown(english ? defaultMarkdown : englishSample)
  }

  const [markdown, setMarkdown] = useState(() => {
    let saved
    try {
      saved = localStorage.getItem('articlelayout_content')
    } catch {}
    return saved ?? (english ? englishSample : defaultMarkdown)
  })
  const [template, setTemplate] = useState<Template>(() => {
    let savedId: string | null = null
    try {
      savedId = localStorage.getItem('articlelayout_template')
    } catch {}
    return (
      allTemplates.find((t) => t.id === savedId) ||
      allTemplates.find((t) => t.id === 'apple-light') ||
      allTemplates[0]
    )
  })
  const [viewMode, setViewMode] = useState<ViewMode>('desktop')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'preview'>('editor')
  const [previous, setPrevious] = useState<Template>()
  const choose = (next: Template) => {
    if (next.id !== template.id) setPrevious(template)
    setTemplate(next)
    if (window.matchMedia('(max-width: 700px)').matches) setMobilePanel('preview')
  }
  const [posterOpen, setPosterOpen] = useState(false)
  const closePoster = useCallback(() => setPosterOpen(false), [])
  const [draftFailed, setDraftFailed] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  const [manualCopy, setManualCopy] = useState<{ rich: boolean; value: string } | null>(null)
  const copyDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = copyDialog.current
    if (!manualCopy || !dialog) return
    dialog.showModal()
    const content = dialog.querySelector<HTMLElement>('.copy-content')!
    content.focus()
    if (content instanceof HTMLTextAreaElement) {
      content.select()
    } else {
      const range = document.createRange()
      range.selectNodeContents(content)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }, [manualCopy])

  const articleTitle = extractTitle(markdown, t('未命名文章'))
  const previewHTML = useMemo(() => parseMarkdown(markdown), [markdown])
  const previewCSS = useMemo(() => generateTemplateCSS(template.styles), [template.styles])

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('articlelayout_content', markdown)
        setDraftFailed(false)
      } catch {
        setDraftFailed(true)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [markdown])

  useEffect(() => {
    try {
      localStorage.setItem('articlelayout_template', template.id)
    } catch {}
  }, [template])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      setToast({ message: t(message), type })
    },
    [t],
  )

  const handleCopyRich = useCallback(async () => {
    if (!previewHTML.trim()) {
      showToast('请先输入正文，再复制排版。', 'error')
      return false
    }
    const wrappedHTML = `<div class="article-preview template-${template.id}">${previewHTML}</div>`
    const copied = await copyRichHTML(wrappedHTML, previewCSS)

    if (copied) {
      showToast('排版已复制，可直接粘贴到公众号编辑器', 'success')
      return true
    }

    setManualCopy({ rich: true, value: previewHTML })
    return false
  }, [previewHTML, previewCSS, template.id, showToast])

  const handleCopyHTML = useCallback(async () => {
    const fullHTML = generateExportHTML(previewHTML, template.styles, articleTitle)
    const copied = await copyHTMLSource(fullHTML)

    if (copied) {
      showToast('HTML 源码已复制到剪贴板', 'success')
      return true
    }

    setManualCopy({ rich: false, value: fullHTML })
    return false
  }, [articleTitle, previewHTML, template.styles, showToast])

  const handleExportHTML = useCallback(() => {
    const fullHTML = generateExportHTML(previewHTML, template.styles, articleTitle)
    const blob = new Blob([fullHTML], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${articleTitle}.html`
    a.click()
    URL.revokeObjectURL(url)
    showToast('HTML 文件已下载', 'success')
  }, [articleTitle, previewHTML, template.styles, showToast])

  const dispatchOpenClawCommand = useCallback(
    async (command: OpenClawCommand): Promise<boolean> => {
      switch (command.action) {
        case 'setMarkdown':
          if (typeof command.markdown === 'string') {
            setMarkdown(command.markdown)
            showToast('已接收 OpenClaw 内容调度', 'success')
            return true
          }
          return false
        case 'setTemplate': {
          const resolved = resolveTemplateById(allTemplates, command.templateId)
          if (resolved) {
            setTemplate(resolved)
            return true
          }
          return false
        }
        case 'setViewMode':
          if (command.viewMode) {
            setViewMode(command.viewMode)
            return true
          }
          return false
        case 'toggleDark':
          if (typeof command.darkMode === 'boolean') {
            setDarkMode(command.darkMode)
          } else {
            setDarkMode((prev) => !prev)
          }
          return true
        case 'copyRich':
          return handleCopyRich()
        case 'copyHTML':
          return handleCopyHTML()
        case 'exportHTML':
          handleExportHTML()
          return true
        case 'openPoster':
          setPosterOpen(true)
          return true
        default:
          return false
      }
    },
    [handleCopyHTML, handleCopyRich, handleExportHTML, showToast],
  )

  const imported = React.useRef(false)
  useEffect(() => {
    if (imported.current) return
    imported.current = true
    const {
      templateId,
      markdown: markdownByURL,
      viewMode: viewModeByURL,
      darkMode: darkModeByURL,
    } = parseOpenClawURLParams(window.location.href)

    if (templateId) {
      const resolved = resolveTemplateById(allTemplates, templateId)
      if (resolved) {
        setTemplate(resolved)
      }
    }

    if (markdownByURL) {
      setMarkdown(markdownByURL)
      showToast('已从 OpenClaw URL 参数导入内容', 'success')
    }

    if (viewModeByURL && ['mobile', 'tablet', 'desktop'].includes(viewModeByURL)) {
      setViewMode(viewModeByURL)
    }

    if (typeof darkModeByURL === 'boolean') {
      setDarkMode(darkModeByURL)
    }
  }, [showToast])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isOpenClawMessage(event.data)) {
        return
      }

      const command = event.data.payload
      if (!command) {
        postOpenClawAck({ ok: false, action: 'setMarkdown', message: 'missing payload' })
        return
      }

      void dispatchOpenClawCommand(command).then((ok) => {
        postOpenClawAck({ ok, action: command.action, message: ok ? 'ok' : 'invalid command' })
      })
    }

    window.addEventListener('message', onMessage)

    window.PageSkillOpenClaw = {
      dispatch: dispatchOpenClawCommand,
      getState: () => ({
        markdown,
        templateId: template.id,
        viewMode,
        darkMode,
      }),
    }

    return () => {
      window.removeEventListener('message', onMessage)
      delete window.PageSkillOpenClaw
    }
  }, [darkMode, dispatchOpenClawCommand, markdown, template.id, viewMode])

  return (
    <Locale.Provider value={english}>
      <div className="app-shell">
        <Header
          onLanguage={toggleLanguage}
          template={template}
          markdown={markdown}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onCopyRich={handleCopyRich}
          onCopyHTML={handleCopyHTML}
          onExportHTML={handleExportHTML}
          onGeneratePoster={() => setPosterOpen(true)}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
        />

        <ThemeStrip
          current={template}
          previous={previous}
          onChoose={choose}
          onOpen={() => setSidebarOpen(true)}
        />
        <main className="workspace-body">
          <Sidebar
            currentTemplate={template}
            onSelectTemplate={choose}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="workspace-main">
            <div className="mobile-panel-tabs" role="group" aria-label={t('工作区视图')}>
              <button aria-pressed={mobilePanel === 'editor'} onClick={() => setMobilePanel('editor')}>
                {t('内容编辑')}
              </button>
              <button aria-pressed={mobilePanel === 'preview'} onClick={() => setMobilePanel('preview')}>
                {t('排版预览')}
              </button>
            </div>
            <div className={`editor-column ${mobilePanel === 'editor' ? 'mobile-active' : ''}`}>
              <Editor value={markdown} onChange={setMarkdown} draftFailed={draftFailed} />
            </div>

            <div className={`preview-column ${mobilePanel === 'preview' ? 'mobile-active' : ''}`}>
              <Preview
                html={previewHTML}
                css={previewCSS}
                templateId={template.id}
                templateName={t(template.name)}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            </div>
          </div>
        </main>

        <Contact />
        {manualCopy && (
          <dialog
            className="manual-copy"
            ref={copyDialog}
            aria-labelledby="copy-heading"
            aria-describedby="copy-help"
            onClose={() => setManualCopy(null)}
          >
            <h2 id="copy-heading">{t('请手动复制')}</h2>
            <p id="copy-help">
              {english
                ? 'Automatic copy was blocked. Press ⌘C or Ctrl+C, or press and hold the selection and choose Copy.'
                : '浏览器未允许自动复制。按 ⌘C 或 Ctrl+C，或长按选中的内容并选择“复制”。'}
            </p>
            {manualCopy.rich ? (
              <div
                className={`copy-content article-preview template-${template.id}`}
                tabIndex={0}
                role="region"
                aria-label={t('文章排版预览')}
                dangerouslySetInnerHTML={{ __html: manualCopy.value }}
              />
            ) : (
              <textarea className="copy-content" aria-label={t('复制 HTML 源码')} value={manualCopy.value} readOnly />
            )}
            <form method="dialog">
              <button className="primary-button">{t('关闭')}</button>
            </form>
          </dialog>
        )}
        <PosterModal
          isOpen={posterOpen}
          onClose={closePoster}
          markdown={markdown}
          template={template}
        />

        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </Locale.Provider>
  )
}
