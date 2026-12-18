import { render } from '@testing-library/react'
import TextPostCover, { getTitleWidth } from '@/themes/medium/components/TextPostCover'

it('counts Latin letters as narrower than CJK characters', () => {
  expect(getTitleWidth('文字封面')).toBe(4)
  expect(getTitleWidth('Bot')).toBeCloseTo(1.65)
})

it('gives very long titles a compact layout so they are not cut off', () => {
  const { container, rerender } = render(<TextPostCover post={{ title: '日本生活-启程篇', category: '生活' }} />)
  expect(container.firstChild).not.toHaveClass('medium-text-cover-long')
  rerender(<TextPostCover post={{ title: 'Personal Bot 该干点什么？从 Claude Duet 说起，再聊聊别家的产品', category: '随想' }} />)
  expect(container.firstChild).toHaveClass('medium-text-cover-long')
})
