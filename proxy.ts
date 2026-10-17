import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  if (pathname === '/') {
    if (!session) return NextResponse.redirect(new URL('/login', req.url));
    const role = session.user.role;
    if (role === 'admin')
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    if (role === 'marketing')
      return NextResponse.redirect(new URL('/dashboard/marketing', req.url));
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (!session) {
    if (pathname === '/login') return NextResponse.next();
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (pathname === '/login') {
    const role = session.user.role;
    if (role === 'admin')
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    if (role === 'marketing')
      return NextResponse.redirect(new URL('/dashboard/marketing', req.url));
    return NextResponse.redirect(new URL('/', req.url));
  }

  if (pathname.startsWith('/dashboard/admin') && session.user.role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  if (
    pathname.startsWith('/dashboard/marketing') &&
    session.user.role !== 'marketing'
  ) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/', '/dashboard/:path*', '/login'],
};
