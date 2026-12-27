// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: FSL-1.1-MIT
import { distribution } from "./distribution";

import type { Location } from "./regions";

// Census QuickFacts, Dec 2026. Under 5, under 18, and 65+ as percent
// of all residents. Apply these shares to the matching extract only.
// https://www.census.gov/quickfacts/fact/table/sanfranciscocitycalifornia/AGE135223
// https://www.census.gov/quickfacts/fact/table/newyorkcitynewyork/BPS030224
// https://www.census.gov/quickfacts/fact/table/sanjuanmunicipiopuertorico/HSD410224
// https://www.census.gov/quickfacts/fact/table/urbanhonolulucdphawaii/HSD310223
const cities: Record<string, readonly [number, number, number]> = {
  "US/SanFrancisco": [4.1, 13.7, 17.6],
  "US/NewYork": [5.7, 20.2, 16.6],
  "PR/SanJuan": [2.9, 13.5, 25.7],
  "US/Honolulu": [4.5, 16.5, 22],
};

// The smallest walking rig represents a five-year-old. Split 15–19
// proportionately at 18 before fitting city totals. Preserve the national
// distribution within each age band. 80+ is a single published bucket.
export function profile(location?: Location) {
  const code = location?.country.toUpperCase() ?? "";
  const country = Object.hasOwn(distribution, code) ? code : "world";
  const row = distribution[country]!;
  const place = country + "/" + location?.district;
  const city = cities[place];
  const bands: { low: number; high: number; weight: number; fraction: number; group: number }[] = [];
  const totals = [0, 0, 0];
  for (let i = 0; i < 16; i++) {
    const f = row[2 * i]!,
      m = row[2 * i + 1]!;
    const start = 5 + i * 5;
    const add = (low: number, high: number, share: number) => {
      const group = low < 18 ? 0 : low < 65 ? 1 : 2;
      const weight = (f + m) * share;
      totals[group] = totals[group]! + weight;
      bands.push({ low, high, group, weight, fraction: f + m > 0 ? f / (f + m) : 0.5 });
    };
    if (start === 15) {
      add(15, 17, 0.6);
      add(18, 19, 0.4);
    } else add(start, start === 80 ? 94 : start + 4, 1);
  }
  const target = city ? [city[1] - city[0], 100 - city[1] - city[2], city[2]] : totals;
  const total = target[0]! + target[1]! + target[2]!;
  const youth = target[0]! / total;
  let sum = 0;
  for (const b of bands) {
    sum += (b.weight * target[b.group]!) / totals[b.group]! / total;
    b.weight = sum;
  }
  return {
    source: city ? place : country,
    mix: Object.freeze({ youth, older: target[2]! / total }),
    sample(draw: number, adult: boolean) {
      const q = adult ? bands[2]!.weight + draw * (1 - bands[2]!.weight) : draw;
      let n = 0;
      while (n < bands.length - 1 && q >= bands[n]!.weight) n++;
      const b = bands[n]!;
      const start = n ? bands[n - 1]!.weight : 0;
      const f = Math.max(0, Math.min(1 - Number.EPSILON, (q - start) / (b.weight - start)));
      // Approximate the open-ended tail, favoring early eighties.
      const part = b.low === 80 ? 1 - Math.sqrt(1 - f) : f;
      return { age: b.low + Math.floor(part * (b.high - b.low + 1)), female: b.fraction };
    },
  };
}
