import { fireEvent, render, screen } from '@testing-library/react'
import AiSummary from '@/themes/medium/components/AiSummary'

const preferenceKey = 'notionnext:ai-summary-collapsed'

beforeEach(() => window.localStorage.clear())

it('renders no section or spacing for a missing or blank summary', () => {
  const { container, rerender } = render(<AiSummary />)
  for (const summary of [undefined, null, '', ' \n ', [], {}]) {
    rerender(<AiSummary summary={summary} />)
    expect(container).toBeEmptyDOMElement()
  }
})

const button = action => screen.getByRole('button', { name: `AI 摘要 ${action}` })
const content = action =>
  document.getElementById(button(action).getAttribute('aria-controls'))

it('previews the supplied plain text and opens it without interpreting markup', () => {
  const { container } = render(<AiSummary summary={'第一段\n\n<script>alert(1)</script>'} />)
  expect(button('展开全文')).toHaveAttribute('aria-expanded', 'false')
  expect(content('展开全文')).toHaveClass('is-clamped')
  expect(content('展开全文').textContent).toBe('第一段\n\n<script>alert(1)</script>')
  expect(container.querySelector('script')).toBeNull()
  fireEvent.click(button('展开全文'))
  expect(button('收起')).toHaveAttribute('aria-expanded', 'true')
  expect(content('收起')).not.toHaveClass('is-clamped')
  expect(window.localStorage.getItem(preferenceKey)).toBe('false')
  fireEvent.click(button('收起'))
  expect(content('展开全文')).toHaveClass('is-clamped')
  expect(window.localStorage.getItem(preferenceKey)).toBe('true')
})

it('remembers an opened summary when visiting another article or refreshing', () => {
  const first = render(<AiSummary summary='文章一的摘要' />)
  fireEvent.click(button('展开全文'))
  first.unmount()
  const second = render(<AiSummary summary='文章二的摘要' />)
  expect(content('收起')).not.toHaveClass('is-clamped')
  fireEvent.click(button('收起'))
  second.unmount()
  render(<AiSummary summary='文章二的摘要' />)
  expect(content('展开全文')).toHaveClass('is-clamped')
})

it('still opens when the browser blocks reading and writing local storage', () => {
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  render(<AiSummary summary='摘要' />)
  fireEvent.click(button('展开全文'))
  expect(content('收起')).not.toHaveClass('is-clamped')
  fireEvent.click(button('收起'))
  expect(content('展开全文')).toHaveClass('is-clamped')
})
