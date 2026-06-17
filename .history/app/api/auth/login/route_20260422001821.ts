import { NextRequest, NextResponse } from 'next/server';

const ACCESS_COOKIE = 'app_auth_access';
const REFRESH_COOKIE = 'app_auth_refresh';

export async function POST(request: NextRequest) {
    try {
        const { accessToken, refreshToken } = await request.json();

        if (!accessToken || !refreshToken) {
            return NextResponse.json({ error: 'Missing tokens' }, { status: 400 });
        }

        const response = NextResponse.json({ ok: true });
        const isProd = process.env.NODE_ENV === 'production';

        response.cookies.set(ACCESS_COOKIE, accessToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60,
        });

        response.cookies.set(REFRESH_COOKIE, refreshToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 30,
        });

        return response;
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
}
