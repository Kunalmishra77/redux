import type { Metadata } from 'next'
import { SectorPage } from '@/components/marketing/sector-page'
import { pageMetadata } from '@/lib/constants/site'
import { INSTITUTIONS } from '@/lib/content/sectors'

export const metadata: Metadata = pageMetadata({ title: INSTITUTIONS.metaTitle, description: INSTITUTIONS.metaDescription, path: INSTITUTIONS.path })

export default function InstitutionsPage() {
  return <SectorPage s={INSTITUTIONS} />
}
