import { z } from "zod";

export const priorityWeightsSchema = z.object({
  programFit: z.number().min(0).max(100),
  affordability: z.number().min(0).max(100),
  academicAlignment: z.number().min(0).max(100),
  outcomes: z.number().min(0).max(100),
  location: z.number().min(0).max(100),
  campusEnvironment: z.number().min(0).max(100),
});

export const studentMatchProfileSchema = z.object({
  gradeLevel: z.string().max(40).default("11th Grade"),
  gpa: z.number().min(0).max(6.0).nullable().default(null),
  gpaScale: z.number().min(1).max(6.0).default(4.0),
  satScore: z.number().int().min(400).max(1600).nullable().default(null),
  actScore: z.number().int().min(1).max(36).nullable().default(null),
  classRankPercentile: z.number().min(1).max(100).nullable().default(null),
  preferredMajors: z.array(z.string().max(80)).max(10).default([]),
  careerInterests: z.array(z.string().max(80)).max(10).default([]),
  annualBudget: z.number().int().min(0).max(150000).nullable().default(null),
  texasResident: z.boolean().default(true),
  needsFinancialAid: z.boolean().default(true),
  familyIncomeBracket: z
    .enum(["0_30k", "30_48k", "48_75k", "75_110k", "110k_plus", "unspecified"])
    .default("unspecified"),
  preferredCities: z.array(z.string().max(60)).max(10).default([]),
  preferredRegions: z.array(z.string().max(60)).max(10).default([]),
  studentZip: z
    .string()
    .regex(/^(\d{5})?$/)
    .default(""),
  maxDistanceMiles: z.number().int().min(10).max(1000).nullable().default(null),
  campusSizes: z.array(z.string().max(30)).max(5).default([]),
  institutionTypes: z
    .array(
      z.enum([
        "PUBLIC_UNIVERSITY",
        "PRIVATE_NONPROFIT_UNIVERSITY",
        "COMMUNITY_COLLEGE",
        "TECHNICAL_COLLEGE",
        "PRIVATE_FOR_PROFIT",
      ])
    )
    .max(5)
    .default([]),
  campusSettings: z
    .array(
      z.enum([
        "CITY_LARGE",
        "CITY_MIDSIZE",
        "CITY_SMALL",
        "SUBURB",
        "TOWN",
        "RURAL",
        "UNKNOWN",
      ])
    )
    .max(7)
    .default([]),
  housingPreference: z
    .enum(["On-Campus", "Off-Campus", "Commuter", "Flexible"])
    .default("Flexible"),
  weights: priorityWeightsSchema.default({
    programFit: 25,
    affordability: 25,
    academicAlignment: 20,
    outcomes: 15,
    location: 10,
    campusEnvironment: 5,
  }),
});

export const advisorRequestSchema = z.object({
  message: z.string().trim().min(2).max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .default([]),
  studentContext: z
    .object({
      texasResident: z.boolean().optional(),
      annualBudget: z.number().nullable().optional(),
      preferredMajors: z.array(z.string()).optional(),
      preferredRegions: z.array(z.string()).optional(),
      savedSlugs: z.array(z.string()).optional(),
    })
    .optional(),
});

export const authSignInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  displayName: z.string().trim().min(1).max(60).optional(),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
  mode: z.enum(["signin", "signup"]).default("signin"),
});
