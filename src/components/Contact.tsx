import { useState, useRef } from 'react'
import { useLocale } from '../locale'

export default function Contact() {
  const { t } = useLocale()
  const manual = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText('AIPMAndy')
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      manual.current?.showModal()
      manual.current?.querySelector('input')?.select()
    }
  }
  return (
    <footer className="contact">
      <span>
        {t('微信')} <b>AIPMAndy</b>{' '}
        <button onClick={copy} aria-live="polite">
          {t(copied ? '已复制' : '复制')}
        </button>
      </span>
      <a href="https://x.com/AIPMAndy" aria-label="X @AIPMAndy">X ↗</a>
      <a href="https://metaver.vip/">{t('个人官网')}</a>
      <a href="https://www.a6no1.cn/">{t('公司官网')}</a>
      <a href="https://github.com/AIPMAndy/MDskill-Web">GitHub ↗</a>
      <dialog ref={manual}>
        <form method="dialog">
          <label>
            {t('请手动复制')}
            <input readOnly value="AIPMAndy" onFocus={(e) => e.currentTarget.select()} />
          </label>
          <button>{t('关闭')}</button>
        </form>
      </dialog>
    </footer>
  )
}
