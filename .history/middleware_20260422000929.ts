import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PATHS = ['/dashboard', '/notes', '/encrypt', '/decrypt', '/emergency-kit'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isProtected = PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

    if (!isProtected) {
        return NextResponse.next();
    }

    const accessToken = request.cookies.get('app_auth_access')?.value;

    if (!accessToken) {
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/notes/:path*', '/encrypt/:path*', '/decrypt/:path*', '/emergency-kit/:path*'],
};
