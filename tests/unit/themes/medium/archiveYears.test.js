import { render, screen } from '@testing-library/react'
import {
  ArchiveChart,
  groupByYear
} from '@/themes/medium/components/BlogArchiveItem'

const post = (id, start_date) => ({ id, title: id, date: { start_date } })

it('merges monthly groups into years, newest first', () => {
  const groups = groupByYear({
    '2024-01': [post('b', '2024-01-02')],
    '2026-12': [post('d', '2026-12-01')],
    '2024-06': [post('c', '2024-06-09')]
  })
  expect(groups.map(group => group.year)).toEqual(['2026', '2024'])
  expect(groups[1].posts.map(item => item.id)).toEqual(['c', 'b'])
  expect(groupByYear()).toEqual([])
})

it('charts quiet years as gaps and links only the years with posts', () => {
  const { container } = render(
    <ArchiveChart
      groups={groupByYear({
        a: [post('a', '2024-01-02')],
        b: [post('b', '2026-01-02'), post('c', '2026-02-02')]
      })}
    />
  )
  expect(
    screen.getAllByRole('link').map(link => link.getAttribute('href'))
  ).toEqual(['#year-2024', '#year-2026'])
  expect(container.querySelectorAll('.medium-archive-gap')).toHaveLength(1)
})
