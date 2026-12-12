import { useLocale } from '../../locale'
import React, { useState, useRef, useCallback, useEffect } from 'react'
import html2canvas from 'html2canvas'
import type { Template } from '../../templates'
import { extractTitle } from '../../utils/renderer'
import { X, Download, Loader2 } from 'lucide-react'

interface PosterModalProps {
  isOpen: boolean
  onClose: () => void
  markdown: string
  template: Template
}

interface PosterStyle {
  id: string
  name: string
  bgFrom: string
  bgTo: string
  textColor: string
  accentColor: string
}

const posterStyles: PosterStyle[] = [
  {
    id: 'ocean',
    name: '深海蓝',
    bgFrom: '#0f172a',
    bgTo: '#1e3a8a',
    textColor: '#ffffff',
    accentColor: '#60a5fa',
  },
  {
    id: 'sunset',
    name: '日落橘',
    bgFrom: '#7c2d12',
    bgTo: '#ea580c',
    textColor: '#ffffff',
    accentColor: '#fed7aa',
  },
  {
    id: 'forest',
    name: '森林绿',
    bgFrom: '#052e16',
    bgTo: '#15803d',
    textColor: '#ffffff',
    accentColor: '#86efac',
  },
  {
    id: 'rose',
    name: '玫瑰红',
    bgFrom: '#4c0519',
    bgTo: '#e11d48',
    textColor: '#ffffff',
    accentColor: '#fda4af',
  },
  {
    id: 'purple',
    name: '星空紫',
    bgFrom: '#2e1065',
    bgTo: '#7c3aed',
    textColor: '#ffffff',
    accentColor: '#c4b5fd',
  },
  {
    id: 'dark',
    name: '极致黑',
    bgFrom: '#09090b',
    bgTo: '#27272a',
    textColor: '#ffffff',
    accentColor: '#a1a1aa',
  },
  {
    id: 'cream',
    name: '奶油白',
    bgFrom: '#fefce8',
    bgTo: '#fef3c7',
    textColor: '#1c1917',
    accentColor: '#92400e',
  },
  {
    id: 'sky',
    name: '天空蓝',
    bgFrom: '#e0f2fe',
    bgTo: '#7dd3fc',
    textColor: '#0c4a6e',
    accentColor: '#0284c7',
  },
]

