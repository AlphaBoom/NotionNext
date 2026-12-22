import SmartLink from '@/components/SmartLink'

export default function CategoryItem({ selected, category, categoryCount }) {
  return (
    <SmartLink
      href={`/category/${encodeURIComponent(category)}`}
      aria-current={selected ? 'page' : undefined}
      className={`medium-category-link ${selected ? 'is-selected' : ''}`}
    >
      {category}
      {categoryCount > 0 && <sup>{categoryCount}</sup>}
    </SmartLink>
  )
}
