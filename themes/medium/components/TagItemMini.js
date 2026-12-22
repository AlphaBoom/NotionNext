import SmartLink from '@/components/SmartLink'

const TagItemMini = ({ tag, selected = false, sized = false }) => (
  <SmartLink
    href={selected ? '/' : `/tag/${encodeURIComponent(tag.name)}`}
    aria-current={selected ? 'page' : undefined}
    className={`medium-tag-link ${selected ? 'is-selected' : ''}`}
    // Frequent topics read larger; eight posts and more share the largest size.
    style={sized ? { fontSize: 15 + Math.min(tag.count || 1, 8) * 1.5 } : undefined}
  >
    {tag.name}
    {tag.count > 0 && <sup>{tag.count}</sup>}
  </SmartLink>
)

export default TagItemMini
