import type { RarestDrink, WrappedPub } from '../../types';

/** The pub's rarest drink, graded by how few UK pubs stock it. */
export function RarestSlide({
  pub,
  rarest,
  totalPubs,
}: {
  pub: WrappedPub;
  rarest: RarestDrink;
  totalPubs: number;
}) {
  const r = rarest;
  const excl = pub.exclusiveCount ?? 0;
  const runnersUp = (pub.rarestList ?? []).slice(1, 3).filter((item) => item.pubs <= 30);
  const isExclusive = r.pubs === 1;
  const isUltraRare = r.pubs > 1 && r.pubs <= 5;
  const isRare = r.pubs > 5 && r.pubs <= 25;

  const badgeText = isExclusive
    ? '✦ 1 of 1 · UK Exclusive'
    : isUltraRare
      ? `◆ Ultra Rare · Only ${r.pubs} Spoons in the UK`
      : isRare
        ? `● Rare Find · ${r.pubs} of ${totalPubs} Spoons`
        : `Standard Menu · ${r.pubs} of ${totalPubs} Spoons`;

  const badgeCls = isExclusive
    ? 'border-amber-300/60 bg-amber-400/20 text-amber-200'
    : isUltraRare
      ? 'border-fuchsia-300/50 bg-fuchsia-400/18 text-fuchsia-200'
      : isRare
        ? 'border-sky-300/45 bg-sky-400/15 text-sky-200'
        : 'border-white/20 bg-white/10 text-cream/80';

  let verdictLine: string;
  if (isExclusive) {
    verdictLine =
      excl > 1
        ? `The only Spoons in the UK pouring this, plus ${excl - 1} more 1-of-1 exclusive${excl - 1 === 1 ? '' : 's'} behind the bar.`
        : 'The only Spoons in the UK pouring this drink right now.';
  } else if (r.pubs === 2 && r.others.length > 0) {
    verdictLine = `Only poured here and at ${r.others[0]}.`;
  } else if (isUltraRare && r.others.length > 0) {
    verdictLine = `Shared with just ${r.pubs - 1} other Spoons in the UK, including ${r.others.join(' & ')}.`;
  } else if (isRare) {
    const pct = Math.max(1, Math.round((r.pubs / totalPubs) * 100));
    verdictLine = `A proper local sleeper: fewer than ${pct}% of UK Spoons stock it.`;
  } else {
    verdictLine = `No secret stash here. Even your rarest drink is poured in ${r.pubs} Spoons across the UK.`;
  }

  return (
    <div className="space-y-4 text-cream">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
          Your Secret Stash
        </p>
        <h2 className="mt-1 text-2xl leading-[1.08] font-bold text-cream">
          Rarest drink on the menu.
        </h2>
      </div>

      <div className="rounded-3xl border border-amber-300/35 bg-gradient-to-br from-amber-400/14 via-black/45 to-fuchsia-500/12 p-5 shadow-2xl">
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${badgeCls}`}
        >
          {badgeText}
        </span>

        <div className="mt-3 text-[clamp(1.75rem,7.8vw,2.55rem)] leading-[1.05] font-bold tracking-[-0.02em] text-cream">
          {r.name}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-cream/85">{verdictLine}</p>

        {runnersUp.length > 0 && (
          <div className="mt-4 space-y-1.5 border-t border-white/12 pt-3">
            <div className="text-[10px] font-bold tracking-[0.16em] text-cream/50 uppercase">
              Also rare behind the bar
            </div>
            {runnersUp.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 text-xs text-cream/85"
              >
                <span className="min-w-0 leading-snug font-semibold">{item.name}</span>
                <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                  {item.pubs === 1 ? '1 of 1' : `${item.pubs} pubs`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5 text-xs text-cream/75">
        <span>
          Menu size: <strong className="text-cream">{pub.menuSize} drinks</strong>
        </span>
        <span className="font-bold text-amber-300">
          {pub.menuRank <= Math.ceil(totalPubs / 2)
            ? `#${pub.menuRank} biggest in the UK`
            : `#${totalPubs - pub.menuRank + 1} smallest in the UK`}
        </span>
      </div>
    </div>
  );
}
