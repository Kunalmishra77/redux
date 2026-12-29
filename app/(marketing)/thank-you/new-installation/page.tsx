import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { Container } from '@/components/marketing/sections'
import { Button } from '@/components/ui/button'

// CR-002 D37: the ordinary thank-you page promises a free assessment, which is for restoration
export const metadata: Metadata = {
  title: 'Thank you',
  description: 'We’ve received your enquiry.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/thank-you/new-installation' },
}

export default function ThankYouNewInstallationPage() {
  return (
    <div className="bg-surface">
      <Container className="flex justify-center py-14 sm:py-24">
        <div className="w-full max-w-2xl rounded-2xl border border-line bg-white p-6 text-center shadow-card sm:p-12">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-redux-lime text-redux-blue"><CheckCircle2 className="size-8" aria-hidden /></span>
          <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-tight text-ink sm:text-4xl">Thank you. We&apos;ve received your enquiry.</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted-ink">One of our team will call you within <strong className="font-semibold text-ink">2 working hours</strong> to understand what you need and by when.</p>
          <Button asChild size="lg" variant="outline" className="mt-8"><Link href="/">Back to the home page</Link></Button>
        </div>
      </Container>
    </div>
  )
}
