import type { Metadata } from 'next'
import { SectorPage } from '@/components/marketing/sector-page'
import { pageMetadata } from '@/lib/constants/site'
import { HOSPITALS } from '@/lib/content/sectors'

export const metadata: Metadata = pageMetadata({ title: HOSPITALS.metaTitle, description: HOSPITALS.metaDescription, path: HOSPITALS.path })

export default function HospitalsPage() {
  return <SectorPage s={HOSPITALS} />
}
