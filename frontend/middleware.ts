import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

type JwtPayload = {
  role?: string;
  exp?: number;
  sub?: string;
};

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function safeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let result = 0;
  for (let index = 0; index < left.length; index += 1) {
    result |= left[index] ^ right[index];
  }
  return result === 0;
}

async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;

  try {
    const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedHeader))) as { alg?: string; typ?: string };
    if (header.alg !== 'HS256') {
      return null;
    }

    const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedPayload))) as JwtPayload;
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const expectedSignature = new Uint8Array(
      await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`))
    );
    const actualSignature = decodeBase64Url(encodedSignature);

    if (!safeEqual(expectedSignature, actualSignature)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/admin/login', request.url));
  response.cookies.delete('auth_token');
  return response;
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return redirectToLogin(request);
  }

  const payload = token ? await verifyJwt(token, secret) : null;
  const isLoginPage = pathname.startsWith('/admin/login');
  const isAdminPage = pathname.startsWith('/admin');

  if (isLoginPage) {
    if (payload?.role === 'doctor') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (token && !payload) {
      return redirectToLogin(request);
    }
    return NextResponse.next();
  }

  if (isAdminPage) {
    if (!payload || payload.role !== 'doctor') {
      return redirectToLogin(request);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
