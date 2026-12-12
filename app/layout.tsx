import type { Metadata } from 'next';
import './globals.css';
import A11yToggle from '@/components/A11yToggle';
export const metadata: Metadata = { title:'GPT-6 — четыре модели: Astra, Sol, Terra, Luna', description:'Чем отличаются модели GPT-6: возможности, цены, контекст и примеры задач.' };

// Applied before first paint so the saved low-vision mode never flashes a normal layout.
const a11yBoot = `try{var d=document.documentElement,s=localStorage.getItem('gpt6-a11y'),t=localStorage.getItem('gpt6-a11y-text');if(s==='1'){d.dataset.a11y='on';d.dataset.a11yText=(t==='1'||t==='3')?t:'2'}}catch(e){}`;

export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ru" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:a11yBoot}}/></head><body><a className="skip-link" href="#main">Перейти к содержимому</a>{children}<A11yToggle/></body></html>; }
