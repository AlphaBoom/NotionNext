import { useGlobal } from '@/lib/global'
import CategoryItem from './CategoryItem'

/** 分类 */
const CategoryGroup = ({ currentCategory, categoryOptions, heading: Heading = 'h2' }) => {
  const { locale } = useGlobal()
  if (!categoryOptions?.length) return null
  return (
    <section id='category-list' className='medium-taxonomy'>
      <Heading>{locale.COMMON.CATEGORY}</Heading>
      <div className='medium-tag-cloud'>
        {categoryOptions.map(category => (
          <CategoryItem
            key={category.name}
            selected={currentCategory === category.name}
            category={category.name}
            categoryCount={category.count}
          />
        ))}
      </div>
    </section>
  )
}

export default CategoryGroup
