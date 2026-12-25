import { foldTr } from '@/lib/search'

/** Aynı adlı şubeler yan yana gelmesin. Yalnızca verilen listeyi yeniden dizer, kayıt eklemez ya da atmaz. */
export function spreadSameNames<T extends { name: string }>(items: T[]): T[] {
  const rest = [...items]
  const result: T[] = []
  let last = ''
  while (rest.length > 0) {
    const i = Math.max(0, rest.findIndex((item) => foldTr(item.name) !== last))
    const [next] = rest.splice(i, 1)
    result.push(next)
    last = foldTr(next.name)
  }
  return result
}
