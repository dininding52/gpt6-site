'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { models } from '@/lib/models';
import { useA11yEnabled } from '@/lib/useA11y';
import CelestialCanvas from '@/components/CelestialCanvas';
import BenchmarkChart from '@/components/BenchmarkChart';

export default function HeroScroll() {
  const a11y = useA11yEnabled();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    // The low-vision mode reads the page linearly: no split screen, no scroll scrub.
    if (a11y || document.documentElement.dataset.a11y === 'on') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let dispose = () => {};

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([gsapModule, triggerModule, lenisModule]) => {
      if (!root.current || cancelled) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = reduced ? null : new lenisModule.default({ autoRaf: false, lerp: 0.1 });
      const lenisTick = (time: number) => lenis?.raf(time * 1000);
      if (lenis) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(lenisTick);
        gsap.ticker.lagSmoothing(0);
      }
      const context = gsap.context(() => {
        if (reduced) {
          gsap.set('.scroll-hero', { autoAlpha: 0 });
          gsap.set('.scroll-seam', { scaleX: 1 });
          gsap.set('.scroll-half', { yPercent: 0 });
          return;
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: '.scroll-shell',
            start: 'top top',
            end: '+=200%',
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.set('.scroll-half--top', { yPercent: -100 });
        gsap.set('.scroll-half--bottom', { yPercent: 100 });
        timeline
          .to('.scroll-hero', { yPercent: -18, scale: 1.06, autoAlpha: 0, duration: 0.4, ease: 'none' }, 0)
          .to('.scroll-stage>.topbar, .scroll-stage>.hero-index', { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0.2)
          .to('.scroll-seam', { scaleX: 1, duration: 0.25, ease: 'none' }, 0.3)
          .to('.scroll-half--top', { yPercent: 0, duration: 0.45, ease: 'none' }, 0.45)
          .to('.scroll-half--bottom', { yPercent: 0, duration: 0.45, ease: 'none' }, 0.45);

        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }, root);
      dispose = () => {
        context.revert();
        if (lenis) {
          gsap.ticker.remove(lenisTick);
          lenis.destroy();
        }
      };
    });

    return () => { cancelled = true; dispose(); };
  }, [a11y]);

  return <>
    <section className="scroll-shell" ref={root} aria-label="Знакомство с семейством GPT-6">
      <div className="scroll-stage">
        <div className="scroll-half scroll-half--top">
          <div className="split-galaxy" aria-hidden="true" />
          <div className="split-identity" aria-label="Модель Astra, версия 6.2">
            <p className="split-kicker">01 / ГРАНИЦЫ ВОЗМОЖНОГО</p>
            <Link href="/models/astra" className="split-model split-model--astra" aria-label="Открыть страницу GPT-6.2 Astra">
              <span><b>ASTRA</b><small>6.2</small></span><ArrowUpRight />
            </Link>
            <span className="split-note">THE FRONTIER</span>
          </div>
        </div>
        <div className="scroll-half scroll-half--bottom">
          <div className="solar-backdrop" aria-hidden="true" />
          <p className="split-kicker">02 / 03 / 04 · БЛИЖНИЙ КРУГ</p>
          <div className="solar-system" aria-label="Солнце, Земля и Луна одинакового размера на равном расстоянии"><CelestialCanvas /></div>
          <nav className="solar-model-links" aria-label="Модели Солнечной системы">
            {models.slice(1).map((model) => <Link key={model.slug} href={`/models/${model.slug}`} aria-label={`Открыть страницу GPT-${model.version} ${model.name}`}>
              <span><b>{model.name.toUpperCase()}</b><small>{model.version}</small></span><ArrowUpRight />
            </Link>)}
          </nav>
          <span className="split-note">A SYSTEM IN BALANCE</span>
        </div>
        <div className="scroll-hero">
          <div>
            <p className="eyebrow">OPENAI · СЕМЕЙСТВО GPT-6</p>
            <h1>Четыре мира.<br /><span>Один разум.</span></h1>
            <p className="lead">Одна линейка — четыре разных сильных стороны.<br />Astra берёт сложность, Sol ведёт ежедневную работу,<br />Terra читает визуальный мир, Luna масштабирует рутину.</p>
          </div>
          <a className="scroll-cue" href="#project-footer" aria-label="Прокрутите вниз, чтобы открыть модели"><i /></a>
        </div>
        <div className="scroll-seam" aria-hidden="true" />
        <header className="topbar"><Link href="/" className="wordmark">GPT—6<span> / FOUR WORLDS</span></Link><a href="https://openai.com" target="_blank" rel="noreferrer">OPENAI <ArrowUpRight size={14} /></a></header>
        <div className="hero-index">01 — 04 <span>МОДЕЛИ</span></div>
      </div>
    </section>
    <section className="family-overview" id="model-details">
      <header className="family-overview__intro">
        <p className="eyebrow">ЧЕТЫРЕ ПРОФИЛЯ · ОДНА ЛИНЕЙКА</p>
        <h2>Выберите модель<br /><span>под масштаб задачи.</span></h2>
        <p>Семейство удобно рассматривать как набор разных рабочих профилей: максимум глубины для сложного проекта, универсальный помощник на каждый день, фокус на визуальном содержимом или экономичная обработка повторяющихся запросов. Начните с характера задачи, а затем сравните измерения, цену и ограничения.</p>
      </header>
      <div className="family-model-grid">
        {models.map((model, index) => <article className="family-model-card" key={model.slug} style={{ '--accent': model.color } as CSSProperties}>
          <p className="eyebrow">0{index + 1} / {model.role.toUpperCase()}</p>
          <h3>{model.name}<small>{model.version}</small></h3>
          <p className="family-model-card__lead">{model.descriptor}</p>
          <p>{model.about}</p>
          <ul>{model.strengths.map((strength) => <li key={strength}>{strength}</li>)}</ul>
          <Link href={`/models/${model.slug}`}>Профиль модели <ArrowUpRight size={15} /></Link>
        </article>)}
      </div>
      <div className="family-benchmarks">
        <div className="family-benchmarks__intro">
          <p className="eyebrow">СРАВНЕНИЕ ПО ОБЩИМ ТЕСТАМ</p>
          <h2>Не одно число,<br />а профиль результатов.</h2>
          <p>Ниже — три бенчмарка, доступные для всех четырёх профилей в сохранённых данных Artificial Analysis. В каждой строке показан отдельный тест: значения разных строк нельзя сводить в единый «общий балл».</p>
          <Link href="/about">Методика и все источники <ArrowUpRight size={15} /></Link>
        </div>
        <BenchmarkChart />
      </div>
    </section>
      <footer className="footer" id="project-footer"><Link href="/about">О проекте / Источники</Link><p>Цены и характеристики: документация OpenAI, декабрь 2026 · Проверяйте актуальность на <a href="https://developers.openai.com/api/docs/pricing">openai.com</a></p><p className="disclaimer">Неофициальный информационный проект · 3D-модели: vodkashot-star/solar-system (MIT), NASA 3D Resources · Изображения: NASA/JPL-Caltech</p></footer>
  </>;
}
