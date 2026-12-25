import { memo } from 'react'
import Image from 'next/image'
import { studies } from '@/content/studies'
import { site } from '@/content/site'
import { SIZES } from './study'
import { Footer } from './footer'

export const Photo = () => site.photo ? <i className="photo" style={{ backgroundImage: `url(${site.photo})`, backgroundSize: 'cover', backgroundPosition: 'center' }} /> : <i />
// The fragments let the hover icons be drawn inside the words
const Word = ({ icon, color, children }: { icon: string; color?: string; children: string }) => <span className="lk" data-icon={icon} style={color ? { '--c': color } as React.CSSProperties : undefined}><>{children}</></span>

export const Home = memo(function Home() {
  return <main className="col" id="home">
    <div className="id fade"><Photo /><div><b>{site.name}</b>Product Designer<span className="dot" /><span className="lk quiet" data-icon="toronto" style={{ '--c': '#D52B1E' } as React.CSSProperties}><>Toronto</></span></div></div>
    <div className="intro">
      <p className="fade">Hey</p>
      <p className="fade">I'm a product designer working with startups and early-stage teams at <Word icon="goji" color="#ED0044">Goji Labs</Word>.</p>
      <p className="fade">I lead design end to end, from product strategy and early flows to high-fidelity UI and design systems, with a <Word icon="focus" color="#B428E6">focus</Word> on the <Word icon="all">interaction details</Word> that make a product feel intentional.</p>
      <p className="fade">My background in <Word icon="business" color="#1F5BFF">business</Word> shapes how I weigh decisions and tie design back to product outcomes.</p>
    </div>
    <button className="more fade" data-about><span className="mini"><i /><i /><i /><i /></span>More about me</button>
    <div className="work"><h2 className="fade">Work</h2>
      {Object.entries(studies).map(([slug, s]) => <a key={slug} className="case fade" href={'/' + slug}>
        <div className="tile"><Image src={s.hero} alt="" sizes={SIZES} quality={85} loading="eager" /></div>
        <div className="cap"><span><b>{s.name}</b>{s.line}</span><svg className="i" viewBox="0 0 20 20" aria-hidden><path d="M4 10h11.5M11 5l5 5-5 5" /></svg></div>
      </a>)}
    </div>
    <Footer />
  </main>
})
