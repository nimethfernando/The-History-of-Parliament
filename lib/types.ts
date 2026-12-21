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
  theme: string;
  period: string;
  people: string;
  places: string;
  things: string;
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
  theme: string;
  period: string;
  people: string;
  places: string;
  things: string;
  furtherReading?: FurtherReadingItem[];
}

export interface ArticleFilterQuery {
  q?: string;
  theme?: string;
  period?: string;
  people?: string;
  places?: string;
  things?: string;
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
  themes: FacetCount[];
  periods: FacetCount[];
  people: FacetCount[];
  places: FacetCount[];
  things: FacetCount[];
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  subscribedAt: string;
}

export const PERIODS: string[] = [
  "Pre-1700",
  "1700s",
  "1800s",
  "1900s",
  "2000s",
];

export const THEMES: string[] = [
  "Civic & Political Life",
  "Social & Cultural",
  "Local Heritage",
  "Dissent & Reform",
  "Print & Ideas",
  "Trade & Rural Life",
];

export const PEOPLE_PRESETS: string[] = [
  "Civic Lawmakers",
  "Colonial Magistrates",
  "Mountain Farmers",
  "Classical Scholars",
  "Provincial Reformers",
  "County Freeholders",
  "Industrial Workers",
  "Fleet Street Printers",
];

export const US_STATES: readonly string[] = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
];

export const PLACES_PRESETS: string[] = [
  ...US_STATES,
  "Britain",
  "Mediterranean",
  "New England",
  "Switzerland",
];

export const THINGS_PRESETS: string[] = [
  "Charters & Journals",
  "Meetinghouses",
  "Vintage Farm Trucks",
  "Stone Porticoes",
  "Reform Petitions",
  "Viva-Voce Poll Books",
  "Oral History Tapes",
  "Printed Broadsheets",
];

export const GALLERY_IMAGES: { label: string; path: string }[] = [
  { label: "Assembly Chamber (18th c.)", path: "/images/hero-assembly-hall.jpg" },
  { label: "Harbor & Meeting Hall", path: "/images/article-cromwell-colonial.jpg" },
  { label: "Vintage Mountain Farm Truck", path: "/images/article-appalachian-truck.jpg" },
  { label: "Classical Portico & Ruins", path: "/images/article-hadrian-ruins.jpg" },
  { label: "Archival Volumes & Charter", path: "/images/facet-theme.jpg" },
  { label: "Dispatch Case & Hourglass", path: "/images/facet-period.jpg" },
  { label: "Classical Bust & Desk", path: "/images/facet-people.jpg" },
  { label: "Mezzotint Astrolabe & Arch", path: "/images/facet-places.jpg" },
  { label: "Domed Archive Reading Room", path: "/images/facet-things.jpg" },
];
