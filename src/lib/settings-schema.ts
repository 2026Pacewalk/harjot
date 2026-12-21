import { AVAILABILITY } from "./constants";
import type { FieldGroup } from "./fields";

export const SETTINGS_DEFAULTS = {
  general: {
    siteName: "Property1313 × Harjot Singh Bains",
    shortName: "P1313 × HSB",
    tagline: "Premium Collaborations",
    productionCredit: "Strategy & Production by PACEWALK",
    availability: "available",
    availabilityNote: "Collaborations are subject to availability and approval.",
  },
  contact: {
    whatsappNumber: "",
    whatsappMessage:
      "Hello PACEWALK,\n\nI am interested in a Property1313 × Harjot Singh Bains collaboration.\n\nBrand:\nProject:\nLocation:\nCollaboration Type:",
    email: "",
    phone: "",
    officeName: "PACEWALK",
    officeAddress: "",
    officeHours: "",
  },
  social: {
    harjotInstagram: "",
    harjotYoutube: "",
    harjotX: "",
    property1313Instagram: "",
    property1313Youtube: "",
    pacewalkUrl: "https://pacewalk.com",
    pacewalkInstagram: "",
    pacewalkLinkedin: "",
  },
  legal: {
    collaborationDisclaimer:
      "Collaborations are subject to availability, suitability, commercial terms and final approval.",
    travelDisclaimer:
      "For shoots outside Chandigarh Tricity, travel, accommodation, transport, equipment logistics and crew expenses may be charged separately.",
    commercialDisclaimer:
      "Commercials are shared on request and depend on scope, deliverables, usage rights and schedule. Views, reach, engagement, leads and sales are never guaranteed.",
    endorsementNotice:
      "Collaboration content is produced only for approved commercial partnerships. It is not government communication and does not imply any official, governmental or political endorsement.",
  },
  analytics: {
    ga4Id: "",
    gtmId: "",
    metaPixelId: "",
  },
  notifications: {
    leadEmail: "",
    autoReplyEnabled: true,
    autoReplySubject: "We have received your collaboration request",
    autoReplyMessage:
      "We have received your collaboration request and will review it. Our collaboration team will contact you regarding availability, suitability and commercials.",
  },
  display: {
    showPlaceholders: true,
  },
  mediaKit: {
    enabled: true,
    gateEnabled: true,
    /** Private storage key of the uploaded PDF */
    fileKey: "",
    fileName: "Property1313-x-Harjot-Singh-Bains-Media-Kit.pdf",
    lastUpdatedLabel: "",
  },
  seo: {
    defaultTitle: "Property1313 × Harjot Singh Bains — Premium Brand Collaborations",
    titleTemplate: "%s · Property1313 × Harjot Singh Bains",
    defaultDescription:
      "Premium brand collaborations, cinematic project films and presenter-led storytelling with Property1313 × Harjot Singh Bains. Strategy & production by PACEWALK.",
    ogImage: "",
  },
};

export type Settings = typeof SETTINGS_DEFAULTS;
export type SettingsGroupKey = keyof Settings;

export const SETTINGS_GROUPS: (FieldGroup & { key: SettingsGroupKey })[] = [
  {
    key: "general",
    label: "General & availability",
    fields: [
      { name: "siteName", label: "Site name", type: "text" },
      { name: "shortName", label: "Short name", type: "text" },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "productionCredit", label: "Production credit line", type: "text" },
      { name: "availability", label: "Availability status", type: "select", options: AVAILABILITY },
      { name: "availabilityNote", label: "Availability note", type: "text", help: "Shown near collaboration CTAs. Never shows private calendar details." },
    ],
  },
  {
    key: "contact",
    label: "Contact & WhatsApp",
    fields: [
      { name: "whatsappNumber", label: "WhatsApp number", type: "tel", help: "Include country code, e.g. +91 98xxxxxxxx. WhatsApp buttons are hidden until this is set." },
      { name: "whatsappMessage", label: "Prefilled WhatsApp message", type: "textarea", rows: 7 },
      { name: "email", label: "Collaboration email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "officeName", label: "Office name", type: "text" },
      { name: "officeAddress", label: "Office address", type: "textarea", rows: 3 },
      { name: "officeHours", label: "Office hours", type: "text" },
    ],
  },
  {
    key: "social",
    label: "Social profiles",
    fields: [
      { name: "harjotInstagram", label: "Harjot — Instagram URL", type: "url" },
      { name: "harjotYoutube", label: "Harjot — YouTube URL", type: "url" },
      { name: "harjotX", label: "Harjot — X URL", type: "url" },
      { name: "property1313Instagram", label: "Property1313 — Instagram URL", type: "url" },
      { name: "property1313Youtube", label: "Property1313 — YouTube URL", type: "url" },
      { name: "pacewalkUrl", label: "PACEWALK website", type: "url" },
      { name: "pacewalkInstagram", label: "PACEWALK — Instagram URL", type: "url" },
      { name: "pacewalkLinkedin", label: "PACEWALK — LinkedIn URL", type: "url" },
    ],
  },
  {
    key: "legal",
    label: "Disclaimers",
    fields: [
      { name: "collaborationDisclaimer", label: "Collaboration disclaimer", type: "textarea", rows: 3 },
      { name: "travelDisclaimer", label: "Travel disclaimer", type: "textarea", rows: 3 },
      { name: "commercialDisclaimer", label: "Commercial disclaimer", type: "textarea", rows: 3 },
      { name: "endorsementNotice", label: "Endorsement / separation notice", type: "textarea", rows: 3 },
    ],
  },
  {
    key: "notifications",
    label: "Lead notifications",
    fields: [
      { name: "leadEmail", label: "Lead notification email(s)", type: "text", help: "Comma-separated. Receives every new lead." },
      { name: "autoReplyEnabled", label: "Send automatic acknowledgement to visitors", type: "boolean" },
      { name: "autoReplySubject", label: "Acknowledgement subject", type: "text" },
      { name: "autoReplyMessage", label: "Acknowledgement message", type: "textarea", rows: 4, help: "Do not promise bookings or send commercials here." },
    ],
  },
  {
    key: "analytics",
    label: "Analytics",
    fields: [
      { name: "ga4Id", label: "Google Analytics 4 measurement ID", type: "text", placeholder: "G-XXXXXXXXXX" },
      { name: "gtmId", label: "Google Tag Manager container ID", type: "text", placeholder: "GTM-XXXXXXX" },
      { name: "metaPixelId", label: "Meta Pixel ID", type: "text" },
    ],
  },
  {
    key: "seo",
    label: "Default SEO",
    fields: [
      { name: "defaultTitle", label: "Default title", type: "text" },
      { name: "titleTemplate", label: "Title template", type: "text", help: "%s is replaced with the page title." },
      { name: "defaultDescription", label: "Default description", type: "textarea", rows: 3 },
      { name: "ogImage", label: "Default social share image (1200×630)", type: "image" },
    ],
  },
  {
    key: "display",
    label: "Display",
    fields: [
      {
        name: "showPlaceholders",
        label: "Show sample (placeholder) projects and videos",
        type: "boolean",
        help: "Turn off before launch. Sample records are listed on the dashboard.",
      },
    ],
  },
];
