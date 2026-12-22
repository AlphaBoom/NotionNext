import SmartLink from '@/components/SmartLink'
import NotionIcon from '@/components/NotionIcon'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import CONFIG from '../config'
import WritingModeBadge from './WritingModeBadge'

// Notion days arrive as 2026-12-1; lists already show 2026-12-01.
export const padDay = day =>
  typeof day === 'string' ? day.replace(/-(\d)(?=-|$)/g, '-0$1') : day

export default function ArticleInfo({ post }) {
  const { locale } = useGlobal()
  const showStats = typeof post?.wordCount === 'number' && typeof post?.readTime === 'number'
  const showCategory = siteConfig('MEDIUM_POST_DETAIL_CATEGORY', null, CONFIG) && post?.category
  const updated = post?.lastEditedDay && post.lastEditedDay !== post.publishDay
  return (
    <header className='medium-article-header'>
      <SmartLink href='/' className='medium-back-link'>← 所有文章</SmartLink>
      <h1>{siteConfig('POST_TITLE_ICON') && <NotionIcon icon={post?.pageIcon} />}{post?.title}</h1>
      <dl className='medium-rx medium-article-rx'>
        {post?.publishDay && <div><dt>日期</dt><dd>{padDay(post.publishDay)}</dd></div>}
        {updated && <div><dt>更新</dt><dd>{padDay(post.lastEditedDay)}</dd></div>}
        {showCategory && (
          <div>
            <dt>分类</dt>
            <dd><SmartLink href={`/category/${encodeURIComponent(post.category)}`}>{post.category}</SmartLink></dd>
          </div>
        )}
        {post?.writingMode && <div className='medium-rx-mode'><dt>成分</dt><dd><WritingModeBadge writingMode={post.writingMode} /></dd></div>}
        {showStats && <div><dt>用量</dt><dd>{post.wordCount.toLocaleString()} 字，约 {post.readTime} {locale.COMMON.MINUTE}</dd></div>}
      </dl>
    </header>
  )
}