export default function PosterModal({ isOpen, onClose, markdown, template }: PosterModalProps) {
  const { english, t } = useLocale()
  const [selectedStyle, setSelectedStyle] = useState(posterStyles[0])
  const [generating, setGenerating] = useState(false)
  const [failed, setFailed] = useState(false)
  const posterRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setFailed(false)
    const previousFocus = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    const buttons = () =>
      Array.from(dialog?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || [])
    buttons()[0]?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const focusable = buttons()
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      previousFocus?.focus()
    }
  }, [isOpen, onClose])

  const title = extractTitle(markdown, t('未命名文章'))

  // Extract first blockquote as subtitle
  const quoteMatch = markdown.match(/>\s*(.+)/)
  const subtitle = quoteMatch ? quoteMatch[1].trim() : ''

  // Extract key points (h2 headings)
  const headings = [...markdown.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()).slice(0, 4)

  const handleDownload = useCallback(async () => {
    if (!posterRef.current || generating) return
    setFailed(false)
    setGenerating(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      })
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((image) => {
          if (image) resolve(image)
          else reject(new Error('Poster image encoding failed'))
        }, 'image/png')
      })
      const url = URL.createObjectURL(blob)
      try {
        const link = document.createElement('a')
        link.download = `${title}-poster.png`
        link.href = url
        link.click()
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch {
      setFailed(true)
    } finally {
      setGenerating(false)
    }
  }, [title, generating])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        ref={dialogRef}
        className="poster-dialog rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90dvh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="poster-title"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 id="poster-title" className="text-lg font-semibold text-gray-800">
            {t('生成封面海报')}
          </h2>
          <button
            onClick={onClose}
            aria-label={t('关闭海报')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Poster preview */}
            <div className="flex justify-center">
              <div
                ref={posterRef}
                className="poster-preview-artwork w-[360px] h-[480px] rounded-2xl overflow-hidden relative flex flex-col justify-between p-8"
                style={{
                  background: `linear-gradient(135deg, ${selectedStyle.bgFrom}, ${selectedStyle.bgTo})`,
                }}
              >
                {/* Decorative elements */}
                <div
                  className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10"
                  style={{
                    background: selectedStyle.accentColor,
                    filter: 'blur(40px)',
                    transform: 'translate(20%, -20%)',
                  }}
                />
                <div
                  className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10"
                  style={{
                    background: selectedStyle.accentColor,
                    filter: 'blur(30px)',
                    transform: 'translate(-20%, 20%)',
                  }}
                />

                {/* Content */}
                <div className="relative z-10">
                  <div
                    className="text-sm font-medium mb-4 opacity-80"
                    style={{ color: selectedStyle.accentColor }}
                  >
                    {template.icon} {template.name}
                  </div>
                  <h1
                    className="text-2xl font-bold leading-tight mb-4"
                    style={{ color: selectedStyle.textColor }}
                  >
                    {title}
                  </h1>
                  {subtitle && (
                    <p
                      className="text-sm leading-relaxed opacity-70"
                      style={{ color: selectedStyle.textColor }}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>

                {/* Key points */}
                {headings.length > 0 && (
                  <div className="relative z-10 space-y-2">
                    {headings.map((heading, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-sm"
                        style={{ color: selectedStyle.textColor, opacity: 0.85 }}
                      >
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: selectedStyle.accentColor, color: selectedStyle.bgFrom }}
                        >
                          {i + 1}
                        </span>
                        {heading}
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer */}
                <div
                  className="relative z-10 flex items-center justify-between pt-4 border-t"
                  style={{ borderColor: `${selectedStyle.textColor}20` }}
                >
                  <span className="text-xs opacity-50" style={{ color: selectedStyle.textColor }}>
                    MDskill
                  </span>
                  <span className="text-xs opacity-50" style={{ color: selectedStyle.textColor }}>
                    by Andy
                  </span>
                </div>
              </div>
            </div>

            {/* Style selector */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700">{t('选择风格')}</h3>
              <div className="grid grid-cols-4 gap-2">
                {posterStyles.map((style) => (
                  <button
                    key={style.id}
                    aria-pressed={selectedStyle.id === style.id}
                    onClick={() => setSelectedStyle(style)}
                    className={`
                      aspect-square rounded-xl relative overflow-hidden border-2 transition-all
                      ${selectedStyle.id === style.id ? 'border-blue-500 scale-105 shadow-lg' : 'border-transparent hover:border-gray-300'}
                    `}
                    style={{
                      background: `linear-gradient(135deg, ${style.bgFrom}, ${style.bgTo})`,
                    }}
                  >
                    <span
                      className="poster-label absolute bottom-1 left-0 right-0 text-center font-medium"
                      style={{ color: style.textColor }}
                    >
                      {t(style.name)}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">{t('海报信息')}</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-start gap-2">
                    <span className="text-gray-400 w-12 flex-shrink-0">{t('标题')}</span>
                    <span className="font-medium text-gray-800">{title}</span>
                  </div>
                  {subtitle && (
                    <div className="flex items-start gap-2">
                      <span className="text-gray-400 w-12 flex-shrink-0">{t('副标题')}</span>
                      <span>{subtitle}</span>
                    </div>
                  )}
                  {headings.length > 0 && (
                    <div className="flex items-start gap-2">
                      <span className="text-gray-400 w-12 flex-shrink-0">{t('要点')}</span>
                      <span>{headings.join('、')}</span>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-400">
                {t('海报自动从文章中提取标题、引言和章节要点。修改文章内容后重新打开即可更新。')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        {failed && <p role="alert" className="poster-error">{t('海报生成失败，可重试下载。')}</p>}
        <div className="poster-actions px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {t('取消')}
          </button>
          <button
            onClick={handleDownload}
            aria-disabled={generating}
            aria-busy={generating}
            aria-live="polite"
            className="poster-download flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                {t('生成中...')}
              </>
            ) : (
              <>
                <Download size={14} />
                {t('下载海报')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
