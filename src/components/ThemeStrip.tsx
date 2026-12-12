import { useLayoutEffect, useRef } from 'react'
import { allTemplates, type Template } from '../templates'
import { useLocale } from '../locale'
import { ArrowLeftRight, Grid2X2 } from 'lucide-react'

type Props = {
  current: Template
  previous?: Template
  onChoose: (theme: Template) => void
  onOpen: () => void
}

const featured = [
  'apple-light',
  'wechat-elegant',
  'hische-editorial',
  'guardian',
  'apple-dark',
  'playful',
  'zen',
  'github-light',
].map((id) => allTemplates.find((item) => item.id === id)!)

function revealTheme(button: HTMLButtonElement) {
  const row = button.parentElement
  if (!row || row.scrollWidth <= row.clientWidth) return

  // Keep the focus outline within the rail without scrolling the page.
  const bounds = row.getBoundingClientRect()
  const item = button.getBoundingClientRect()
  const inset = 4
  if (item.left < bounds.left + inset) row.scrollLeft += item.left - bounds.left - inset
  else if (item.right > bounds.right - inset) row.scrollLeft += item.right - bounds.right + inset
}

export default function ThemeStrip({ current, previous, onChoose, onOpen }: Props) {
  const { t, english } = useLocale()
  const themes = featured.includes(current) ? featured : [current, ...featured]
  const row = useRef<HTMLDivElement>(null)
  const library = t('所有主题') + ' · ' + allTemplates.length

  // Choosing a theme can reveal Compare and change the available width.
  useLayoutEffect(() => {
    const target = row.current?.querySelector<HTMLButtonElement>('button:focus')
      ?? row.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if (target) revealTheme(target)
  }, [current, previous, english])

  return (
    <div className="shelf" role="group" aria-label={t('选择主题')}>
      <button className="show-themes" onClick={onOpen} aria-label={library} title={library}>
        <Grid2X2 size={16} />
        <span><span className="library-label">{t('所有主题')} · </span>{allTemplates.length}</span>
      </button>
      <div className="theme-row" ref={row}>
        {themes.map((theme) => (
          <button
            key={theme.id}
            aria-pressed={current === theme}
            onFocus={({ currentTarget }) => {
              if (currentTarget.matches(':focus-visible')) revealTheme(currentTarget)
            }}
            onClick={() => onChoose(theme)}
            title={t(theme.description)}
          >
            <b
              aria-hidden="true"
              style={{
                fontFamily: theme.styles.titleFont,
                color: theme.styles.titleColor,
                backgroundColor: theme.styles.backgroundColor,
              }}
            >
              Aa
            </b>
            {t(theme.name)}
          </button>
        ))}
      </div>
      {previous && (
        <button
          className="compare"
          onClick={() => onChoose(previous)}
          title={t('对比上一个主题') + ' · ' + t(previous.name)}
          aria-label={t('对比上一个主题') + ' · ' + t(previous.name)}
        >
          <ArrowLeftRight size={16} />
          {english ? 'Compare' : '对比'}
        </button>
      )}
    </div>
  )
}
