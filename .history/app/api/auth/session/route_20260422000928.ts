import { NextRequest, NextResponse } from 'next/server';

const ACCESS_COOKIE = 'app_auth_access';

export async function GET(request: NextRequest) {
    const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;

    if (!accessToken) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        return NextResponse.json({ error: 'Supabase env vars missing' }, { status: 500 });
    }

    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
        method: 'GET',
        headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
    });

    if (!userResponse.ok) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const user = await userResponse.json();
    return NextResponse.json({ authenticated: true, user });
}
