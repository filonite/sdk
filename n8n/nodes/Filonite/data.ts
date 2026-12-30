import type { IDataObject } from "n8n-workflow";

export interface Listing extends IDataObject {
  id: string;
  title: string | null;
  priceCents: number;
  url: string;
  department: string | null;
  city?: string | null;
  zipcode?: string | null;
  distanceKm?: number | null;
  category: string;
  condition: string | null;
  sellerType: string | null;
  publishedAt: string | null;
  imageUrls: string[];
}

export interface FiloniteEvent extends IDataObject {
  id: string;
  monitorId: string;
  matchedAt: string;
  priceCentsAtMatch: number;
  listing: Listing | null;
}

interface PriceRange extends IDataObject {
  medianCents: number;
  p25Cents: number | null;
  p75Cents: number | null;
}

export interface PriceComparison extends IDataObject {
  status: string;
  sampleSize: number;
  price: PriceRange | null;
  spread: string | null;
  period: { from: string; to: string };
}

const euros = (cents: number | null | undefined) =>
  cents === null || cents === undefined ? null : cents / 100;

export const simpleListing = (listing: Listing): IDataObject => ({
  id: listing.id,
  title: listing.title,
  price: euros(listing.priceCents),
  url: listing.url,
  department: listing.department,
  city: listing.city ?? null,
  zipcode: listing.zipcode ?? null,
  distanceKm: listing.distanceKm ?? null,
  category: listing.category,
  condition: listing.condition,
  sellerType: listing.sellerType,
  publishedAt: listing.publishedAt,
  imageUrl: listing.imageUrls[0] ?? null,
});

export const simpleEvent = ({
  id,
  monitorId,
  matchedAt,
  priceCentsAtMatch,
  listing,
}: FiloniteEvent): IDataObject => ({
  id,
  monitorId,
  matchedAt,
  title: listing?.title ?? null,
  price: euros(priceCentsAtMatch),
  url: listing?.url ?? null,
  department: listing?.department ?? null,
  city: listing?.city ?? null,
  zipcode: listing?.zipcode ?? null,
  distanceKm: listing?.distanceKm ?? null,
  category: listing?.category ?? null,
  condition: listing?.condition ?? null,
  imageUrl: listing?.imageUrls[0] ?? null,
});

export const simpleComparison = (comparison: PriceComparison): IDataObject => ({
  status: comparison.status,
  listingCount: comparison.sampleSize,
  medianPrice: euros(comparison.price?.medianCents),
  lowPrice: euros(comparison.price?.p25Cents),
  highPrice: euros(comparison.price?.p75Cents),
  spread: comparison.spread,
  from: comparison.period.from,
  to: comparison.period.to,
});

const cents = (price: unknown) => Math.round(Number(price) * 100);

const list = (text: unknown) =>
  String(text)
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");

export function criteriaOf(filters: IDataObject): IDataObject {
  const criteria: IDataObject = {};
  for (const [name, value] of Object.entries(filters)) {
    if (value === "" || value === null || value === undefined) continue;
    if (name === "priceMin" || name === "priceMax") criteria[`${name}Cents`] = cents(value);
    else if (["words", "excludeTitleWords", "brands", "models", "departments"].includes(name)) {
      const parts = list(value);
      if (parts.length > 0) criteria[name] = parts;
    } else if (!Array.isArray(value) || value.length > 0) criteria[name] = value;
  }
  return criteria;
}

export function monitorCriteriaOf(category: string, filters: IDataObject): IDataObject {
  const { words, excludeTitleWords, ...criteria } = criteriaOf(filters);
  const groups = (found: unknown) => (found as string[]).map((word) => [word]);
  return {
    categories: [category],
    ...criteria,
    ...(words ? { words: groups(words) } : {}),
    ...(excludeTitleWords ? { excludeTitleWords: groups(excludeTitleWords) } : {}),
  };
}
