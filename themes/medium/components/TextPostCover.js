// Latin letters take roughly half the width of a CJK character at the same font size.
const LONG_TITLE_WIDTH = 26

export function getTitleWidth(title = '') {
  return Array.from(title).reduce(
    (width, char) => width + (/[\u2E80-\uFFEF]/.test(char) ? 1 : 0.55),
    0
  )
}

// Render from article metadata so covers are immediate, deterministic and editable in Notion.
const TextPostCover = ({ post }) => {
  const category = post.category || post.tagItems?.[0]?.name || '随笔'
  const tone = Array.from(category).reduce((sum, char) => sum + char.codePointAt(0), 0) % 3
  const title = post.title || '未命名文章'
  const long = getTitleWidth(title) > LONG_TITLE_WIDTH

  return (
    <span className={`medium-text-cover medium-text-cover-tone-${tone}${long ? ' medium-text-cover-long' : ''}`}>
      <span className='medium-text-cover-category'>{category}</span>
      <span className='medium-text-cover-title'>{title}</span>
      {post.summary && <span className='medium-text-cover-summary'>{post.summary}</span>}
    </span>
  )
}

export default TextPostCover
