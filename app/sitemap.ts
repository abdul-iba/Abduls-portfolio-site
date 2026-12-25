import { site } from '@/content/site'
export default function sitemap() { return ['', '/about', '/cleantech-group'].map(p => ({ url: site.url + p })) }
