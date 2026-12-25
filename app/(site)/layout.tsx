import { Shell } from '@/components/site/shell'

// The pages themselves only carry their title and link preview. The shell stays put, so a card can open into its case study
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Shell />{children}</>
}
