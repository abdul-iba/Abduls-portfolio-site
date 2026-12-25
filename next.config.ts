import type { NextConfig } from 'next'
import createMDX from '@next/mdx'

const config: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  agentRules: false,
  images: { qualities: [85] },
  redirects: async () => [{ source: '/ask-playstation', destination: '/', permanent: false }],
}
export default createMDX({})(config)
