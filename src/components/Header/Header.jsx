import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {Container, Logo, LogoutBtn} from '../index'

function Header() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const authStatus = useSelector((state) => state.auth.status)
  const userData = useSelector((state) => state.auth.userData)
 
  const submitSearch = (event) => {
    event.preventDefault()
    const query = searchTerm.trim()
    if (query.length >= 2) {
      navigate(`/search?q=${encodeURIComponent(query)}`)
    }
  }

  const navItems = [
    {
      name: 'Home',
      slug: "/",
      active: true
    }, 
    {
      name: "Login",
      slug: "/login",
      active: !authStatus,
  },
  {
      name: "Signup",
      slug: "/signup",
      active: !authStatus,
  },
  {
      name: "All Posts",
      slug: "/all-posts",
      active: authStatus,
  },
  {
      name: "Add Post",
      slug: "/add-post",
      active: authStatus,
  },
  {
      name: "Profile",
      slug: userData?.username ? `/user/${userData.username}` : "/",
      active: Boolean(authStatus && userData?.username),
  },
  ]


  return (
    <header className='sticky top-0 z-50 bg-white shadow-md border-b border-gray-200'>
      <Container>
        <nav className='flex flex-wrap items-center justify-between gap-3 py-4'>
          <div className='flex items-center'>
            <Link to='/' className='flex items-center gap-2 hover:opacity-80 transition-opacity'>
              <Logo width='70px' />
              {/* <span className='text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>MegaBlog</span> */}
            </Link>
          </div>
          <form
            onSubmit={submitSearch}
            role='search'
            className='order-3 flex w-full max-w-xl gap-2 sm:order-none sm:mx-4 sm:flex-1'
          >
            <input
              type='search'
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder='Search people'
              aria-label='Search users'
              minLength={2}
              maxLength={100}
              className='min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100'
            />
            <button
              type='submit'
              className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700'
            >
              Search
            </button>
          </form>
          <ul className='flex flex-wrap items-center justify-end gap-0 sm:gap-1'>
            {navItems.map((item) => 
            item.active ? (
              <li key={item.name}>
                <button
                onClick={() => navigate(item.slug)}
                className='rounded-lg px-2 py-2 text-xs font-medium text-gray-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:px-4 sm:text-sm'
                >{item.name}</button>
              </li>
            ) : null
            )}
            {authStatus && (
              <li>
                <LogoutBtn />
              </li>
            )}
          </ul>
        </nav>
      </Container>
    </header>
  )
}

export default Header