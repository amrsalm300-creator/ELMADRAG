import type { PortableTextBlock } from "next-sanity";

export type SanityImage = {
  asset?: { _ref: string };
  alt?: string;
  hotspot?: unknown;
  crop?: unknown;
};

export type CategoryRef = { title: string; slug: string };

export type Category = CategoryRef & { _id: string; description?: string; count?: number };

export type PostCard = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt: string;
  author?: string;
  mainImage?: SanityImage;
  category?: CategoryRef;
};

export type Post = PostCard & { body?: PortableTextBlock[]; related: PostCard[] };

export type CategoryWithPosts = Category & { posts: PostCard[] };
