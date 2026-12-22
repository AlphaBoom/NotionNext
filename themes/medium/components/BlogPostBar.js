import { useGlobal } from '@/lib/global'

/** 分类、标签列表页的标题 */
export default function BlogPostBar({ tag, category, postCount }) {
  const { locale } = useGlobal()
  const name = tag || category
  if (!name) return null
  return (
    <header className='medium-list-heading'>
      <p>{tag ? locale.COMMON.TAGS : locale.COMMON.CATEGORY}</p>
      <h1>{name}{postCount > 0 && <span>{postCount} 篇</span>}</h1>
    </header>
  )
}
