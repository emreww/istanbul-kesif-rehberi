import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Süresi dolan Supabase oturumunu sayfa çizilmeden yeniler. Sunucu bileşenleri cookie yazamadığı
 * için yenileme burada yapılmazsa üye, sunucu sayfalarında girişsiz görünür.
 * Yetki kontrolü burada değil, sayfalarda ve RLS politikalarındadır.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  // Ziyaretçide oturum yok: kimlik sunucusuna boşuna istek atma
  if (!request.cookies.getAll().some(({ name }) => name.startsWith('sb-'))) return response

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    }
  )

  // Oturumu gerekiyorsa yenileyen çağrı budur; istemci oluşturma ile arasına kod girmemeli
  await supabase.auth.getUser()

  return response
}

export const config = {
  // Durağan dosyalar, site haritası ve kendi oturumunu kuran auth/callback hariç
  matcher: ['/((?!_next/static|_next/image|auth/callback|sitemap|robots.txt|email-templates|.*\\.(?:png|jpg|jpeg|svg|ico|webp|xml|webmanifest)$).*)'],
}
