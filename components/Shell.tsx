'use client';
import { sitePath } from '@/lib/site-path';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
const links = [['About','/#about'],['Projects','/#projects'],['Experience','/#experience'],['Skills','/#skills']];
export function Navigation() {
  const [open,setOpen] = useState(false);
  return <header className="site-nav container"><Link className="wordmark" href="/" aria-label="Maggie Tu home">Maggie<span>.</span></Link>
    <nav className="nav-links" aria-label="Main navigation">{links.map(([label,href])=><Link key={label} href={href}>{label}</Link>)}<a href={sitePath('/Maggie-Tu-Resume.pdf')} target="_blank" rel="noreferrer">Resume ↗</a><Link className="nav-cta" href="/#contact">Let’s talk <ArrowUpRight size={15}/></Link></nav>
    <button type="button" className="mobile-toggle" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open?'Close navigation':'Open navigation'}>{open?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}</button>
    {open&&<nav id="mobile-navigation" className="mobile-menu" aria-label="Mobile navigation">{links.map(([label,href])=><Link onClick={()=>setOpen(false)} key={label} href={href}>{label}</Link>)}<a href={sitePath('/Maggie-Tu-Resume.pdf')}>Resume ↗</a><Link onClick={()=>setOpen(false)} href="/#contact">Let’s talk ↗</Link></nav>}
  </header>;
}
export function Footer(){return <footer className="site-footer container"><Link href="/" className="wordmark">Maggie<span>.</span></Link><p>Building bridges between technology and what’s next.</p><div className="footer-links"><a href="https://github.com/WanlinTu" target="_blank" rel="noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/maggie-tu" target="_blank" rel="noreferrer">LinkedIn ↗</a></div></footer>}
