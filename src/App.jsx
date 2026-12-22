import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import './App.css'
import authService from "./services/auth.js"
import {authCheckFailed, login, logout} from "./store/authSlice"
import { Footer, Header } from './components'
import { Outlet } from 'react-router-dom'

function App() {
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState("")
  const dispatch = useDispatch()

  useEffect(() => {
    const handleExpiredSession = () => dispatch(logout())
    window.addEventListener("auth:session-expired", handleExpiredSession)

    authService.getCurrentUser()
    .then((userData) => {
      if (userData) {
        dispatch(login({ userData }))
      } else {
        dispatch(logout())
      }
    })
    .catch((error) => {
      console.error("Unable to restore the current session:", error)
      setAuthError(error.message)
      dispatch(authCheckFailed())
    })
    .finally(() => setLoading(false))
    return () => window.removeEventListener("auth:session-expired", handleExpiredSession)
  }, [dispatch])

  return !loading ? (
    <div className='min-h-screen w-full bg-white pb-16 md:pb-0 md:pl-20'>
      <Header />
      {authError && (
        <p className="bg-red-50 px-4 py-2 text-center text-sm text-red-700" role="alert">
          Unable to verify your session: {authError}
        </p>
      )}
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  ) : null
}

export default App;