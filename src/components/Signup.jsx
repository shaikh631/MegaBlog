import { useEffect, useMemo, useState } from 'react'
import { Button, Input } from "./index"
import Logo from './Logo'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../store/authSlice'
import { useDispatch } from 'react-redux'
import { useForm, useWatch } from "react-hook-form"
import authService from '../services/auth.js'

const FIELD = "!rounded-2xl !border-neutral-300 focus:!ring-2 focus:!ring-black"

function Signup() {
  const navigate = useNavigate()
  const [error, setError] = useState("")
  const dispatch = useDispatch()
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm()

  const photo = useWatch({ control, name: "avatar" })?.[0]
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : ""), [photo])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const create = async (data) => {
    setError("")
    try {
      await authService.createAccount(data)
      const session = await authService.login({ email: data.email, password: data.password })
      dispatch(login({ userData: session.user }))
      navigate("/")
    } catch (error) {
      console.error("Signup error:", error)
      setError(error?.message || String(error))
    }
  }

  const problem = (name) => errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name].message}</p>

  return (
    <div className="mx-auto w-full max-w-md px-3 py-8">
      <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo width="140px" />
          <h1 className="mt-4 text-2xl font-bold text-neutral-900">Create your account</h1>
          <p className="mt-1 text-sm text-neutral-600">Join Vynzo and start sharing</p>
        </div>

        {error && <p className="mb-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

        <form onSubmit={handleSubmit(create)} className="space-y-4">
          <div className="flex flex-col items-center">
            <label className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-neutral-300 text-xs font-semibold text-neutral-600 hover:border-black focus-within:border-black">
              {preview ? <img src={preview} alt="Selected profile" className="h-full w-full object-cover" /> : "Add photo"}
              <input type="file" accept="image/png, image/jpeg, image/gif" aria-label="Profile image" className="absolute inset-0 cursor-pointer opacity-0" {...register("avatar", { required: "A profile image is required" })} />
            </label>
            {problem("avatar")}
          </div>

          <div>
            <Input label="Full name" placeholder="John Doe" className={FIELD} {...register("name", { required: "Name is required" })} />
            {problem("name")}
          </div>

          <div>
            <Input label="Username" placeholder="john-doe" className={FIELD} {...register("username", {
              required: "Username is required",
              minLength: { value: 3, message: "Username must be at least 3 characters" },
              pattern: { value: /^[a-zA-Z0-9._-]+$/, message: "Use only letters, numbers, dots, underscores, and hyphens" },
            })} />
            {problem("username")}
          </div>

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
            <Input label="Password" type="password" placeholder="At least 6 characters" className={FIELD} {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Password must be at least 6 characters" },
              pattern: { value: /^(?=.*[A-Za-z])(?=.*\d).{6,}$/, message: "Password must contain at least one letter and one number" },
            })} />
            {problem("password")}
          </div>

          <Button type="submit" disabled={isSubmitting} bgColor="bg-black hover:bg-neutral-800" className="!mt-6 w-full !rounded-full py-3 font-semibold text-white disabled:opacity-50">
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account? <Link to="/login" className="font-semibold text-black underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default Signup