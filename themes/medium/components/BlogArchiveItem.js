import SmartLink from '@/components/SmartLink'
import WritingModeBadge from './WritingModeBadge'

/** Pages group posts by month; readers look for a year, so merge the months. */
export function groupByYear(archivePosts = {}) {
  const years = {}
  for (const posts of Object.values(archivePosts)) {
    for (const post of posts || []) {
      const year = post.date?.start_date?.slice(0, 4) || '未标日期'
      ;(years[year] ||= []).push(post)
    }
  }
  return Object.keys(years)
    .sort((a, b) => b.localeCompare(a))
    .map(year => ({
      year,
      posts: years[year].sort((a, b) =>
        (b.date?.start_date || '').localeCompare(a.date?.start_date || '')
      )
    }))
}

/** Every year between the first and last post, so quiet years stay visible. */
export function ArchiveChart({ groups }) {
  const counts = groups.filter(group => /^\d{4}$/.test(group.year))
  if (counts.length < 2) return null
  const first = Number(counts[counts.length - 1].year)
  const last = Number(counts[0].year)
  const most = Math.max(...counts.map(group => group.posts.length))
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i)
  return (
    <nav className='medium-archive-chart' aria-label='每年的文章数'>
      {years.map(year => {
        const count = counts.find(group => Number(group.year) === year)?.posts.length || 0
        const bar = (
          <>
            <b>{count || ''}</b>
            <i style={{ height: `${(count / most) * 100}%` }} />
            <span>{String(year).slice(2)}</span>
          </>
        )
        return count ? (
          <a key={year} href={`#year-${year}`} aria-label={`${year} 年，${count} 篇`}>{bar}</a>
        ) : (
          <span key={year} className='medium-archive-gap' aria-hidden='true'>{bar}</span>
        )
      })}
    </nav>
  )
}

/** 归档分组：一年一组 */
export default function BlogArchiveItem({ year, posts }) {
  return (
    <section className='medium-archive-group' id={`year-${year}`}>
      <h2 className='medium-archive-year'>{year}</h2>
      <ul className='medium-archive-list'>
        {posts.map(post => (
          <li key={post.id} className='medium-archive-row'>
            <time className='medium-archive-date' dateTime={post.date?.start_date}>
              {post.date?.start_date?.slice(5)}
            </time>
            <SmartLink href={post.href} className='medium-archive-link'>{post.title}</SmartLink>
            <WritingModeBadge writingMode={post.writingMode} />
          </li>
        ))}
      </ul>
    </section>
  )
}
