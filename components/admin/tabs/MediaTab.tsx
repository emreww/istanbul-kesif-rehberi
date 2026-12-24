'use client'

import { Icon } from '@/components/ui/Icon'
import { motion } from 'framer-motion'
import { motionProps } from '../constants'
import { SectionHeader, EmptyState, BulkBar } from '../ui'
import type { AdminPanel } from '../useAdminPanel'

export function MediaTab({ panel }: { panel: AdminPanel }) {
  const {
    bulkLoading, allPhotos, selectedPhotoIds, setSelectedPhotoIds, toggleInArray, deletePhoto, bulkDeletePhotos,
  } = panel

  return (
    <motion.div {...motionProps} className="space-y-4">
      <SectionHeader title="Medya Denetimi" subtitle="Kullanıcılar tarafından yüklenen son mekan fotoğrafları" badge={`${allPhotos.length} adet`} />
      <BulkBar count={selectedPhotoIds.length}>
        <button type="button" onClick={bulkDeletePhotos} disabled={bulkLoading}
          className="px-3.5 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold hover:bg-rose-500 hover:text-white transition disabled:opacity-50 cursor-pointer">
          <Icon name="trash" /> Seçilenleri Sil ({selectedPhotoIds.length})
        </button>
      </BulkBar>

      {allPhotos.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {allPhotos.map((photo) => (
            <div key={photo.id} className="relative group rounded-2xl overflow-hidden border border-white/10 bg-black/40 aspect-square">
              <img src={photo.url} alt={photo.caption || 'Mekan fotoğrafı'} loading="lazy"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 group-hover:opacity-100 transition pointer-events-none" />
              <div className="absolute top-2 left-2 z-10">
                <input type="checkbox" checked={selectedPhotoIds.includes(photo.id)}
                  onChange={(e) => toggleInArray(setSelectedPhotoIds, photo.id, e.target.checked)}
                  className="w-5 h-5 rounded bg-black/60 border-white/20 text-pink-500 focus:ring-pink-500/50 cursor-pointer" />
              </div>
              <button type="button" onClick={() => deletePhoto(photo.id)}
                className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-rose-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-rose-500 hover:scale-110 cursor-pointer">
                <Icon name="trash" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                <div className="text-xs font-semibold text-white truncate">
                  {photo.places?.[0]?.name || 'Bilinmeyen Mekan'}
                </div>
                <div className="text-[10px] text-gray-300 truncate">
                  <Icon name="user" /> @{photo.profiles?.[0]?.username || 'Anonim'}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="camera" title="Hiç Fotoğraf Yok" description="Sistemde henüz yüklenmiş bir mekan fotoğrafı bulunmuyor." />
      )}
    </motion.div>
  )
}
