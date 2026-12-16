export type CenturyOption = "Pre-1700" | "1700s" | "1800s" | "1900s" | "2000s";

export type PeriodOption =
  | "Medieval"
  | "Tudor"
  | "Stuart"
  | "Interregnum"
  | "Georgian"
  | "Victorian"
  | "Modern";

export type ArticleStatus = "published" | "draft";

export interface FurtherReadingItem {
  title: string;
  author: string;
  source: string;
}

export interface ArticleAuthor {
  name: string;
  role: string;
  bio: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  author: ArticleAuthor;
  publishedAt: string;
  readingTimeMinutes: number;
  coverImage: string;
  coverCaption?: string;
  featured: boolean;
  featuredRank?: number;
  status: ArticleStatus;
  century: CenturyOption;
  subject: string;
  state: string;
  theme: string;
  period: PeriodOption;
  primeMinister: string;
  monarch: string;
  collection: string;
  furtherReading?: FurtherReadingItem[];
  isSampleSeed?: boolean;
}

export interface ArticleInput {
  slug?: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  content: string;
  author?: Partial<ArticleAuthor>;
  publishedAt?: string;
  coverImage?: string;
  coverCaption?: string;
  featured?: boolean;
  featuredRank?: number;
  status?: ArticleStatus;
  century: CenturyOption;
  subject: string;
  state: string;
  theme: string;
  period: PeriodOption;
  primeMinister?: string;
  monarch?: string;
  collection: string;
  furtherReading?: FurtherReadingItem[];
}

export interface ArticleFilterQuery {
  q?: string;
  century?: string;
  subject?: string;
  state?: string;
  theme?: string;
  period?: string;
  primeMinister?: string;
  monarch?: string;
  collection?: string;
  featured?: boolean;
  status?: ArticleStatus | "all";
  page?: number;
  limit?: number;
}

export interface FacetCount {
  label: string;
  count: number;
}

export interface TaxonomySummary {
  totalPublished: number;
  totalDrafts: number;
  centuries: FacetCount[];
  subjects: FacetCount[];
  states: FacetCount[];
  themes: FacetCount[];
  periods: FacetCount[];
  primeMinisters: FacetCount[];
  monarchs: FacetCount[];
  collections: FacetCount[];
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  subscribedAt: string;
}

export const CENTURIES: CenturyOption[] = [
  "Pre-1700",
  "1700s",
  "1800s",
  "1900s",
  "2000s",
];

export const PERIODS: PeriodOption[] = [
  "Medieval",
  "Tudor",
  "Stuart",
  "Interregnum",
  "Georgian",
  "Victorian",
  "Modern",
];

export const SUBJECTS: string[] = [
  "Political History",
  "Social & Cultural",
  "Local History",
  "Constitutional",
  "Biographies",
  "Oral History",
];

export const APPALACHIAN_AND_REGIONAL_STATES: string[] = [
  "Alabama",
  "Georgia",
  "Kentucky",
  "Maryland",
  "Massachusetts",
  "New York",
  "North Carolina",
  "Ohio",
  "Pennsylvania",
  "South Carolina",
  "Tennessee",
  "Virginia",
  "West Virginia",
  "United Kingdom",
];

export const THEMES: string[] = [
  "Elections & Franchise",
  "Dissent & Reform",
  "Print & Pamphlets",
  "Civic Architecture",
  "Trade & Rural Life",
  "Material Culture",
];

export const COLLECTIONS: string[] = [
  "Understanding Parliament",
  "Transatlantic Assemblies",
  "Local & State Heritage",
  "Oral History Archive",
  "Modern(ish) Chronicles",
];

export const GALLERY_IMAGES: { label: string; path: string }[] = [
  { label: "Parliamentary Chamber (18th c.)", path: "/images/hero-parliament-hall.jpg" },
  { label: "Colonial Harbour & Meeting Hall", path: "/images/article-cromwell-colonial.jpg" },
  { label: "Appalachian Vintage Farm Truck", path: "/images/article-appalachian-truck.jpg" },
  { label: "Classical Ruins & Portico", path: "/images/article-hadrian-ruins.jpg" },
  { label: "Archival Volumes & Charter", path: "/images/facet-theme.jpg" },
  { label: "Dispatch Box & Hourglass", path: "/images/facet-period.jpg" },
  { label: "Crown & Astrolabe Mezzotint", path: "/images/facet-monarch.jpg" },
  { label: "Domed Research Library", path: "/images/facet-collection.jpg" },
];
