import Comment from '@/components/Comment'
import Live2D from '@/components/Live2D'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { createContext, useContext, useEffect, useState } from 'react'
import ArticleAround from './components/ArticleAround'
import ArticleInfo from './components/ArticleInfo'
import AiSummary from './components/AiSummary'
import { ArticleLock } from './components/ArticleLock'
import BlogArchiveItem, { ArchiveChart, groupByYear } from './components/BlogArchiveItem'
import BlogPostBar from './components/BlogPostBar'
import BlogPostListPage from './components/BlogPostListPage'
import BlogPostListScroll from './components/BlogPostListScroll'
import BottomMenuBar from './components/BottomMenuBar'
import Catalog from './components/Catalog'
import CategoryGroup from './components/CategoryGroup'
import Footer from './components/Footer'
import RouteTransition from './components/RouteTransition'
import SearchPage from './components/SearchPage'
import TagGroups from './components/TagGroups'
import TagItemMini from './components/TagItemMini'
import TocDrawer from './components/TocDrawer'
import TopNavBar from './components/TopNavBar'
import HomeIntro from './components/HomeIntro'
import RewardProvider, { useReward } from './reward/components/RewardProvider'
import CONFIG from './config'
import { Style } from './style'

// 主题全局状态
const ThemeGlobalMedium = createContext()
export const useMediumGlobal = () => useContext(ThemeGlobalMedium)

/**
 * 基础布局
 * 正文居中，宽屏目录位于外侧留白区域
 * @returns {JSX.Element}
 * @constructor
 */
const LayoutBase = props => (
  <RewardProvider><MediumLayout {...props} /></RewardProvider>
)

const MediumLayout = props => {
  const { active: rewardActive } = useReward()
  const { children, post, lock } = props
  const { fullWidth } = useGlobal()
  const router = useRouter()
  const [tocVisible, changeTocVisible] = useState(false)
  const hasToc = !lock && post?.toc?.length > 0

  useEffect(() => {
    changeTocVisible(false)
  }, [router.asPath])

  return (
    <ThemeGlobalMedium.Provider value={{ tocVisible, changeTocVisible }}>
      <Style />
      <div id='theme-medium' data-reward-theme={rewardActive ? 'new-game' : undefined} className={`medium-site ${rewardActive ? 'medium-newgame' : ''} ${post ? 'medium-reading' : ''} ${fullWidth ? 'medium-full-width' : ''}`}>
        <a className='medium-skip-link' href='#container-inner'>跳至内容</a>
        <TopNavBar {...props} />
        <div id='wrapper' className='medium-layout'>
          <main id='container-inner' tabIndex={-1}>
            <RouteTransition>
              <BlogPostBar {...props} />
              {children}
            </RouteTransition>
          </main>
          {hasToc && !fullWidth && (
            <aside className='medium-desktop-toc' aria-label='文章目录'>
              <Catalog key={post.id} toc={post.toc} />
            </aside>
          )}
        </div>
        {hasToc && <TocDrawer post={post} />}
        <Footer />
        <BottomMenuBar {...props} />
        <Live2D />
      </div>
    </ThemeGlobalMedium.Provider>
  )
}

/**
 * 首页
 * 首页就是一个博客列表
 * @param {*} props
 * @returns
 */
const LayoutIndex = props => {
  return (
    <>
      <HomeIntro {...props} />
      <LayoutPostList {...props} />
    </>
  )
}

/**
 * 博客列表
 * @returns
 */
const LayoutPostList = props => {
  return (
    <>
      {siteConfig('POST_LIST_STYLE', 'page', props.NOTION_CONFIG) === 'page' ? (
        <BlogPostListPage {...props} />
      ) : (
        <BlogPostListScroll {...props} />
      )}
    </>
  )
}

/**
 * 文章详情
 * @param {*} props
 * @returns
 */
const LayoutSlug = props => {
  const { post, prev, next, lock, validPassword } = props
  const router = useRouter()
  const showTags = Boolean(
    siteConfig('MEDIUM_POST_DETAIL_TAG', null, CONFIG) && post?.tagItems?.length
  )
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000
  useEffect(() => {
    // 404
    if (!post) {
      setTimeout(
        () => {
          if (isBrowser) {
            const article = document.querySelector(
              '#article-wrapper #notion-article'
            )
            if (!article) {
              router.push('/404').then(() => {
                console.warn('找不到页面', router.asPath)
              })
            }
          }
        },
        waiting404
      )
    }
  }, [post])

  return (
    <div>
      {/* 文章锁 */}
      {lock && <ArticleLock validPassword={validPassword} />}

      {!lock && post && (
        <div>
          {/* 文章信息 */}
          <ArticleInfo {...props} />

          {/* Notion文章主体 */}
          <article id='article-wrapper' aria-label={post.title}>
            <AiSummary summary={post.aiSummary} />
            {post && <NotionPage post={post} />}
          </article>

          {/* 文章底部区域  */}
          <section className='medium-article-end'>
            {/* 分享 */}
            <ShareBar post={post} />
            {/* 文章标签；分类在标题下方 */}
            {showTags && (
              <div className='medium-article-tags'>
                {post.tagItems.map(tag => (
                  <TagItemMini key={tag.name} tag={{ name: tag.name }} />
                ))}
              </div>
            )}
            {/* 上一篇下一篇文章 */}
            {post?.type === 'Post' && <ArticleAround prev={prev} next={next} />}
            {/* 评论区 */}
            {post.type === 'Post' && post.status === 'Published' && (
              <Comment frontMatter={post} />
            )}
          </section>

        </div>
      )}
    </div>
  )
}

/**
 * 搜索
 * @param {*} props
 * @returns
 */
const LayoutSearch = SearchPage

/**
 * 归档
 * @param {*} props
 * @returns
 */
const LayoutArchive = props => {
  const { locale } = useGlobal()
  const groups = groupByYear(props.archivePosts)
  const total = groups.reduce((sum, group) => sum + group.posts.length, 0)
  return (
    <div className='medium-archive'>
      <header className='medium-list-heading'>
        <h1>{locale.NAV.ARCHIVE}<span>{total} 篇</span></h1>
      </header>
      <ArchiveChart groups={groups} />
      {groups.map(group => (
        <BlogArchiveItem key={group.year} {...group} />
      ))}
    </div>
  )
}

/**
 * 404
 * @param {*} props
 * @returns
 */
const Layout404 = () => {
  return (
    <div className='medium-not-found'>
      <p className='medium-not-found-code' aria-hidden='true'>404</p>
      <h1>未找到页面</h1>
      <p>
        这可能是链接发生了变化，或页面暂时无法从 Notion 加载。您可以返回首页，
        也可以前往 Notion 公开页面寻找原始内容。
      </p>
      <div className='medium-not-found-actions'>
        <SmartLink href='/' className='medium-button'>返回首页</SmartLink>
        <a
          href='https://alphaboom.notion.site/alphaboom/32c16f6bb85e4e949eba49dee2d73a5c?v=e7c99abff7b6444683b94893a4f838a1'
          target='_blank'
          rel='noopener noreferrer'
          className='medium-button is-secondary'>
          访问 Notion 公开页面
        </a>
      </div>
    </div>
  )
}

/** 分类列表 */
const LayoutCategoryIndex = props => (
  <div className='medium-taxonomy-page'>
    <CategoryGroup {...props} heading='h1' />
  </div>
)

/** 标签列表 */
const LayoutTagIndex = props => (
  <div className='medium-taxonomy-page'>
    <TagGroups {...props} heading='h1' />
  </div>
)

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
