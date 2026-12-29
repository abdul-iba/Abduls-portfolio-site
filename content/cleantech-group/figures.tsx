import type { CSSProperties, ReactNode } from 'react'
import Image, { type StaticImageData } from 'next/image'
import { SIZES } from '@/components/site/sizes'
import agriculture from './agriculture.jpg'
import consulting from './consulting.jpg'
import directionOne from './direction-one.jpg'
import directionTwo from './direction-two.jpg'
import logo from './logo.png'
import oldHome from './old-home.jpg'
import resource from './resource.jpg'
import s from './figures.module.css'

export const Frame = ({ note, className = '', children }: { note?: string; className?: string; children: ReactNode }) =>
  <figure className={`fig ${s.frame} ${className}`}>{children}{note && <figcaption>{note}</figcaption>}</figure>

/* A page in a browser window. The bar scales with the window */
const Browser = ({ src, alt, className = '' }: { src: StaticImageData; alt: string; className?: string }) =>
  <div className={`${s.browser} ${className}`}><div className={s.bar} aria-hidden><span /><i>cleantech.com</i></div><Image src={src} alt={alt} sizes={SIZES} quality={85} /></div>

/* A page with notes pointing at it. On a phone the notes move under the page, and numbers do the pointing */
type Note = [at: number, name: string, text: string]
const Notes = ({ src, alt, note, width, height, top, line, notes }: { src: StaticImageData; alt: string; note: string; width: number; height: number; top: number; line: number; notes: Note[] }) =>
  <Frame note={note}><div className={s.notes} style={{ '--w': width, '--h': height, '--top': top, '--line': line } as CSSProperties}>
    <div className={s.page}><Browser src={src} alt={alt} />{notes.map(([at], i) => <b key={at} aria-hidden style={{ '--at': at } as CSSProperties}>{i + 1}</b>)}</div>
    <ol>{notes.map(([at, name, text]) => <li key={at} style={{ '--at': at } as CSSProperties}><strong>{name}</strong>{text}</li>)}</ol>
  </div></Frame>

export const OldHome = () => <Notes src={oldHome} alt="The old Cleantech Group home page" width={352} height={275} top={26} line={40}
  note="The old home page didn't say who it was for. Each visitor had to work out which parts were theirs."
  notes={[[24, 'Buttons come first', 'Blog, sign in, then a banner'], [110, 'The headline is a question', "It never says who it's for"], [208, 'Every card is a report', 'Nothing is sorted by visitor']]} />

export const NewPage = () => <Notes src={consulting} alt="The new Consulting page" width={300} height={330} top={24} line={56}
  note="The new Consulting page answers in that order, with proof and one action further down."
  notes={[[75, 'Is this for me?', 'The header says who it helps'], [184, 'Do you get my situation?', 'Their challenge comes next'], [266, 'What do I actually get?', 'Then the offer, step by step']]} />

const Arrow = ({ flip }: { flip?: boolean }) => <svg className={flip ? s.flip : undefined} width="42" height="8" viewBox="0 0 42 8" aria-hidden><path d="M3 4H36" stroke="#000" strokeWidth="1.25" /><path d="M42 4L35 .5V7.500Z" /><circle cx="3" cy="4" r="3" /></svg>
const Group = ({ name, people }: { name: string; people: string[] }) => <div className={s.group}><strong>{name}</strong>{people.map(p => <span key={p}>{p}</span>)}</div>
export const UserGroups = () => <Frame note="Two opposite reasons to visit, and the old site spoke to all six groups the same way."><div className={s.groups}>
  <Group name="Looking for companies" people={['Corporates', 'Investors', 'Financial services', 'Governments', 'Foundations']} /><Arrow />
  <div className={s.sketch}><div className={s.top}><i /><i /></div><i className={s.block} /><strong>One message<br />for everyone</strong><i style={{ width: 104 }} /><i style={{ width: 88 }} /><i style={{ width: 98 }} /></div>
  <Arrow flip /><Group name="Hoping to be found" people={['Innovators']} />
</div></Frame>

const MENU: [string, [string, string][]][] = [
  ['Industry & Finance', [['Corporate', 'Startups, trends, partners'], ['Investors', 'Emerging opportunities'], ['Financial Services', 'Climate investment']]],
  ['Policy & Impact', [['Government', 'Policy and funding'], ['Foundations', 'Climate partnerships']]],
  ['Start-Ups & Innovators', [['Innovators', 'Visibility and partners'], ['Challenge Hub', 'Active challenges']]],
]
export const Menu = () => <Frame note="One menu names every visitor, with a line on what each one gets."><div className={s.menu}><div>
  <div className={s.nav}><Image src={logo} alt="Cleantech Group" sizes="172px" quality={85} /><i /><strong>Who We Help</strong><i /><i /><em /></div>
  <div className={s.columns}>{MENU.map(([name, items]) => <div key={name}><h4>{name}</h4>{items.map(([a, b]) => <p key={a}><strong>{a}</strong>{b}</p>)}</div>)}</div>
</div></div></Frame>

const OLD = ['About the company', 'Case study', 'Case study', 'Case study', 'The offer', 'Contact form']
const NEW = [['Is this for me?', 'Names the audience'], ['Do you get my situation?', 'Their challenge'], ['What do I actually get?', 'The offer'], ['Why you?', 'Proof'], ['What do I do now?', 'One matching action']]
export const PageOrder = () => <Frame note="The offer moved from fifth to third, and each block answers the visitor's next question."><div className={s.order}>
  <div className={s.old}><h4>Old page</h4>{OLD.map((name, i) => <span key={i} data-offer={name == 'The offer' || undefined}>{name}</span>)}</div>
  <div className={s.new}><h4>Visitor asks</h4><h4>New page</h4>{NEW.map(([ask, name]) => <div key={name} data-offer={name == 'The offer' || undefined}><p>{ask}</p><span>{name}</span></div>)}</div>
</div></Frame>

const Direction = ({ name, src }: { name: string; src: StaticImageData }) => <Frame className={s.direction}><h4>{name}</h4><Browser src={src} alt={`${name} for the home page`} /></Frame>
export const Directions = () => <><Direction name="Direction one" src={directionOne} /><Direction name="Direction two" src={directionTwo} /></>

export const FinalPages = () => <Frame><div className={s.final}><Browser src={agriculture} alt="The new Agriculture and Food page" /><Browser src={resource} alt="The new Resource and Environmental Management page" /></div></Frame>

export { Navigation } from './navigation'
export { ChartKit } from './chart-kit'
