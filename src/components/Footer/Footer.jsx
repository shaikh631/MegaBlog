import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Logo from '../Logo'

function Footer() {
  const authStatus = useSelector((state) => state.auth.status)
  const links = authStatus
    ? [['Home', '/'], ['All posts', '/all-posts'], ['Add post', '/add-post']]
    : [['Home', '/'], ['Log in', '/login'], ['Sign up', '/signup']]

  return (
    <footer className='border-t border-neutral-200 bg-white px-4 py-8'>
      <div className='mx-auto flex max-w-7xl flex-col items-center gap-4 sm:flex-row sm:justify-between'>
        <Link to='/' aria-label='Vynzo home'>
          <Logo width='110px' />
        </Link>
        <nav aria-label='Footer'>
          <ul className='flex gap-6 text-sm font-semibold text-neutral-700'>
            {links.map(([name, to]) => (
              <li key={to}>
                <Link to={to} className='hover:text-black hover:underline'>{name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className='text-sm text-neutral-500'>&copy; {new Date().getFullYear()} Vynzo</p>
      </div>
    </footer>
  )
}

export default Footer