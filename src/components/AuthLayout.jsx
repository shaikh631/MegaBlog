import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

export default function Protected({ children, authentication = true }) {
    const navigate = useNavigate()
    const authStatus = useSelector((state) => state.auth.status)
    const initialized = useSelector((state) => state.auth.initialized)
    const verificationFailed = useSelector((state) => state.auth.verificationFailed)
    const isAuthorized = authStatus === authentication

    useEffect(() => {
        if (initialized && !verificationFailed && !isAuthorized) {
            navigate(authentication ? "/login" : "/")
        }
    }, [authentication, initialized, isAuthorized, navigate, verificationFailed])

    if (authentication && !authStatus && verificationFailed) {
        return (
            <div className="mx-auto max-w-xl px-4 py-24 text-center">
                <p className="mb-5 text-neutral-700" role="alert">
                    Unable to verify your session. Check your connection and try again.
                </p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="rounded-full bg-black px-6 py-3 font-semibold text-white"
                >
                    Retry
                </button>
            </div>
        )
    }

    if (!initialized) {
        return <h1>Loading...</h1>
    }

    return isAuthorized ? <>{children}</> : <h1>Loading...</h1>
}
