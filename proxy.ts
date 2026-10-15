import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  if (!session && (pathname === '/' || pathname.startsWith('/admin') || pathname.startsWith('/marketing'))) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (session && pathname === '/login') {
    const role = session.user.role;
    if (role === 'admin')
      return NextResponse.redirect(new URL('/admin', req.url));
    if (role === 'marketing')
      return NextResponse.redirect(new URL('/marketing', req.url));
  }

  if (session && pathname.startsWith('/admin') && session.user.role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (session && pathname.startsWith('/marketing') && session.user.role !== 'marketing') {
    return NextResponse.redirect(new URL('/', req.url));
  }
});

export const config = {
  matcher: ['/admin/:path*', '/marketing/:path*', '/login', '/'],
};
