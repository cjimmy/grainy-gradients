import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/noise.svg') {
    return new NextResponse(null, {
      status: 410,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/noise.svg'],
};
