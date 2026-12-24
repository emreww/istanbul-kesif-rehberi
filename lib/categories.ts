// Gezi rehberine uymayan kategoriler (ATM, eczane, okul...). Varsayılan listelerde, önerilerde ve
// çarkta gösterilmez; kategori seçilince ya da aranınca bulunabilir. 139-147: supabase/sql/09
export const EXCLUDED_CATEGORY_IDS = [
  5, 9, 10, 11, 14, 16, 18, 19, 20, 22, 24, 26, 28, 29, 32, 33, 34, 36, 38,
  40, 41, 43, 45, 48, 51, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 66, 67, 68,
  69, 70, 72, 73, 74, 75, 77, 78, 79, 80, 82, 87, 88, 89, 91, 92, 94, 98, 99,
  100, 101, 102, 103, 104,
  37, 49, 52, 53, 71, 86, 90, 105, 106, 107, 114, 115, 117, 118, 121, 122,
  123, 124, 125, 128, 129, 131, 132, 133, 135, 137,
  139, 140, 141, 142, 143, 144, 145, 146, 147,
]

export const EXCLUDED_SET = new Set(EXCLUDED_CATEGORY_IDS)

/** `.not('category_id', 'in', ...)` için. Kategorisi boş kayıtları da eler (NULL). */
export const EXCLUDED_FILTER_VALUE = `(${EXCLUDED_CATEGORY_IDS.join(',')})`
