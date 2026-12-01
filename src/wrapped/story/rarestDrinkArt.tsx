export const drinkArtLabels = {
  lager: 'Lager & Pilsner',
  ale: 'Cask Ale & IPA',
  stout: 'Stout & Porter',
  cider: 'Cider & Scrumpy',
  spirits: 'Whisky & Spirits',
  wine: 'Wine & Reserve',
  cocktail: 'Cocktails & Wildcards',
} as const;

export type DrinkCategory = keyof typeof drinkArtLabels;

// Match serves before ingredients, and explicit styles before ambiguous colour names.
export function classifyRarestDrink(name: string): DrinkCategory {
  const drink = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '');
  if (/\b(smirnoff ice|vodka and monster|vodkashake|hooch|vk|cocktails?|\w*bomb|jager\w*|buzzballz|spritz\w*|mojito|margarita|martini|pitcher|sour|daiquiri|negroni|mule|shots?|liqueur)\b/.test(drink)) return 'cocktail';
  if (/\b(bulmers|cyder|cider|scrumpy|perry|orchards?|lilleys?|sandford|gwynt|stowford|kopparberg|rekorderlig|old mout|inchs?|strongbow|thatch\w*)\b/.test(drink)) return 'cider';
  if (/\b(stout|porter|guinness)\b/.test(drink)) return 'stout';
  if (/\b(mahou|asahi|staropramen|tyskie|1664|camden hells|efes|desperados|becks|modelo|lager|pilsner|pilsener|pils|helles|kolsch|miller|bud(?:weiser)?|corona|peroni|madri|estrella|moretti|carling|fosters?|coors|heineken|san miguel|stella|kronenbourg|tengu|krombacher|birra)\b/.test(drink)) return 'lager';
  if (/\b(echo falls|sacha lichine|zinfandel|wine|rioja|merlot|malbec|shiraz|pinot|sauvignon|chardonnay|prosecco|champagne|cava|rose|crianza|reserva|chenin)\b/.test(drink)) return 'wine';
  if (/\b(wray and nephew|wray & nephew|bells|beefeater|captain morgan|smirnoff|jose cuervo|glenfiddich|glenmorangie|hennessy|tanqueray|southern comfort|strika|bombay sapphire|gordons|disaronno|sambuca|bacardi|grey goose|schnapps|flavar|kahlua|malibu|baileys|johnnie walker|limoncello|whiske?y|scotch|malt|bourbon|gin|rum|vodka|cognac|brandy|tequila|mezcal|absolut|jack daniels?|jameson|courvoisier|rampur|black bottle)\b/.test(drink)) return 'spirits';
  if (/\b(dark|oatmeal)\b/.test(drink)) return 'stout';
  return 'ale';
}
