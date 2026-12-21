import "server-only";
import type { Area } from "../auth";
import { APPROVAL_STATUSES, USAGE_DURATIONS, USAGE_SCOPES } from "../constants";
import { db } from "../db";
import type { FieldDef } from "../fields";

export type ModelName = "testimonial" | "brand" | "faq" | "category" | "industry" | "statistic" | "resultMetric" | "commercialPackage" | "video" | "landingPage";

export type Column = { key: string; label: string; format?: "boolean" | "date" | "text" | "flags" | "select" };

export type ResourceConfig = {
  key: string;
  model: ModelName;
  label: string;
  singular: string;
  area: Area;
  description?: string;
  notice?: string;
  fields: FieldDef[];
  columns: Column[];
  orderBy: Record<string, "asc" | "desc">[];
  titleField: string;
  slugFrom?: string;
  duplicable?: boolean;
  /** Server-side rule checks before saving. Return an error message to block. */
  validate?: (data: Record<string, unknown>) => string | null;
};

const bool = (name: string, label: string, help?: string): FieldDef => ({ name, label, type: "boolean", help });
const order: FieldDef = { name: "sortOrder", label: "Sort order", type: "number", help: "Lower numbers appear first." };
const permissionRule = (data: Record<string, unknown>) =>
  data.isPublished && !data.permissionConfirmed ? "Confirm written permission before publishing." : null;

