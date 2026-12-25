'use client'

import Form from 'next/form'
import Link from 'next/link'
import { useRef } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'

interface Option {
  value: string
  label: string
}

interface FilterValues {
  q?: string
  kategori?: string
  ilce?: string
  siralama: string
  fiyat?: string
  minPuan?: string
  ozellikler: string[]
  view: string
  tema?: string
}

/**
 * Arama, kategori ve ilçe hep görünür; kalanlar "Tüm filtreler" penceresinde (mobilde alttan gelir).
 * Pencere aynı formun içinde durur, bu yüzden tek "Uygula" hepsini birlikte gönderir.
 */
export default function FilterForm({
  values,
  guideCategories,
  otherCategories,
  districts,
  sorts,
  prices,
  ratings,
  features,
}: {
  values: FilterValues
  guideCategories: Option[]
  otherCategories: Option[]
  districts: string[]
  sorts: Option[]
  prices: Option[]
  ratings: Option[]
  features: Option[]
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const extraCount =
    Number(values.siralama !== 'one-cikanlar') + Number(!!values.fiyat) + Number(!!values.minPuan) + values.ozellikler.length

  const submitOnChange = (event: React.ChangeEvent<HTMLSelectElement>) => event.currentTarget.form?.requestSubmit()

  return (
    <Form
      action="/kesfet"
      role="search"
      onSubmit={() => dialogRef.current?.close()}
      className="bar grid grid-cols-2 gap-2 p-2.5 sm:p-3 sm:gap-3 lg:grid-cols-[minmax(0,1fr)_13rem_12rem_auto]"
    >
      {values.view === 'harita' && <input type="hidden" name="view" value="harita" />}
      {values.tema && <input type="hidden" name="tema" value={values.tema} />}

      <div className="relative col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" strokeWidth={1.8} />
        <input
          type="search"
          name="q"
          defaultValue={values.q ?? ''}
          placeholder="Mekan adı veya adres"
          aria-label="Mekan adı veya adres"
          className="input-field !pl-10 !pr-20"
        />
        <button
          type="submit"
          className="absolute right-1 top-1/2 min-h-[36px] -translate-y-1/2 rounded-[0.6rem] bg-primary-500 px-4 text-sm font-semibold text-ink-950 transition-colors hover:bg-primary-400"
        >
          Ara
        </button>
      </div>

      <select name="kategori" aria-label="Kategori" defaultValue={values.kategori ?? ''} onChange={submitOnChange} className="input-field">
        <option value="">Tüm kategoriler</option>
        {guideCategories.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
        <optgroup label="Diğer yerler">
          {otherCategories.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </optgroup>
      </select>

      <select name="ilce" aria-label="İlçe" defaultValue={values.ilce ?? ''} onChange={submitOnChange} className="input-field">
        <option value="">Tüm ilçeler</option>
        {districts.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>

      <button type="button" onClick={() => dialogRef.current?.showModal()} className="action-chip col-span-2 lg:col-span-1">
        <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
        Tüm filtreler{extraCount > 0 && ` (${extraCount})`}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="filtre-baslik"
        // Karartılmış alana tıklayınca kapanır
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="sheet"
      >
        <div className="space-y-6 p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <h2 id="filtre-baslik" className="font-semibold text-2xl text-white">Tüm filtreler</h2>
            <button type="button" aria-label="Kapat" onClick={() => dialogRef.current?.close()} className="action-chip !px-3">
              <X className="h-4 w-4" />
            </button>
          </div>

          <SelectField name="siralama" label="Sıralama" value={values.siralama} options={sorts} />
          {prices.length > 0 && <SelectField name="fiyat" label="Fiyat aralığı" value={values.fiyat} options={prices} empty="Tümü" />}
          {ratings.length > 0 && <SelectField name="minPuan" label="En düşük puan" value={values.minPuan} options={ratings} empty="Fark etmez" />}

          {features.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-200">Özellikler</legend>
              <div className="flex flex-wrap gap-2">
                {features.map((f) => (
                  <label key={f.value} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-control border border-white/20 px-3 text-sm text-slate-200">
                    <input type="checkbox" name="ozellikler" value={f.value} defaultChecked={values.ozellikler.includes(f.value)} className="accent-secondary-400" />
                    {f.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1">Uygula</button>
            <Link href="/kesfet?view=liste" onClick={() => dialogRef.current?.close()} className="btn-secondary">Sıfırla</Link>
          </div>
        </div>
      </dialog>
    </Form>
  )
}

function SelectField({ name, label, value, options, empty }: { name: string; label: string; value?: string; options: Option[]; empty?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      <select name={name} defaultValue={value ?? ''} className="input-field">
        {empty && <option value="">{empty}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  )
}
