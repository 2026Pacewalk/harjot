import type { FieldDef } from "../fields";

export const PROFILE_FIELDS: FieldDef[] = [
  { name: "_identity", label: "Identity", type: "section" },
  { name: "name", label: "Name", type: "text", required: true },
  { name: "title", label: "Title", type: "text", help: "e.g. On-camera presenter · Selected collaborations" },
  { name: "tagline", label: "Tagline", type: "text", wide: true },
  { name: "shortIntro", label: "Short introduction", type: "textarea", rows: 3, wide: true, help: "Used on the homepage and in search results." },
  { name: "bio", label: "Professional biography", type: "textarea", rows: 10, wide: true, help: "Approved copy only. Blank line = new paragraph." },
  { name: "_media", label: "Photography", type: "section" },
  { name: "photoUrl", label: "Profile photograph", type: "image", help: "Portrait, 4:5, at least 1200px wide." },
  { name: "photoAlt", label: "Photo alt text", type: "text" },
  { name: "coverUrl", label: "Cover photograph", type: "image", help: "Landscape, 21:9 or 16:9." },
  { name: "_links", label: "Links", type: "section" },
  { name: "websiteUrl", label: "Website", type: "url" },
  { name: "instagramUrl", label: "Instagram URL", type: "url" },
  { name: "_lists", label: "Categories & capabilities", type: "section" },
  { name: "categories", label: "Content categories (one per line)", type: "list", rows: 6 },
  { name: "interests", label: "Professional interests (one per line)", type: "list", rows: 6 },
  { name: "capabilities", label: "Capabilities (one per line)", type: "list", rows: 8, help: "Used for PACEWALK." },
  { name: "audienceLocations", label: "Audience locations (one per line)", type: "list", rows: 6, help: "Only from verified analytics." },
  { name: "_status", label: "Status", type: "section" },
  { name: "isPlaceholder", label: "Still sample content", type: "boolean", help: "Untick once the approved biography and photographs are in place.", wide: true },
];
