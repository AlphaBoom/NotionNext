import { siteConfig } from '@/lib/config'
import SmartLink from '@/components/SmartLink'

export default function LogoBar(props) {
  return (
    <div id='top-wrapper' className='medium-logo-bar'>
      <SmartLink href='/' className='logo' analytics={{ event: 'navigation_click', placement: 'logo' }}>
        {siteConfig('TITLE')}
      </SmartLink>
    </div>
  )
}
