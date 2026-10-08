import Image from 'next/image'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import LoginForm from './login-form'

export default function LoginPage() {
  return (
    <div className='flex min-h-svh w-full items-center justify-center p-4 sm:p-8'>
      <div className='flex w-full max-w-sm flex-col justify-center py-6'>
        <div className='mb-6 flex flex-col items-center justify-center'>
          <Image
            src='/assets/logo.png'
            alt='Tuscany Hills'
            width={170}
            height={113}
            priority
            className='h-auto w-36 object-contain'
          />
        </div>
        <Card className='w-full shadow-sm'>
          <CardHeader>
            <CardTitle className='text-lg tracking-tight'>Sign in</CardTitle>
            <CardDescription>
              Enter your email and password below to log into your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
          <CardFooter>
            <p className='px-8 text-center text-sm text-muted-foreground'>
              By clicking sign in, you agree to our{' '}
              <a
                href='/terms'
                className='underline underline-offset-4 hover:text-primary'
              >
                Terms of Service
              </a>{' '}
              and{' '}
              <a
                href='/privacy'
                className='underline underline-offset-4 hover:text-primary'
              >
                Privacy Policy
              </a>
              .
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
