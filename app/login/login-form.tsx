'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { getSession, signIn } from 'next-auth/react'
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function dashboardByRole(role?: string | null) {
  if (role === 'admin') return '/dashboard/admin'
  if (role === 'executive') return '/dashboard/executive'
  return '/dashboard/marketing'
}

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (res?.ok) {
      const session = await getSession()
      const target = dashboardByRole(session?.user?.role)
      window.location.href = target
      return
    }

    setError('Email or password is incorrect')
    setIsLoading(false)
  }

  return (
    <form onSubmit={onSubmit} className='grid gap-3'>
      <div className='grid gap-2'>
        <Label htmlFor='email'>Email</Label>
        <Input
          id='email'
          type='email'
          autoComplete='email'
          placeholder='name@example.com'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>
      <div className='relative grid gap-2'>
        <Label htmlFor='password'>Password</Label>
        <div className='relative rounded-md'>
          <input
            id='password'
            autoComplete='current-password'
            placeholder='********'
            type={showPassword ? 'text' : 'password'}
            className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
          <button
            type='button'
            disabled={isLoading}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className='absolute inset-e-1 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50'
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            <span className='sr-only'>
              {showPassword ? 'Hide password' : 'Show password'}
            </span>
          </button>
        </div>
      </div>
      {error ? (
        <p role='alert' className='text-sm font-medium text-destructive'>
          {error}
        </p>
      ) : null}
      <Button type='submit' className='mt-2' disabled={isLoading}>
        {isLoading ? <Loader2 className='animate-spin' /> : <LogIn />}
        Sign in
      </Button>
    </form>
  )
}
