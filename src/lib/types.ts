export type Tag = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  feature_image: string | null;
  visibility: "public" | "internal";
  meta_title: string | null;
  meta_description: string | null;
  accent_color: string | null;
  url: string;
  count?: { posts: number };
};

export type Author = {
  id: string;
  name: string;
  slug: string;
  profile_image: string | null;
  cover_image: string | null;
  bio: string | null;
  website: string | null;
  location: string | null;
  twitter: string | null;
  facebook: string | null;
  linkedin?: string | null;
  meta_title: string | null;
  meta_description: string | null;
  url: string;
  count?: { posts: number };
};

export type Post = {
  id: string;
  uuid: string;
  slug: string;
  title: string;
  html?: string;
  excerpt: string;
  custom_excerpt: string | null;
  feature_image: string | null;
  feature_image_alt: string | null;
  feature_image_caption: string | null;
  featured: boolean;
  visibility: string;
  published_at: string;
  updated_at: string;
  reading_time: number;
  canonical_url: string | null;
  og_image: string | null;
  og_title: string | null;
  og_description: string | null;
  twitter_image: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  meta_title: string | null;
  meta_description: string | null;
  url: string;
  tags?: Tag[];
  authors?: Author[];
  primary_tag?: Tag | null;
  primary_author?: Author | null;
};

export type Pagination = {
  page: number;
  limit: number;
  pages: number;
  total: number;
  next: number | null;
  prev: number | null;
};

export type NavItem = { label: string; url: string };

export type NavGroup = {
  label: string;
  url: string | null;
  children: NavItem[];
};

export type Settings = {
  title: string;
  description: string;
  logo: string | null;
  icon: string | null;
  accent_color: string | null;
  cover_image: string | null;
  twitter: string | null;
  facebook: string | null;
  navigation: NavItem[];
  secondary_navigation: NavItem[];
  meta_title: string | null;
  meta_description: string | null;
  members_enabled: boolean;
  comments_enabled: "all" | "paid" | "off";
  url: string;
};
