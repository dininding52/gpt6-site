import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title:'GPT-6 — четыре модели: Astra, Sol, Terra, Luna', description:'Чем отличаются модели GPT-6: возможности, цены, контекст и примеры задач.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ru"><body>{children}</body></html>; }
