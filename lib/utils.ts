import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  CampusSetting,
  DegreeLevel,
  InstitutionType,
  OwnershipType,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(
  value: number | null | undefined,
  digits = 0
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function formatRatio(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }
  return `${Math.round(value)}:1`;
}

export function formatInstitutionType(type: InstitutionType): string {
  switch (type) {
    case "PUBLIC_UNIVERSITY":
      return "Public 4-Year University";
    case "PRIVATE_NONPROFIT_UNIVERSITY":
      return "Private Nonprofit University";
    case "COMMUNITY_COLLEGE":
      return "Public Community College";
    case "TECHNICAL_COLLEGE":
      return "Technical & Career College";
    case "PRIVATE_FOR_PROFIT":
      return "Private Career / For-Profit";
    default:
      return "Texas Institution";
  }
}

export function formatInstitutionTypeShort(type: InstitutionType): string {
  switch (type) {
    case "PUBLIC_UNIVERSITY":
      return "Public 4-Yr";
    case "PRIVATE_NONPROFIT_UNIVERSITY":
      return "Private 4-Yr";
    case "COMMUNITY_COLLEGE":
      return "Community College";
    case "TECHNICAL_COLLEGE":
      return "Technical";
    case "PRIVATE_FOR_PROFIT":
      return "Private Career";
    default:
      return "Institution";
  }
}

export function formatOwnership(ownership: OwnershipType): string {
  switch (ownership) {
    case "PUBLIC":
      return "Public";
    case "PRIVATE_NONPROFIT":
      return "Private Nonprofit";
    case "PRIVATE_FOR_PROFIT":
      return "Private For-Profit";
  }
}

export function formatDegreeLevel(level: DegreeLevel): string {
  switch (level) {
    case "GRADUATE":
      return "Graduate & Doctoral";
    case "BACHELOR":
      return "Bachelor's";
    case "ASSOCIATE":
      return "Associate";
    case "CERTIFICATE":
      return "Certificate";
  }
}

export function formatCampusSetting(setting: CampusSetting): string {
  switch (setting) {
    case "CITY_LARGE":
      return "Large City";
    case "CITY_MIDSIZE":
      return "Midsize City";
    case "CITY_SMALL":
      return "Small City";
    case "SUBURB":
      return "Suburban";
    case "TOWN":
      return "College Town";
    case "RURAL":
      return "Rural";
    default:
      return "Not available";
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 0 &&
        !["of", "the", "at", "and", "in", "for"].includes(w.toLowerCase())
    );
  if (words.length === 0) return "TX";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
