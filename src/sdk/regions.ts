// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: FSL-1.1-MIT
import { country } from "../earth/countries";

type Position = { lat: number; lon: number };
export type Location = Position & { country: string; district?: string };

const regions = [
  ["SanFrancisco", -122.53, 37.7, -122.35, 37.82],
  ["NewYork", -74.03, 40.67, -73.93, 40.8],
  ["SanJuan", -66.14, 18.39, -66.025, 18.49],
  ["Shanghai", 121.42, 31.18, 121.56, 31.29],
  ["Melbourne", 144.92, -37.85, 145.01, -37.77],
] as const;
export type District = (typeof regions)[number][0];
export function districtAt(p: Position): District | undefined {
  return regions.find(([, w, s, e, n]) => p.lon >= w && p.lon <= e && p.lat >= s && p.lat <= n)?.[0];
}

// The offline place grid gives the nearest town in border cells. The
// Bangladesh Sundarbans have no such town near the river landing.
export function locate(p?: Position): Location | undefined {
  if (!p || !(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180)) return;
  const { lat, lon } = p;
  const code = lon >= 89.2 && lon <= 89.3 && lat >= 21.96 && lat <= 22.06 ? "BD" : country(lon, lat);
  const district =
    lon >= -157.89 && lon <= -157.8 && lat >= 21.26 && lat <= 21.33
      ? "Honolulu"
      : lon >= -74.05 && lon < -74.03 && lat >= 40.67 && lat <= 40.73
        ? "NewYork"
        : districtAt(p);
  return { lat, lon, country: code, district };
}
