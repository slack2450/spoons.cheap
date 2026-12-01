import { CountUp } from '../CountUp';
import { StoryTabs } from '../StoryTabs';
import { formatGBP } from '../../helpers';
import type { BestDrinkCategory, WrappedPub } from '../../types';

const categories = ['beer', 'cider', 'wine', 'shots'] as const;

export function BangSlide({ pub, category, onCategoryChange }: {
  pub: WrappedPub;
  category: BestDrinkCategory;
  onCategoryChange: (category: BestDrinkCategory) => void;
}) {
  const picks = { cider: pub.best, ...pub.bestByCat };
  const pick = picks[category];
  return (
    <section className="ws-stack">
      <header><p className="ws-label">Behind the bar</p><h2>Best bang for<br />your buck</h2></header>
      <StoryTabs label="Drink options" value={category} onChange={onCategoryChange}
        options={categories.map(id => ({ id, label: id[0].toUpperCase() + id.slice(1), disabled: !picks[id] }))} />
      <div className="ws-ticket ws-value-ticket" key={category}>
        <p className="ws-label">Best value {category === 'shots' ? 'shot' : category}</p>
        {pick ? <>
          <h3 className="ws-pick">{pick.name}</h3>
          <p className="ws-price"><CountUp value={pick.price} prefix="£" decimals={2} /></p>
          <p className="ws-label">per {pick.serving?.toLowerCase() ?? 'pint'}</p>
          <p className="ws-foot">{formatGBP(pick.ppu)} per unit of alcohol</p>
        </> : <p>Not stocked on the menu at this pub.</p>}
      </div>
      <p className="ws-aside">From {pub.menuSize} drinks at {pub.name}.</p>
    </section>
  );
}
