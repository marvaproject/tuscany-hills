import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  if (!session && pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (session && pathname === '/login') {
    const role = session.user.role;
    if (role === 'admin')
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    if (role === 'executive')
      return NextResponse.redirect(new URL('/dashboard/executive', req.url));
    if (role === 'marketing')
      return NextResponse.redirect(new URL('/dashboard/marketing', req.url));
  }

  if (
    session &&
    pathname.startsWith('/dashboard/admin') &&
    session.user.role !== 'admin'
  ) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  if (
    session &&
    pathname.startsWith('/dashboard/executive') &&
    session.user.role !== 'executive'
  ) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  if (
    session &&
    pathname.startsWith('/dashboard/marketing') &&
    session.user.role !== 'marketing'
  ) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
});

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
