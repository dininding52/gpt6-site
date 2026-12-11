import type { CSSProperties } from 'react';
import { comparisonBenchmarks, models } from '@/lib/models';

export default function BenchmarkChart({ focusSlug }: { focusSlug?: string }) {
  const focus = models.find((model) => model.slug === focusSlug);

  return <div className="benchmark-chart" aria-label="Сравнение результатов моделей в общих бенчмарках">
    <div className="benchmark-chart__legend">
      {models.map((model) => <span
        key={model.slug}
        className={focus && model.slug !== focus.slug ? 'is-muted' : ''}
        style={{ '--accent': model.color } as CSSProperties}
      >
        <i />{model.name} {model.version}
      </span>)}
    </div>
    {comparisonBenchmarks.map((benchmark, index) => <section className="benchmark-chart__group" key={benchmark.label}>
      <div className="benchmark-chart__heading">
        <h3>{benchmark.label}</h3>
        <p>{benchmark.description}</p>
      </div>
      <div className="benchmark-chart__bars">
        {models.map((model) => {
          const score = model.comparisonScores[index];
          const isMuted = focus && model.slug !== focus.slug;
          return <div className={`benchmark-bar${isMuted ? ' is-muted' : ''}`} key={model.slug}>
            <span>{model.name}</span>
            <div className="benchmark-bar__track" role="img" aria-label={`${model.name}: ${score}%`}>
              <i style={{ width: `${score}%`, '--accent': model.color } as CSSProperties} />
            </div>
            <b>{score}%</b>
          </div>;
        })}
      </div>
    </section>)}
    <p className="benchmark-chart__note">Проценты показывают результат каждой модели в конкретном тесте; сравнивать их следует только внутри одной строки. Три выбранных теста не описывают все способности моделей. Данные Artificial Analysis, актуальность и конфигурации — по ссылкам в источниках.</p>
  </div>;
}
