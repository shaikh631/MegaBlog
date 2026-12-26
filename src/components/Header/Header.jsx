import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Logo, LogoutBtn } from '../index'

const ICONS = {
  Home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  'All posts': 'M3 3h8v18H3zM13 3h8v8h-8zM13 13h8v8h-8z',
  'Add post': 'M4 4h16v16H4zM12 8v8M8 12h8',
  Videos: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  Profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  Settings: 'M12 8a4 4 0 100 8 4 4 0 000-8zM19.4 15a1.7 1.7 0 00.34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 00-1.78.5l-.06.06h-3.4l-.06-.07a1.7 1.7 0 00-1.78-.49l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 009.56 15l-.02-.08v-3.4l.07-.06a1.7 1.7 0 00.49-1.78l-.02-.08 2.94-1.7.06.06a1.7 1.7 0 001.88.34l.08-.02h3.4l.06.07a1.7 1.7 0 001.78.49l.08-.02 1.7 2.94-.06.06A1.7 1.7 0 0021.76 15l.02.08v3.4l-.07.06',
}

function Header() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchTerm, setSearchTerm] = useState('')
  const authStatus = useSelector((state) => state.auth.status)
  const userData = useSelector((state) => state.auth.userData)
  const profile = userData?.username ? `/user/${userData.username}` : null

  const submitSearch = (event) => {
    event.preventDefault()
    const query = searchTerm.trim()
    if (query.length >= 2) navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  const items = [
    { name: 'Home', to: '/', active: true },
    { name: 'All posts', to: '/all-posts', active: authStatus },
    { name: 'Add post', to: '/add-post', active: authStatus },
    { name: 'Videos', to: '/videos', active: authStatus },
    { name: 'Profile', to: profile, active: Boolean(authStatus && profile) },
    { name: 'Settings', to: '/settings', active: authStatus },
  ].filter((item) => item.active)

  return (
    <>
      <aside className='fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white md:inset-y-0 md:right-auto md:w-20 md:border-r md:border-t-0'>
        <nav aria-label='Main' className='flex h-16 items-center justify-around md:h-full md:flex-col md:justify-start md:gap-4 md:py-4'>
          {items.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              end
              aria-label={item.name}
              title={item.name}
              className={({ isActive }) => `rounded-2xl p-3 ${isActive ? 'bg-[#000000] text-white' : 'text-neutral-800 hover:bg-neutral-100'}`}
            >
              <svg viewBox='0 0 24 24' className='h-6 w-6' fill='none' stroke='currentColor' strokeWidth='2' strokeLinejoin='round' strokeLinecap='round' aria-hidden='true'>
                <path d={ICONS[item.name]} />
              </svg>
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className='sticky top-0 z-40 flex items-center gap-3 bg-white px-3 py-3 sm:px-6'>
        <Link to='/' aria-label='Vynzo home' className='shrink-0'>
          <span className='hidden sm:block'><Logo width='130px' /></span>
          <span className='block sm:hidden'><Logo width='40px' markOnly /></span>
        </Link>
        <form onSubmit={submitSearch} role='search' className='min-w-0 flex-1'>
          <input
            type='search'
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder='Search people'
            aria-label='Search people'
            minLength={2}
            maxLength={100}
            className='h-12 w-full rounded-2xl bg-neutral-100 px-5 outline-none focus:ring-4 focus:ring-[#000000]/30'
          />
        </form>
        {authStatus ? (
          <details key={pathname} className='relative'>
            <summary aria-label='Account menu' className='flex h-10 w-10 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full bg-[#000000] text-white font-semibold uppercase [&::-webkit-details-marker]:hidden'>
              {userData?.avatar ? <img src={userData.avatar} alt='' className='h-full w-full object-cover' /> : userData?.username?.[0] || 'U'}
            </summary>
            <ul className='absolute right-0 mt-2 w-44 rounded-2xl bg-white p-2 text-sm shadow-lg ring-1 ring-black/10'>
              {profile && <li><Link to={profile} className='block rounded-lg px-3 py-2 hover:bg-neutral-100'>Your profile</Link></li>}
              <li><Link to='/settings' className='block rounded-lg px-3 py-2 hover:bg-neutral-100'>Account settings</Link></li>
              <li className='[&_button]:!w-full [&_button]:!rounded-lg [&_button]:!bg-[#000000] [&_button]:!text-white'><LogoutBtn /></li>
            </ul>
          </details>
        ) : (
          <>
            <Link to='/login' className='rounded-full bg-neutral-100 px-4 py-2 text-sm font-semibold'>Log in</Link>
            <Link to='/signup' className='rounded-full bg-[#000000] px-4 py-2 text-sm font-semibold text-white'>Sign up</Link>
          </>
        )}
      </header>
    </>
  )
}

export default Header