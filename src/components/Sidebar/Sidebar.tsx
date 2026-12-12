import { useLocale } from '../../locale'
import React, { useEffect, useState } from 'react'
import { allTemplates, type Template } from '../../templates'
import { Check, ChevronDown, Layers2, X } from 'lucide-react'

interface SidebarProps {
  currentTemplate: Template
  onSelectTemplate: (template: Template) => void
  isOpen: boolean
  onClose: () => void
}

const categories = [
  { id: 'all', label: '全部风格' },
  { id: 'minimal', label: '极简' },
  { id: 'business', label: '商务' },
  { id: 'creative', label: '创意' },
  { id: 'tech', label: '科技' },
  { id: 'story', label: '叙事' },
]

const featuredIds = ['apple-light', 'wechat-elegant', 'minimal-pro', 'github-light', 'medium']
const orderedTemplates = [...allTemplates].sort((a, b) => {
  const rank = (id: string) => (featuredIds.includes(id) ? featuredIds.indexOf(id) : featuredIds.length)
  return rank(a.id) - rank(b.id)
})

export default function Sidebar({ currentTemplate, onSelectTemplate, isOpen, onClose }: SidebarProps) {
  const { t } = useLocale()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const field = React.useRef<HTMLInputElement>(null)
  const templates = orderedTemplates.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      [item.id, item.name, t(item.name), t(item.description)]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  useEffect(() => {
    if (!isOpen) return
    const prev = document.activeElement as HTMLElement
    field.current?.focus()
    return () => prev?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const items = field.current?.closest('aside')?.querySelectorAll<HTMLElement>('button, input, select')
      if (!items?.length) return
      const first = items[0],
        last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  return (
    <>
      {isOpen && (
        <button tabIndex={-1} className="sidebar-overlay" onClick={onClose} aria-label={t('关闭模板库')} />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        className={`template-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label={t('排版模板库')}
      >
        <div className="sidebar-heading">
          <div>
            <h2>
              {t('排版模板')}
              <span>{allTemplates.length}</span>
            </h2>
          </div>
          <button className="icon-button sidebar-close" onClick={onClose} aria-label={t('关闭模板库')}>
            <X size={18} />
          </button>
        </div>
        <input
          type="search"
          className="theme-search"
          placeholder={t('搜索主题')}
          aria-label={t('搜索主题')}
          ref={field}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="template-filter">
          <Layers2 size={15} aria-hidden="true" />
          <select
            aria-label={t('筛选模板风格')}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {t(item.label)}
              </option>
            ))}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
        <div className="template-list">
          {!templates.length && <p>{t('没有匹配的主题')}</p>}
          {templates.map((template) => {
            const active = template.id === currentTemplate.id
            const styles = template.styles
            return (
              <button
                key={template.id}
                className={`template-option ${active ? 'is-selected' : ''}`}
                aria-pressed={active}
                title={t(template.description)}
                onClick={() => {
                  onSelectTemplate(template)
                  onClose()
                }}
              >
                <span
                  className="template-swatch"
                  aria-hidden="true"
                  style={{
                    background: styles.backgroundColor,
                    color: styles.titleColor,
                    fontFamily: styles.titleFont,
                  }}
                >
                  <span>Aa</span>
                  <i style={{ background: styles.h2Color }} />
                  <i style={{ background: styles.bodyColor }} />
                </span>
                <span className="template-description">
                  <strong>{t(template.name)}</strong>
                  <span>{t(template.description)}</span>
                </span>
                {active && (
                  <span className="template-check">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </aside>
    </>
  )
}
