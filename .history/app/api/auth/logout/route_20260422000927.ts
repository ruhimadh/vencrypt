import { NextResponse } from 'next/server';

const ACCESS_COOKIE = 'app_auth_access';
const REFRESH_COOKIE = 'app_auth_refresh';

export async function POST() {
    const response = NextResponse.json({ ok: true });

    response.cookies.set(ACCESS_COOKIE, '', {
        httpOnly: true,
        path: '/',
        expires: new Date(0),
    });

    response.cookies.set(REFRESH_COOKIE, '', {
        httpOnly: true,
        path: '/',
        expires: new Date(0),
    });

    return response;
}
