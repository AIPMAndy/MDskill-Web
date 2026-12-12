import { useLocale } from '../../locale'
import React, { useEffect, useRef, useState } from 'react'
import type { Template } from '../../templates'
import { extractTitle } from '../../utils/renderer'
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  Image,
  Loader2,
  Moon,
  MoreHorizontal,
  PanelLeft,
  PenLine,
  Sun,
} from 'lucide-react'

const guideUrl = `${import.meta.env.BASE_URL}guide/`

type ActionHandler = () => void | Promise<void>
type CopyHandler = () => boolean | Promise<boolean>

interface HeaderProps {
  onLanguage: () => void
  template: Template
  markdown: string
  onToggleSidebar: () => void
  onCopyRich: CopyHandler
  onCopyHTML: CopyHandler
  onExportHTML: ActionHandler
  onGeneratePoster: ActionHandler
  darkMode: boolean
  onToggleDark: ActionHandler
}

export default function Header({
  onLanguage,
  template,
  markdown,
  onToggleSidebar,
  onCopyRich,
  onCopyHTML,
  onExportHTML,
  onGeneratePoster,
  darkMode,
  onToggleDark,
}: HeaderProps) {
  const { english, t } = useLocale()
  const [copiedType, setCopiedType] = useState<string | null>(null)
  const [copyingType, setCopyingType] = useState<string | null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>()
  const title = extractTitle(markdown, t('未命名文章'))
  const mobileMenu = useRef<HTMLDetailsElement>(null)

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  useEffect(() => {
    const closeOutside = (event: Event) => {
      if (mobileMenu.current && !mobileMenu.current.contains(event.target as Node))
        mobileMenu.current.open = false
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMobileMenu()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  const closeMobileMenu = () => {
    if (!mobileMenu.current?.open) return
    mobileMenu.current.open = false
    mobileMenu.current.querySelector('summary')?.focus()
  }

  const handleCopy = async (type: string, fn: CopyHandler) => {
    if (copyingType) return
    setCopyingType(type)
    try {
      if (await fn()) {
        clearTimeout(copyTimer.current)
        setCopiedType(type)
        copyTimer.current = setTimeout(() => setCopiedType(null), 2200)
      } else {
        setCopiedType(null)
      }
    } finally {
      setCopyingType(null)
    }
  }

  return (
    <header className="workspace-header">
      <div className="brand-group">
        <button
          className="icon-button templates-toggle"
          onClick={onToggleSidebar}
          aria-label={t('打开模板库')}
          title={t('模板库')}
        >
          <PanelLeft size={18} />
        </button>
        <div className="brand-mark" aria-hidden="true">
          <PenLine size={20} strokeWidth={1.8} />
        </div>
        <div className="brand-name">MDskill</div>
      </div>

      <div className="document-context">
        <span>{t('我的草稿')}</span>
        <span className="context-slash">/</span>
        <span className="document-name" title={title}>
          {title}
        </span>
      </div>

      <nav className="header-actions" aria-label={t('文章操作')}>
        <button
          className="icon-button language"
          id="language"
          aria-label={english ? '中文 · 切换到中文' : 'EN · Switch to English'}
          onClick={onLanguage}
        >
          {english ? '中文' : 'EN'}
        </button>
        <div className="header-secondary-actions">
          <a className="icon-button" href={guideUrl} aria-label={t('排版使用指南')} title={t('排版使用指南')}>
            <BookOpen size={17} />
          </a>
          <button
            className="icon-button appearance-button"
            onClick={() => void onToggleDark()}
            aria-label={t(darkMode ? '浅色模式' : '深色模式')}
            title={t(darkMode ? '浅色模式' : '深色模式')}
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <span className="action-divider" />
          <button
            className="icon-button code-copy-button"
            onClick={() => void handleCopy('html', onCopyHTML)}
            aria-disabled={copyingType !== null}
            aria-label={t('复制HTML源码')}
            title={t('复制HTML源码')}
          >
            {copyingType === 'html' ? (
              <Loader2 size={17} className="animate-spin" />
            ) : copiedType === 'html' ? (
              <Check size={17} />
            ) : (
              <Code2 size={17} />
            )}
          </button>
          <button
            className="tool-button"
            onClick={() => void onExportHTML()}
            title={t('导出HTML文件')}
            aria-label={t('导出HTML文件')}
          >
            <Download size={16} />
            <span>{t('导出')}</span>
          </button>
          <button
            className="tool-button poster-button"
            onClick={() => void onGeneratePoster()}
            title={t('生成海报')}
            aria-label={t('生成海报')}
          >
            <Image size={16} />
            <span>{t('海报')}</span>
          </button>
        </div>
        <details className="mobile-actions-menu" ref={mobileMenu}>
          <summary aria-label={t('更多文章操作')} title={t('更多操作')}>
            <MoreHorizontal size={20} />
          </summary>
          <div className="mobile-menu-content">
            <a href={guideUrl}>
              <BookOpen size={16} />
              {t('排版使用指南')}
            </a>
            <button
              onClick={() => {
                closeMobileMenu()
                void handleCopy('html', onCopyHTML)
              }}
              aria-disabled={copyingType !== null}
            >
              <Code2 size={16} />
              {t('复制 HTML 源码')}
            </button>
            <button
              onClick={() => {
                closeMobileMenu()
                void onExportHTML()
              }}
            >
              <Download size={16} />
              {t('导出 HTML 文件')}
            </button>
            <button
              onClick={() => {
                closeMobileMenu()
                void onGeneratePoster()
              }}
            >
              <Image size={16} />
              {t('生成海报')}
            </button>
            <button
              onClick={() => {
                closeMobileMenu()
                void onToggleDark()
              }}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              {t(darkMode ? '浅色模式' : '深色模式')}
            </button>
          </div>
        </details>
        <button
          className="primary-button copy-button"
          onClick={() => void handleCopy('rich', onCopyRich)}
          aria-disabled={copyingType !== null}
          title={
            english ? 'Copy formatted text using ' + t(template.name) : '复制排版到公众号 · ' + template.name
          }
        >
          {copyingType === 'rich' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : copiedType === 'rich' ? (
            <Check size={16} />
          ) : (
            <Copy size={16} />
          )}
          <span>{t(copiedType === 'rich' ? '已复制' : '复制排版')}</span>
        </button>
      </nav>
    </header>
  )
}
