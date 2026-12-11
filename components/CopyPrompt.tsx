'use client';
import { useState } from 'react';
import { Copy } from 'lucide-react';
export default function CopyPrompt({text}:{text:string}){const [copied,setCopied]=useState(false);return <button aria-label="Скопировать пример" onClick={async()=>{await navigator.clipboard.writeText(text);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}}><Copy size={14}/>{copied?'Скопировано':'Копировать'}</button>}
