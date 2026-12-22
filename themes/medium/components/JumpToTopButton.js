import CONFIG from '../config'
import { siteConfig } from '@/lib/config'
import { useEffect, useState } from 'react'

const SHOW_AFTER = 500

/**
 * 回到顶部。下滑一段后才出现，不在页面开头挡住内容。
 * @param className 附加样式
 */
const JumpToTopButton = ({ className = '' }) => {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  if (!siteConfig('MEDIUM_WIDGET_TO_TOP', null, CONFIG) || !visible) return null
  const scrollToTop = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  }
  return (
    <button type='button' aria-label='回到顶部' className={className} onClick={scrollToTop}>
      <i className='fas fa-chevron-up' aria-hidden='true' />
    </button>
  )
}

export default JumpToTopButton
