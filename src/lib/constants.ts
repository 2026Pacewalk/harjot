// Shared option lists. Safe to import from client and server code.

export type Option<T extends string = string> = { value: T; label: string };

export const LEAD_STATUSES = [
  { value: "new", label: "New", tone: "accent" },
  { value: "reviewing", label: "Reviewing", tone: "neutral" },
  { value: "contacted", label: "Contacted", tone: "neutral" },
  { value: "qualified", label: "Qualified", tone: "positive" },
  { value: "commercial_requested", label: "Commercial Requested", tone: "accent" },
  { value: "commercial_sent", label: "Commercial Sent", tone: "neutral" },
  { value: "follow_up", label: "Follow-Up", tone: "warning" },
  { value: "negotiation", label: "Negotiation", tone: "warning" },
  { value: "confirmed", label: "Confirmed", tone: "positive" },
  { value: "shoot_scheduled", label: "Shoot Scheduled", tone: "positive" },
  { value: "production", label: "Production", tone: "positive" },
  { value: "published", label: "Published", tone: "positive" },
  { value: "completed", label: "Completed", tone: "positive" },
  { value: "not_interested", label: "Not Interested", tone: "muted" },
  { value: "rejected", label: "Rejected", tone: "muted" },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"];
export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((s) => s.value) as [LeadStatus, ...LeadStatus[]];
export const leadStatusLabel = (v: string) => LEAD_STATUSES.find((s) => s.value === v)?.label ?? v;
export const leadStatusTone = (v: string) => LEAD_STATUSES.find((s) => s.value === v)?.tone ?? "neutral";

export const LEAD_TYPES = [
  { value: "collaboration", label: "Collaboration Request" },
  { value: "commercial", label: "Commercial Request" },
  { value: "media_kit", label: "Media Kit Download" },
  { value: "agency", label: "Agency Enquiry" },
  { value: "contact", label: "Contact" },
] as const satisfies readonly Option[];
export const leadTypeLabel = (v: string) => LEAD_TYPES.find((s) => s.value === v)?.label ?? v;

export const COLLABORATION_TYPES = [
  { value: "project_showcase", label: "Project Showcase" },
  { value: "property_tour", label: "Property Tour / Walkthrough" },
  { value: "brand_feature", label: "Brand Story / Feature" },
  { value: "interview", label: "Interview / Conversation" },
  { value: "product_integration", label: "Product Integration" },
  { value: "experience", label: "Experience Video" },
  { value: "event", label: "Event Coverage" },
  { value: "custom", label: "Custom Campaign" },
] as const satisfies readonly Option[];
export const collaborationTypeLabel = (v?: string | null) =>
  COLLABORATION_TYPES.find((s) => s.value === v)?.label ?? v ?? "";

export const CAMPAIGN_SCOPES = [
  { value: "single_reel", label: "Single Reel" },
  { value: "single_project", label: "Single Project" },
  { value: "monthly", label: "Monthly Campaign" },
  { value: "multi_video", label: "Multi-video Campaign" },
  { value: "long_term", label: "Long-term Brand Partnership" },
  { value: "custom", label: "Custom" },
] as const satisfies readonly Option[];
export const campaignScopeLabel = (v?: string | null) =>
  CAMPAIGN_SCOPES.find((s) => s.value === v)?.label ?? v ?? "";

export const BUDGET_RANGES = [
  "Under ₹1 Lakh",
  "₹1 – 2.5 Lakh",
  "₹2.5 – 5 Lakh",
  "₹5 – 10 Lakh",
  "₹10 Lakh +",
  "Prefer to discuss",
] as const;

export const CAMPAIGN_TIMELINES = [
  "Within 2 weeks",
  "Within a month",
  "1 – 3 months",
  "3 months +",
  "Flexible",
] as const;

export const INDUSTRY_OPTIONS = [
  "Real Estate Developer",
  "Builder",
  "Architect",
  "Interior Designer",
  "Luxury Home Designer",
  "Landscape Designer",
  "Furniture",
  "Lighting",
  "Home Automation",
  "Flooring",
  "Tiles",
  "Sanitary / Bathroom",
  "Modular Kitchen",
  "Home Décor",
  "Construction Materials",
  "Cement",
  "Paints",
  "Doors & Windows",
  "Luxury Lifestyle",
  "Hotel / Resort",
  "Restaurant / Hospitality",
  "Premium Retail",
  "Automobile",
  "PR Agency",
  "Digital Marketing Agency",
  "Advertising Agency",
  "Brand Consultant",
  "Event Company",
  "Other",
] as const;

export const DELIVERABLE_OPTIONS = [
  "Instagram Reel(s)",
  "Property walkthrough film",
  "Brand film",
  "Founder / expert interview",
  "Photography",
  "Drone footage",
  "Stories",
  "Collaboration post",
  "Edits for paid ads",
  "YouTube long-form",
] as const;

export const GOAL_OPTIONS = [
  "Brand awareness",
  "Project launch",
  "Sales enquiries",
  "Footfall / site visits",
  "Premium positioning",
  "Content for ads",
  "Social media growth",
] as const;

export const USAGE_SCOPES = [
  { value: "organic", label: "Organic usage" },
  { value: "brand_social", label: "Brand social usage" },
  { value: "website", label: "Website usage" },
  { value: "paid_ads", label: "Paid advertising usage" },
] as const satisfies readonly Option[];

export const USAGE_DURATIONS = [
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "6m", label: "6 months" },
  { value: "12m", label: "12 months" },
  { value: "custom", label: "Custom" },
] as const satisfies readonly Option[];

export const APPROVAL_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "client_review", label: "Client Review" },
  { value: "revision", label: "Revision" },
  { value: "approved", label: "Approved" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
] as const satisfies readonly Option[];

export const USER_ROLES = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "ADMIN", label: "Admin" },
  { value: "SALES", label: "Sales" },
  { value: "CONTENT", label: "Content Manager" },
] as const satisfies readonly Option[];

export const AVAILABILITY = [
  { value: "available", label: "Available for collaborations" },
  { value: "limited", label: "Limited availability" },
  { value: "not_accepting", label: "Currently not accepting new collaborations" },
] as const satisfies readonly Option[];

export const PROFILE_KEYS = ["harjot", "property1313", "pacewalk"] as const;
export type ProfileKey = (typeof PROFILE_KEYS)[number];

export const MAIN_NAV = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/harjot-singh-bains", label: "Harjot" },
  { href: "/property1313", label: "Property1313" },
  { href: "/collaborations", label: "Collaborations" },
  { href: "/commercial-kit", label: "Commercial Kit" },
  { href: "/pacewalk", label: "PACEWALK" },
  { href: "/contact", label: "Contact" },
] as const;

export const UPLOAD_LIMITS = {
  /** Per attachment on the public collaboration form */
  leadFileBytes: 15 * 1024 * 1024,
  leadMaxFiles: 5,
  /** Admin media library */
  imageBytes: 12 * 1024 * 1024,
  pdfBytes: 40 * 1024 * 1024,
  videoBytes: 300 * 1024 * 1024,
} as const;

export const LEAD_ATTACHMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;
