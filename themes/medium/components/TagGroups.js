import { useGlobal } from '@/lib/global'
import TagItemMini from './TagItemMini'

/** 常用标签放大，只用过一次的收进折叠栏 */
const TagGroups = ({ tagOptions, currentTag, heading: Heading = 'h2' }) => {
  const { locale } = useGlobal()
  if (!tagOptions?.length) return null
  const frequent = tagOptions.filter(tag => tag.count > 1)
  const single = tagOptions.filter(tag => !(tag.count > 1))
  const render = (tags, sized) =>
    tags.map(tag => (
      <TagItemMini key={tag.name} tag={tag} sized={sized} selected={tag.name === currentTag} />
    ))
  return (
    <section id='tags-group' className='medium-taxonomy'>
      <Heading>{locale.COMMON.TAGS}</Heading>
      {frequent.length > 0 && <div className='medium-tag-cloud'>{render(frequent, true)}</div>}
      {single.length > 0 &&
        (frequent.length > 0 ? (
          <details className='medium-tag-rest'>
            <summary>只用过一次的标签，{single.length} 个</summary>
            <div className='medium-tag-cloud'>{render(single)}</div>
          </details>
        ) : (
          <div className='medium-tag-cloud'>{render(single)}</div>
        ))}
    </section>
  )
}

export default TagGroups
