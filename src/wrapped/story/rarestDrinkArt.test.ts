import { describe, expect, it } from 'vitest';
import { classifyRarestDrink } from './rarestDrinkArt';

describe('classifyRarestDrink', () => {
  it.each([
    ['Seven Bro7hers Pilsner', 'lager'],
    ['Portobello London Pilsner', 'lager'],
    ['Adnams - Ghost Ship', 'ale'],
    ['Falstaff - Good Bad & Drunk', 'ale'],
    ['Glamorgan - Welsh Cake Stout', 'stout'],
    ['Sandford Orchards Devon Red', 'cider'],
    ['Strongbow Dark Fruit', 'cider'],
    ['Rampur Double Cask Indian Single Malt Whisky', 'spirits'],
    ['Cune Rioja Crianza', 'wine'],
    ['Amarettobomb', 'cocktail'],
    ['Espresso Martini', 'cocktail'],
  ])('selects the artwork for %s', (name, category) => {
    expect(classifyRarestDrink(name)).toBe(category);
  });
});