export const RESOURCES: ResourceConfig[] = [
  {
    key: "videos",
    model: "video",
    label: "Videos",
    singular: "Video",
    area: "content",
    description: "Showreel, reels and films. Upload an MP4 or paste a YouTube, Vimeo or Instagram URL — never scraped.",
    titleField: "title",
    orderBy: [{ isShowreel: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    columns: [
      { key: "title", label: "Title" },
      { key: "sourceType", label: "Source" },
      { key: "orientation", label: "Format" },
      { key: "flags", label: "Placement", format: "flags" },
      { key: "isPublished", label: "Published", format: "boolean" },
      { key: "isPlaceholder", label: "Sample", format: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      {
        name: "sourceType",
        label: "Video source",
        type: "select",
        required: true,
        options: [
          { value: "upload", label: "Uploaded MP4" },
          { value: "youtube", label: "YouTube" },
          { value: "vimeo", label: "Vimeo" },
          { value: "instagram", label: "Instagram Reel" },
        ],
      },
      { name: "orientation", label: "Orientation", type: "select", required: true, options: [{ value: "vertical", label: "Vertical 9:16" }, { value: "landscape", label: "Landscape 16:9" }] },
      { name: "videoUrl", label: "Uploaded video (MP4)", type: "video", help: "For 'Uploaded MP4'. Keep reels under ~40 MB for fast playback." },
      { name: "externalUrl", label: "YouTube / Vimeo / Instagram URL", type: "url", placeholder: "https://www.instagram.com/reel/…" },
      { name: "posterUrl", label: "Poster / thumbnail image", type: "image", help: "Loads first. 9:16 for reels, 16:9 for films. Leave blank for Instagram reels — the cover is fetched automatically on save." },
      { name: "posterAlt", label: "Poster alt text", type: "text" },
      { name: "instagramUrl", label: "‘Watch on Instagram’ link", type: "url" },
      { name: "durationSec", label: "Duration (seconds)", type: "number" },
      { name: "brand", label: "Brand", type: "text" },
      { name: "location", label: "Location", type: "text" },
      { name: "categoryId", label: "Category", type: "select", options: [], source: "categories" },
      { name: "projectId", label: "Linked project", type: "select", options: [], source: "projects" },
      { name: "description", label: "Short description", type: "textarea", rows: 3, wide: true },
      bool("harjotFeatured", "Harjot featured"),
      bool("isShowreel", "Use as showreel", "The first published showreel is shown on the homepage."),
      bool("isFeatured", "Feature in ‘Watch our work’"),
      bool("isPublished", "Published"),
      bool("isPlaceholder", "Sample (placeholder) content"),
      order,
    ],
  },
  {
    key: "categories",
    model: "category",
    label: "Categories",
    singular: "Category",
    area: "content",
    description: "Portfolio filters. Categories without published projects are hidden from the filter bar.",
    titleField: "name",
    slugFrom: "name",
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    columns: [
      { key: "name", label: "Name" },
      { key: "slug", label: "Slug" },
      { key: "sortOrder", label: "Order" },
      { key: "isVisible", label: "Visible", format: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", help: "Leave blank to generate from the name." },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      order,
      bool("isVisible", "Visible"),
    ],
  },
  {
    key: "industries",
    model: "industry",
    label: "Industries",
    singular: "Industry",
    area: "content",
    description: "“Who we collaborate with” cards. Each links to a portfolio filter.",
    titleField: "name",
    slugFrom: "name",
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    columns: [
      { key: "name", label: "Name" },
      { key: "portfolioCategorySlug", label: "Links to filter" },
      { key: "isVisible", label: "Visible", format: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text" },
      { name: "blurb", label: "Short description", type: "textarea", rows: 2, wide: true },
      { name: "portfolioCategorySlug", label: "Portfolio filter", type: "select", options: [], source: "categorySlugs" },
      { name: "imageUrl", label: "Image", type: "image" },
      order,
      bool("isVisible", "Visible"),
    ],
  },
  {
    key: "statistics",
    model: "statistic",
    label: "Statistics",
    singular: "Statistic",
    area: "content",
    description: "Followers, views, reach and other audience metrics shown on profiles.",
    notice: "Enter only verified figures from the platform's own analytics, with the date they were last checked. Never estimate.",
    titleField: "label",
    orderBy: [{ profileKey: "asc" }, { sortOrder: "asc" }],
    columns: [
      { key: "profileKey", label: "Profile" },
      { key: "label", label: "Metric" },
      { key: "value", label: "Value" },
      { key: "lastUpdated", label: "Last updated", format: "date" },
      { key: "isVisible", label: "Visible", format: "boolean" },
    ],
    fields: [
      {
        name: "profileKey",
        label: "Profile",
        type: "select",
        required: true,
        options: [
          { value: "harjot", label: "Harjot Singh Bains" },
          { value: "property1313", label: "Property1313" },
          { value: "pacewalk", label: "PACEWALK" },
        ],
      },
      { name: "label", label: "Label", type: "text", required: true, placeholder: "Instagram followers" },
      { name: "value", label: "Value", type: "text", required: true, placeholder: "e.g. 250K" },
      { name: "lastUpdated", label: "Last updated", type: "date", required: true },
      { name: "source", label: "Source", type: "text", placeholder: "Instagram Insights" },
      { name: "note", label: "Internal note", type: "text" },
      order,
      bool("isVisible", "Visible"),
    ],
  },
  {
    key: "results",
    model: "resultMetric",
    label: "Campaign Results",
    singular: "Result",
    area: "content",
    description: "Verified campaign metrics. Shown in “Campaign impact” and on project pages.",
    notice: "Publish only verified figures with the campaign and reporting period. Results are never auto-generated.",
    titleField: "metric",
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    columns: [
      { key: "campaign", label: "Campaign" },
      { key: "metric", label: "Metric" },
      { key: "value", label: "Value" },
      { key: "reportingPeriod", label: "Period" },
      { key: "isPublished", label: "Published", format: "boolean" },
    ],
    fields: [
      { name: "campaign", label: "Campaign", type: "text", required: true },
      { name: "projectId", label: "Linked project", type: "select", options: [], source: "projects" },
      { name: "metric", label: "Metric", type: "text", required: true, placeholder: "Views, Reach, Watch time, Enquiries…" },
      { name: "value", label: "Value", type: "text", required: true },
      { name: "reportingPeriod", label: "Reporting period", type: "text", required: true, placeholder: "First 30 days after publishing" },
      { name: "source", label: "Source", type: "text", placeholder: "Instagram Insights" },
      order,
      bool("isPublished", "Published"),
    ],
  },
  {
    key: "testimonials",
    model: "testimonial",
    label: "Testimonials",
    singular: "Testimonial",
    area: "content",
    notice: "Only real testimonials with written permission. They stay hidden until permission is confirmed and published.",
    titleField: "clientName",
    validate: permissionRule,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    columns: [
      { key: "clientName", label: "Client" },
      { key: "company", label: "Company" },
      { key: "permissionConfirmed", label: "Permission", format: "boolean" },
      { key: "isPublished", label: "Published", format: "boolean" },
    ],
    fields: [
      { name: "clientName", label: "Client name", type: "text", required: true },
      { name: "company", label: "Company", type: "text" },
      { name: "designation", label: "Designation", type: "text" },
      { name: "projectId", label: "Project", type: "select", options: [], source: "projects" },
      { name: "quote", label: "Quote", type: "textarea", rows: 4, required: true, wide: true },
      { name: "photoUrl", label: "Photo", type: "image" },
      { name: "logoUrl", label: "Logo", type: "image" },
      bool("permissionConfirmed", "Written permission to publish confirmed"),
      bool("isPublished", "Published"),
      order,
    ],
  },
  {
    key: "brands",
    model: "brand",
    label: "Brands",
    singular: "Brand",
    area: "content",
    notice: "Add only brands you have actually collaborated with and have permission to display.",
    titleField: "name",
    validate: permissionRule,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    columns: [
      { key: "name", label: "Brand" },
      { key: "permissionConfirmed", label: "Permission", format: "boolean" },
      { key: "isPublished", label: "Published", format: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "logoUrl", label: "Logo", type: "image", help: "Transparent PNG or SVG-converted PNG works best." },
      { name: "websiteUrl", label: "Website", type: "url" },
      { name: "projectId", label: "Project", type: "select", options: [], source: "projects" },
      bool("permissionConfirmed", "Permission to display logo confirmed"),
      bool("isPublished", "Published"),
      order,
    ],
  },
  {
    key: "faqs",
    model: "faq",
    label: "FAQs",
    singular: "FAQ",
    area: "content",
    titleField: "question",
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    columns: [
      { key: "question", label: "Question" },
      { key: "group", label: "Group" },
      { key: "isPublished", label: "Published", format: "boolean" },
    ],
    fields: [
      { name: "question", label: "Question", type: "text", required: true, wide: true },
      { name: "answer", label: "Answer", type: "textarea", rows: 5, required: true, wide: true },
      {
        name: "group",
        label: "Group",
        type: "select",
        required: true,
        options: [
          { value: "general", label: "General" },
          { value: "production", label: "Production" },
          { value: "commercial", label: "Commercial" },
          { value: "rights", label: "Usage rights" },
        ],
      },
      order,
      bool("isPublished", "Published"),
    ],
  },
  {
    key: "packages",
    model: "commercialPackage",
    label: "Commercial Packages",
    singular: "Package",
    area: "commercial",
    description: "Packages on the Commercial Kit page. Prices stay hidden unless ‘Show price’ is on.",
    titleField: "title",
    slugFrom: "title",
    duplicable: true,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    columns: [
      { key: "title", label: "Package" },
      { key: "showPrice", label: "Price shown", format: "boolean" },
      { key: "isPublic", label: "Public", format: "boolean" },
      { key: "isActive", label: "Active", format: "boolean" },
      { key: "sortOrder", label: "Order" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text" },
      { name: "tagline", label: "Tagline", type: "text", wide: true },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      { name: "idealFor", label: "Ideal for", type: "text", wide: true },
      { name: "deliverables", label: "Deliverables (one per line)", type: "list", rows: 6, wide: true },
      { name: "videos", label: "Number of videos", type: "text" },
      { name: "reels", label: "Number of reels", type: "text" },
      { name: "stories", label: "Stories", type: "text" },
      { name: "shootDuration", label: "Shoot duration", type: "text" },
      { name: "harjotAppearance", label: "Harjot appearance", type: "text" },
      { name: "crew", label: "Crew", type: "text" },
      { name: "editing", label: "Editing", type: "text" },
      { name: "posting", label: "Posting", type: "text" },
      { name: "collaborationPost", label: "Collaboration post", type: "text" },
      { name: "turnaround", label: "Turnaround", type: "text" },
      { name: "paidAdRights", label: "Paid advertising rights", type: "text" },
      { name: "travel", label: "Travel", type: "text" },
      {
        name: "usageRights",
        label: "Usage rights",
        type: "items",
        itemLabel: "Usage right",
        wide: true,
        fields: [
          { name: "scope", label: "Scope", type: "select", options: USAGE_SCOPES },
          { name: "duration", label: "Duration", type: "select", options: USAGE_DURATIONS },
          { name: "note", label: "Note", type: "text" },
        ],
      },
      { name: "addOns", label: "Add-ons (one per line)", type: "list", rows: 4, wide: true },
      bool("showPrice", "Show price publicly", "Off = ‘Request commercials’ is shown instead."),
      { name: "priceLabel", label: "Price label", type: "text", placeholder: "Starting from" },
      { name: "priceAmount", label: "Price (₹, whole rupees)", type: "number" },
      { name: "priceNote", label: "Price note", type: "text", placeholder: "+ GST, excluding travel" },
      { name: "ctaLabel", label: "CTA label", type: "text", placeholder: "Request commercials" },
      bool("isPublic", "Public (visible on the website)"),
      bool("isActive", "Active"),
      bool("isHighlighted", "Highlight this package"),
      order,
    ],
  },
  {
    key: "landing-pages",
    model: "landingPage",
    label: "Landing Pages",
    singular: "Landing page",
    area: "content",
    description: "Outreach pages at /collaborate/[slug] — e.g. /collaborate/architects?utm_source=instagram&utm_campaign=architect_outreach",
    titleField: "audience",
    slugFrom: "audience",
    duplicable: true,
    orderBy: [{ audience: "asc" }],
    columns: [
      { key: "audience", label: "Audience" },
      { key: "slug", label: "URL" },
      { key: "isPublished", label: "Published", format: "boolean" },
    ],
    fields: [
      { name: "audience", label: "Audience", type: "text", required: true, placeholder: "Interior Designers" },
      { name: "slug", label: "Slug", type: "text", help: "The page lives at /collaborate/slug" },
      { name: "headline", label: "Headline", type: "text", required: true, wide: true },
      { name: "intro", label: "Intro", type: "textarea", rows: 3, wide: true },
      { name: "benefits", label: "Benefits (one per line)", type: "list", rows: 5, wide: true },
      { name: "categorySlugs", label: "Show work from categories", type: "multiselect", options: [], source: "categorySlugs", wide: true },
      { name: "ctaLabel", label: "CTA label", type: "text" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2, wide: true },
      bool("isPublished", "Published"),
    ],
  },
];

export const PROJECT_APPROVAL_OPTIONS = APPROVAL_STATUSES;

export function getResource(key: string) {
  return RESOURCES.find((r) => r.key === key) ?? null;
}

type Delegate = {
  findMany(args?: unknown): Promise<Record<string, unknown>[]>;
  findUnique(args: unknown): Promise<Record<string, unknown> | null>;
  findFirst(args: unknown): Promise<Record<string, unknown> | null>;
  create(args: unknown): Promise<Record<string, unknown>>;
  update(args: unknown): Promise<Record<string, unknown>>;
  delete(args: unknown): Promise<Record<string, unknown>>;
  count(args?: unknown): Promise<number>;
};

export function delegate(model: ModelName) {
  return (db as unknown as Record<ModelName, Delegate>)[model];
}

/** Replaces `source` placeholders with live options. */
export async function resolveFieldOptions(fields: FieldDef[]): Promise<FieldDef[]> {
  const needs = new Set(fields.map((f) => f.source).filter(Boolean));
  const [projects, categories] = await Promise.all([
    needs.has("projects") ? db.project.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } }) : [],
    needs.has("categories") || needs.has("categorySlugs") ? db.category.findMany({ select: { id: true, name: true, slug: true }, orderBy: { sortOrder: "asc" } }) : [],
  ]);
  return fields.map((f) => {
    if (f.type !== "select" && f.type !== "multiselect") return f;
    if (f.source === "projects") return { ...f, options: projects.map((p) => ({ value: p.id, label: p.title })) };
    if (f.source === "categories") return { ...f, options: categories.map((c) => ({ value: c.id, label: c.name })) };
    if (f.source === "categorySlugs") return { ...f, options: categories.map((c) => ({ value: c.slug, label: c.name })) };
    return f;
  });
}
