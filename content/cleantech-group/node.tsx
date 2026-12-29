import s from './node.module.css'

/* One card from the flowchart kit. `photo` gives it the field photo as a border, and the icon */
export const Node = ({ at: [left, top, width, height], name, kind, photo, part }: { at: number[]; name: string; kind: string; photo?: boolean; part?: string }) =>
  <div data-part={part} className={s.node + (photo ? ' ' + s.photo : '')} style={{ left, top, width, height }}><div>
    {photo && <span><svg width="17" height="17" viewBox="0 0 18 18"><path d="M10 1.500L3 10.500H9L8 16.500L15 7.500H9L10 1.500Z" fill="none" stroke="#F15F2A" strokeWidth="1.200" strokeLinejoin="round" /></svg></span>}
    <div><b>{name}</b><small>{kind}</small></div>
  </div></div>
