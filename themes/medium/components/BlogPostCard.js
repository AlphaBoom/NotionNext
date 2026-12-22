import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import SmartLink from '@/components/SmartLink'
import TwikooCommentCount from '@/components/TwikooCommentCount'
import { siteConfig } from '@/lib/config'
import { getCoverThumbnailUrl } from '@/lib/db/notion/mapImage'
import CONFIG from '../config'
import WritingModeBadge from './WritingModeBadge'
import TextPostCover from './TextPostCover'
import SearchHighlight from './SearchHighlight'

// Dates are stored as YYYY-MM-DD; the day leads and the year supports it.
const PostDate = ({ value }) => {
  if (!value) return <span className='medium-post-date' />
  return (
    <time className='medium-post-date' dateTime={value}>
      <b>{value.slice(5)}</b>
      <span>{value.slice(0, 4)}</span>
    </time>
  )
}

const BlogPostCard = ({ post, priority = false, searchKeyword }) => {
  const summary =
    searchKeyword && post.searchExcerpt ? post.searchExcerpt : post.summary
  const showCover = siteConfig('MEDIUM_POST_LIST_COVER', null, CONFIG)
  const cover = post.pageCoverThumbnail
  const showTextCover =
    !cover && siteConfig('MEDIUM_POST_AUTO_COVER', null, CONFIG)
  const hasCover = showCover && (cover || showTextCover)
  return (
    <article
      className={`medium-post ${hasCover ? 'medium-post-with-cover' : ''}`}
    >
      <PostDate value={post.date?.start_date} />
      <div className='medium-post-copy'>
        <h2>
          <SmartLink href={post.href} className='medium-post-title-link'
            analytics={{ event: 'select_content', content_type: 'article', content_id: post.id, placement: 'post_card_title' }}>
            {siteConfig('POST_TITLE_ICON') && (
              <NotionIcon icon={post.pageIcon} />
            )}
            <SearchHighlight text={post.title} keyword={searchKeyword} />
          </SmartLink>
        </h2>
        {summary && (
          <p className='medium-post-summary'>
            <SearchHighlight text={summary} keyword={searchKeyword} />
          </p>
        )}
        <div className='medium-post-meta'>
          {siteConfig('MEDIUM_POST_LIST_CATEGORY', null, CONFIG) &&
            post.category && (
              <SmartLink
                href={`/category/${encodeURIComponent(post.category)}`}
              >
                {post.category}
              </SmartLink>
            )}
          <WritingModeBadge writingMode={post.writingMode} />
          <TwikooCommentCount post={post} />
          {siteConfig('MEDIUM_POST_LIST_TAG', null, CONFIG) &&
            post.tagItems?.slice(0, 2).map(tag => (
              <SmartLink
                key={tag.name}
                className='medium-post-tag'
                href={`/tag/${encodeURIComponent(tag.name)}`}
              >
                {tag.name}
              </SmartLink>
            ))}
        </div>
      </div>
      {hasCover && (
        <SmartLink
          href={post.href}
          className='medium-post-cover'
          analytics={{ event: 'select_content', content_type: 'article', content_id: post.id, placement: 'post_card_cover' }}
          tabIndex={-1}
          aria-hidden='true'
        >
          {cover ? (
            <LazyImage
              // Request Notion attachment covers for a 180px slot at 2x density.
              src={getCoverThumbnailUrl(cover, 360)}
              width={360}
              height={240}
              alt={post.title}
              priority={priority}
            />
          ) : (
            <TextPostCover post={post} />
          )}
        </SmartLink>
      )}
    </article>
  )
}
export default BlogPostCard
