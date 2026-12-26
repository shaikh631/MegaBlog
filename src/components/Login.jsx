import { useState } from 'react'
import { Button, Input } from "./index"
import Logo from './Logo'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login as authlogin } from '../store/authSlice'
import { useDispatch } from 'react-redux'
import { useForm } from "react-hook-form"
import authService from '../services/auth.js'

const FIELD = "!rounded-2xl !border-neutral-300 focus:!ring-2 focus:!ring-black"

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()
  const [error, setError] = useState("")

  const login = async (data) => {
    setError("")
    try {
      const session = await authService.login(data)
      dispatch(authlogin({ userData: session.user }))
      navigate("/")
    } catch (error) {
      console.error("Login error:", error)
      setError(error?.message || String(error))
    }
  }

  const problem = (name) => errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name].message}</p>

  return (
    <div className="mx-auto w-full max-w-md px-3 py-8">
      <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo width="140px" />
          <h1 className="mt-4 text-2xl font-bold text-neutral-900">Welcome back</h1>
          <p className="mt-1 text-sm text-neutral-600">Sign in to your Vynzo account</p>
        </div>

        {error && <p className="mb-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        {location.state?.notice && <p className="mb-4 rounded-2xl bg-green-50 p-3 text-sm text-green-700" role="status">{location.state.notice}</p>}

        <form onSubmit={handleSubmit(login)} className="space-y-4">
          <div>
            <Input label="Email" type="email" placeholder="you@example.com" className={FIELD} {...register("email", {
              required: "Email is required",
              validate: {
                matchPatern: (value) => /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value) || "Please enter a valid email address",
              },
            })} />
            {problem("email")}
          </div>

          <div>
            <Input label="Password" type="password" placeholder="Your password" className={FIELD} {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Password must be at least 6 characters" },
            })} />
            {problem("password")}
          </div>

          <Button type="submit" disabled={isSubmitting} bgColor="bg-black hover:bg-neutral-800" className="!mt-6 w-full !rounded-full py-3 font-semibold text-white disabled:opacity-50">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Don’t have an account? <Link to="/signup" className="font-semibold text-black underline">Create one</Link>
        </p>
      </div>
    </div>
  )
}

export default Login