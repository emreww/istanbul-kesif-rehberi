import KesfetIntro from '@/components/home/KesfetIntro'

export default function KesfetLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <KesfetIntro />
      {children}
    </>
  )
}
