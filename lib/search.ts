/** PostgREST or() ifadesini bozan ayraçları ve ilike jokerlerini temizler. */
export function sanitizeSearch(term: string): string {
  return term.replace(/[,()"\\%*]/g, ' ').replace(/\s+/g, ' ').trim()
}

// Veritabanındaki public.fold_tr ile aynı tablo olmalı (supabase/sql/10_konum_ve_arama.sql)
const FOLD_FROM = 'İIıŞşĞğÜüÖöÇçÂâÎîÛûÉéÈèÊêÁáÀàÓóÔôÚúÑñ'
const FOLD_TO = 'iiissgguuooccaaiiuueeeeeeaaaaoooouunn'

/** Küçük harfe çevirir, Türkçe ve aksanlı harfleri sadeleştirir: "Kız Kulesi" -> "kiz kulesi". */
export function foldTr(text: string): string {
  return Array.from(text, (ch) => {
    const i = FOLD_FROM.indexOf(ch)
    return i === -1 ? ch : FOLD_TO[i]
  })
    .join('')
    .toLowerCase()
}

/** Her kelime için `places.arama` üzerinde ilike deseni; hepsi birlikte (VE) uygulanmalı. */
export function searchPatterns(term: string): string[] {
  return foldTr(sanitizeSearch(term)).split(' ').filter(Boolean).map((word) => `%${word}%`)
}
