import type { FieldDef } from "./fields";

// Editable page copy. Defaults below are seeded into the database and can be
// edited under Admin → Content. Nothing here states facts about audiences,
// clients, results or prices — those live in admin-managed records.

const cta = (name: string, label: string): FieldDef => ({ name, label, type: "text" });
const heading = (): FieldDef[] => [
  { name: "label", label: "Section label", type: "text" },
  { name: "heading", label: "Heading", type: "textarea", rows: 2, help: "Use a line break for a two-line headline." },
];

export const CONTENT_DEFAULTS = {
  "home.hero": {
    eyebrow: "Property1313 × Harjot Singh Bains",
    headline: "Make your project\nworth watching.",
    supporting:
      "Premium brand collaborations, cinematic production and digital storytelling with Property1313 × Harjot Singh Bains.",
    secondary:
      "From creative strategy and scripting to professional production and publishing — PACEWALK manages the complete collaboration.",
    primaryCta: "View our work",
    secondaryCta: "Request collaboration",
    services: "Strategy • Script • Shoot • Production • Presentation • Publishing",
    credit: "Strategy & Production by PACEWALK",
    posterUrl: "",
    loopVideoUrl: "",
  },
  "home.intro": {
    label: "The collaboration",
    heading: "Not an influencer post.\nA produced campaign.",
    body: "Every collaboration is planned, scripted, filmed, finished and published as one campaign — pairing a recognisable on-camera presenter and a real-estate and lifestyle media platform with a production team accountable for every frame.",
    pillars: [
      { title: "Presentation", text: "Harjot Singh Bains on camera for selected, approved collaborations." },
      { title: "Platform", text: "Property1313 — stories about real estate, architecture, interiors and the way people live." },
      { title: "Production", text: "PACEWALK — strategy, script, crew, direction, post-production and publishing." },
    ],
  },
  "home.showreel": {
    label: "Showreel",
    heading: "Our work in motion",
    text: "A short compilation of presenter-led project films, walkthroughs and brand stories.",
  },
  "home.harjot": {
    label: "The presenter",
    heading: "Meet Harjot",
    cta: "View full profile",
  },
  "home.projects": {
    label: "Selected work",
    heading: "Featured projects",
    text: "Case studies that show the brief, the creative approach and what was produced.",
    cta: "Explore portfolio",
  },
  "home.reels": {
    label: "Reels",
    heading: "Watch our work",
    text: "Vertical, presenter-led stories made for the way audiences actually watch.",
  },
  "home.property1313": {
    label: "The platform",
    heading: "Property1313",
    text: "A real-estate and lifestyle content platform showcasing property, architecture, interiors and the projects shaping how people live.",
    cta: "About Property1313",
  },
  "home.industries": {
    label: "Who we collaborate with",
    heading: "For brands that shape\nhow people live.",
    text: "Developers, designers, material and product brands, hospitality and premium lifestyle businesses — and the agencies that represent them.",
  },
  "home.formats": {
    label: "Collaboration formats",
    heading: "Choose the story\nyou want to tell.",
    text: "Eight collaboration formats — or a custom campaign built around your objective.",
    cta: "See collaboration options",
  },
  "home.process": {
    label: "How it works",
    heading: "From idea to impact",
    steps: [
      { title: "Discovery", text: "We understand your business, project and goals." },
      { title: "Campaign concept", text: "PACEWALK develops the creative angle." },
      { title: "Script", text: "A professional content script, written for camera." },
      { title: "Pre-production", text: "Location, schedule, shot list and logistics." },
      { title: "Production", text: "Professional camera team with Harjot on set." },
      { title: "Post-production", text: "Editing, colour, graphics and sound." },
      { title: "Approval", text: "Review rounds where applicable." },
      { title: "Publishing", text: "Released on the agreed digital channels." },
      { title: "Amplification", text: "Optional paid promotion to extend reach." },
      { title: "Reporting", text: "Performance summary where included in the package." },
    ],
  },
  "home.capabilities": {
    label: "Production",
    heading: "Production capabilities",
    text: "A complete production team — so the presenter, the platform and the finished film arrive together.",
    items: [
      "Professional cinema cameras",
      "Cinematic filming",
      "Vertical reels",
      "Interviews",
      "Walkthroughs",
      "Founder stories",
      "Brand films",
      "Property films",
      "Architecture films",
      "Lifestyle content",
      "Photography",
      "Drone, where permitted",
      "Colour grading",
      "Professional editing",
      "Motion graphics",
      "Voiceovers, if needed",
      "Sound design",
      "Short-form content",
    ],
  },
  "home.commercialCta": {
    label: "Commercial kit",
    heading: "Ready to discuss\na campaign?",
    text: "Collaborations are scoped around deliverables, usage rights and schedule. Request commercials for your project, or download the media kit to share with your team.",
    primaryCta: "Request commercials",
    secondaryCta: "Download media kit",
  },
  "home.impact": {
    label: "Campaign impact",
    heading: "Verified results",
    note: "Figures are reported per campaign for the stated reporting period. Past results do not guarantee future performance.",
  },
  "home.brands": {
    label: "Selected collaborations",
    heading: "Brands & projects",
  },
  "home.testimonials": {
    label: "In their words",
    heading: "What partners say",
  },
  "home.pacewalk": {
    label: "Production partner",
    heading: "Strategy & production\nby PACEWALK",
    text: "PACEWALK manages the complete collaboration process — from strategy and scripting through production, post-production and publishing — so brands work with one accountable team.",
    cta: "About PACEWALK",
  },
  "home.locations": {
    label: "Shoot locations",
    heading: "Where we shoot",
    tricityTitle: "Chandigarh Tricity",
    tricityText: "Regular shoot operations, subject to project scope.",
    tricityCities: ["Chandigarh", "Mohali", "Panchkula", "Zirakpur"],
    outstationTitle: "Outstation",
    outstationText: "Shoots outside the regular operating region can be planned. The following may be charged separately:",
    outstationItems: ["Travel", "Accommodation", "Local transport", "Equipment logistics", "Crew expenses"],
  },
  "home.faq": {
    label: "FAQ",
    heading: "Questions brands ask",
  },
  "home.startCollab": {
    label: "Start here",
    heading: "Tell us about\nyour project.",
    text: "A short, three-step brief. Our collaboration team reviews every request for availability, suitability and commercials.",
    cta: "Start collaboration",
    commercialCta: "Just need commercials?",
  },
  "home.finalCta": {
    heading: "Let's create something\nworth watching.",
    text: "Share your project and we'll come back with a campaign approach, availability and commercials.",
    primaryCta: "Start collaboration",
    secondaryCta: "Discuss on WhatsApp",
  },

  formats: {
    items: [
      {
        key: "project_showcase",
        title: "Project Showcase",
        summary: "A presenter-led film that introduces your project with clarity and presence.",
        idealFor: ["Builders", "Developers", "Architects", "Interior designers"],
        deliverables: ["Concept", "Script", "Professional shoot", "Harjot presentation", "Property walkthrough", "Editing", "Reel", "Publishing"],
      },
      {
        key: "property_tour",
        title: "Property Walkthrough",
        summary: "A cinematic, guided walkthrough of a space worth seeing in detail.",
        idealFor: ["Residences", "Penthouses", "Villas", "Commercial property", "Sample flats", "Luxury property"],
        deliverables: ["Walkthrough script", "Cinematic shoot", "Presenter narration", "Vertical & landscape edits"],
      },
      {
        key: "brand_feature",
        title: "Brand Story",
        summary: "The founder and the thinking behind the brand, told as a story rather than an advert.",
        idealFor: ["Founders", "Material & product brands", "Studios"],
        deliverables: ["Story development", "Founder interview", "B-roll", "Brand film", "Cut-downs"],
      },
      {
        key: "product_integration",
        title: "Product Integration",
        summary: "Your product placed naturally inside content audiences choose to watch.",
        idealFor: ["Furniture", "Lighting", "Automation", "Kitchen & bath", "Surfaces & finishes"],
        deliverables: ["Integration concept", "Scripted placement", "Shoot", "Reel", "Collaboration post"],
      },
      {
        key: "interview",
        title: "Interview / Conversation",
        summary: "Harjot in conversation with a founder, architect, designer, developer or industry expert.",
        idealFor: ["Founders", "Architects", "Designers", "Developers", "Industry experts"],
        deliverables: ["Question framework", "Multi-camera shoot", "Long-form edit", "Short-form clips"],
      },
      {
        key: "event",
        title: "Event Coverage",
        summary: "Launches and openings captured as stories, not just footage.",
        idealFor: ["Property launches", "Store openings", "Expos & exhibitions", "Brand events"],
        deliverables: ["Coverage plan", "Event crew", "Presenter segments", "Same-week reels"],
      },
      {
        key: "experience",
        title: "Experience Video",
        summary: "An immersive, first-person experience of a place people want to visit.",
        idealFor: ["Hotels", "Resorts", "Restaurants", "Luxury experiences"],
        deliverables: ["Experience script", "Lifestyle shoot", "Presenter narrative", "Reels & stories"],
      },
      {
        key: "custom",
        title: "Custom Campaign",
        summary: "A multi-video or long-term campaign designed around a specific business objective.",
        idealFor: ["Multi-project developers", "National brands", "Agencies"],
        deliverables: ["Campaign strategy", "Content calendar", "Series production", "Amplification", "Reporting"],
      },
    ],
  },

  "page.portfolio": {
    label: "Portfolio",
    heading: "Selected work",
    intro: "Presenter-led project films, walkthroughs, brand stories and reels — each produced end-to-end by PACEWALK.",
    ctaHeading: "Create your collaboration",
    ctaText: "Tell us about your project and we'll come back with a campaign approach, availability and commercials.",
  },
  "page.collaborations": {
    label: "Collaborations",
    heading: "Premium brand\ncollaborations",
    intro: "Presenter-led content, produced end-to-end by PACEWALK and published with Property1313. Choose a format, or let us build a campaign around your objective.",
    scopesHeading: "Campaign scope",
    scopesText: "From a single reel to a long-term brand partnership.",
  },
  "page.commercialKit": {
    label: "Commercial kit",
    heading: "Commercial kit",
    intro: "Every collaboration is scoped individually around deliverables, usage rights and schedule. Explore the packages below and request commercials for your project.",
    usageHeading: "Usage rights",
    usageText: "Usage is agreed commercially for every campaign. Publishing on the agreed collaboration channels is included; brand reposting, website use and paid-advertising use are licensed for a defined period. Perpetual paid-advertising rights are never assumed.",
    mediaKitHeading: "Media kit",
    mediaKitText: "A shareable PDF covering Harjot's profile, Property1313, collaboration formats, production capabilities and how to engage.",
    requestHeading: "Request commercials",
    requestText: "Share a few details and our team will send commercials suited to your project.",
    subheading: "built around your brief.",
    stepsHeading: "How commercials work",
    steps: [
      { title: "Share the brief", text: "Tell us about the project, audience and timing." },
      { title: "Scope & rights", text: "We shape deliverables and usage rights around your plan." },
      { title: "Commercials", text: "You receive a clear proposal — no hidden extras." },
      { title: "Confirm & schedule", text: "Once agreed in writing, the shoot is locked in." },
    ],
  },
  "page.harjot": {
    label: "The presenter",
    heading: "Harjot Singh Bains",
    styleHeading: "Presentation style",
    styleText: "Warm, articulate and considered — presenting spaces, ideas and the people behind them with credibility rather than hype.",
    categoriesHeading: "Content categories",
    workHeading: "Featured work",
    ctaHeading: "Feature your project with Harjot",
    ctaText: "Every collaboration is subject to availability, suitability and approval.",
    presentsHeading: "What Harjot presents",
    approachHeading: "How an appearance works",
    approach: [
      { title: "Brief & approval", text: "Every collaboration is reviewed for suitability before Harjot is confirmed." },
      { title: "On set", text: "Harjot presents on camera alongside the PACEWALK crew, working from a scripted brief." },
      { title: "Published", text: "The finished film goes live on the agreed channels with Property1313." },
    ],
  },
  "page.property1313": {
    label: "The platform",
    heading: "Property1313",
    intro: "Property1313 is a content platform for real estate, property, architecture, interiors, lifestyle and project showcases.",
    categoriesHeading: "What Property1313 covers",
    workHeading: "Top content",
    ctaHeading: "Showcase your project on Property1313",
  },
  "page.pacewalk": {
    label: "Production partner",
    heading: "Strategy & production\nby PACEWALK",
    intro: "PACEWALK manages the complete collaboration process from strategy through production and publishing.",
    body: "Brands work with one accountable team. PACEWALK understands the business objective, develops the creative concept, writes the script, plans and runs the shoot, finishes the film and publishes it on the agreed channels — coordinating the presenter, crew, approvals and schedule throughout.",
    capabilitiesHeading: "Capabilities",
    ctaText: "Visit pacewalk.com",
  },
  "page.agency": {
    label: "Agency partners",
    heading: "Bring us in for\nyour client's campaign.",
    intro: "Digital, PR and advertising agencies can collaborate with Property1313 × Harjot Singh Bains on behalf of their clients, with PACEWALK handling production and coordination.",
    offerings: [
      "Partner and white-label production enquiries, where commercially agreed",
      "Campaign coordination with your team",
      "Production support for your client's brief",
      "Presenter-led influencer collaborations",
      "Real-estate campaigns",
      "Brand campaigns",
    ],
    steps: [
      { title: "Share the brief", text: "Tell us about the client, objective and timeline." },
      { title: "Suitability check", text: "We confirm fit, availability and approvals." },
      { title: "Proposal", text: "Creative approach, deliverables, usage rights and commercials." },
      { title: "Production", text: "PACEWALK produces; your team stays in the loop at every approval." },
    ],
    cta: "Discuss a client campaign",
  },
  "page.contact": {
    heading: "Let's create something\nworth watching.",
    intro: "Choose the fastest way to reach the collaboration team.",
    managedBy: "Collaborations are managed by PACEWALK.",
  },
  "page.thankYou": {
    heading: "Thank you.",
    text: "Our collaboration team will review your project and contact you regarding availability, suitability and commercials.",
  },

  "legal.privacy": {
    title: "Privacy Policy",
    updated: "Draft — requires legal review before launch",
    body: `This policy explains how PACEWALK ("we", "us") collects and uses personal information submitted through this website on behalf of the Property1313 × Harjot Singh Bains collaboration programme.

## Information we collect
Details you submit through our forms: name, company, designation, phone and WhatsApp numbers, email, brand, website, social profiles, project information, budget range, messages and any files you upload. We also record the page you arrived on, the referring website and campaign (UTM) parameters so we understand which outreach reached you.

## How we use it
To review and respond to your collaboration enquiry, share commercials and the media kit you requested, plan approved collaborations, and improve our outreach. We do not sell your personal information.

## Legal basis and consent
We process enquiry data with your consent, given when you submit a form, in line with India's Digital Personal Data Protection Act, 2023. You may withdraw consent at any time.

## Cookies and analytics
We use a first-party cookie to remember campaign attribution, and may use Google Analytics, Google Tag Manager and Meta Pixel to measure website performance.

## Retention
Enquiry data is retained for as long as needed to manage the enquiry and any resulting collaboration, then deleted or anonymised.

## Your rights
You can ask us to access, correct or erase your personal data by contacting the collaboration team.

## Contact
Questions about this policy can be sent to the email address on our Contact page.`,
  },
  "legal.terms": {
    title: "Terms & Conditions",
    updated: "Draft — requires legal review before launch",
    body: `By using this website you agree to these terms.

## Nature of this website
This website presents collaboration opportunities with Property1313 and Harjot Singh Bains, managed by PACEWALK. Nothing on this website is an offer capable of acceptance. Every collaboration requires a separate written commercial agreement.

## Availability and approval
Submitting an enquiry does not reserve a date or guarantee a collaboration. Collaborations are subject to availability, suitability, commercial terms and final approval.

## No guaranteed outcomes
Views, reach, engagement, leads and sales depend on many factors outside our control and are never guaranteed.

## Usage rights
Content usage — including brand reposting, website use and paid advertising — is licensed only as agreed in writing for each campaign, for a defined period.

## Intellectual property
Videos, images, text and branding on this website may not be reproduced without permission.

## Separation from official duties
Commercial collaboration content is separate from any government communication, official duty or political activity, and does not use government or political-party branding.

## Governing law
These terms are governed by the laws of India.`,
  },
  "legal.disclaimer": {
    title: "Collaboration Disclaimer",
    updated: "Draft — requires legal review before launch",
    body: `Collaborations are subject to availability, suitability, commercial terms and final approval.

## No implied endorsement
Harjot Singh Bains appears only in collaborations that have been specifically approved and commercially agreed. The appearance of a brand, project or business on this website does not imply endorsement unless a collaboration has been confirmed.

## No official or political endorsement
Collaboration content is not government communication and does not carry government logos, insignia, office branding or political-party branding. It does not imply any official, governmental or political endorsement.

## Results
Where results are shown, they are reported for a specific campaign and period. They do not guarantee future performance.

## Travel
For shoots outside Chandigarh Tricity, travel, accommodation, transport, equipment logistics and crew expenses may be charged separately.`,
  },
};

export type ContentDefaults = typeof CONTENT_DEFAULTS;
export type ContentKey = keyof ContentDefaults;
export type ContentOf<K extends ContentKey> = ContentDefaults[K];

const legal: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "updated", label: "Last updated line", type: "text" },
  { name: "body", label: "Body", type: "textarea", rows: 24, help: "Blank line = new paragraph. Start a line with ## for a subheading." },
];

export const CONTENT_SCHEMA: { key: ContentKey; label: string; page: string; fields: FieldDef[] }[] = [
  {
    key: "home.hero",
    page: "Home",
    label: "01 Hero",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "headline", label: "Headline", type: "textarea", rows: 2 },
      { name: "supporting", label: "Supporting text", type: "textarea", rows: 3 },
      { name: "secondary", label: "Secondary text", type: "textarea", rows: 3 },
      cta("primaryCta", "Primary CTA"),
      cta("secondaryCta", "Secondary CTA"),
      { name: "services", label: "Services line", type: "text" },
      { name: "credit", label: "Production credit", type: "text" },
      { name: "posterUrl", label: "Hero poster image", type: "image", help: "Landscape, at least 2000px wide. Loads first on every device." },
      { name: "loopVideoUrl", label: "Muted background loop (MP4)", type: "video", help: "Optional. Plays muted on larger screens only, after the poster. Keep under 6 MB." },
    ],
  },
  {
    key: "home.intro",
    page: "Home",
    label: "02 Collaboration introduction",
    fields: [
      ...heading(),
      { name: "body", label: "Body", type: "textarea", rows: 4 },
      { name: "pillars", label: "Pillars", type: "items", itemLabel: "Pillar", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] },
    ],
  },
  { key: "home.showreel", page: "Home", label: "03 Showreel", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }] },
  { key: "home.harjot", page: "Home", label: "04 About Harjot", fields: [...heading(), cta("cta", "CTA")] },
  { key: "home.projects", page: "Home", label: "05 Featured projects", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }, cta("cta", "CTA")] },
  { key: "home.reels", page: "Home", label: "06 Latest reels", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }] },
  { key: "home.property1313", page: "Home", label: "07 Property1313", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 3 }, cta("cta", "CTA")] },
  { key: "home.industries", page: "Home", label: "08 Who we collaborate with", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }] },
  { key: "home.formats", page: "Home", label: "09 Collaboration formats", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }, cta("cta", "CTA")] },
  {
    key: "home.process",
    page: "Home",
    label: "10 How it works",
    fields: [...heading(), { name: "steps", label: "Steps", type: "items", itemLabel: "Step", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] }],
  },
  { key: "home.capabilities", page: "Home", label: "11 Production capabilities", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 2 }, { name: "items", label: "Capabilities (one per line)", type: "list", rows: 12 }] },
  { key: "home.commercialCta", page: "Home", label: "12 Commercial kit CTA", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 3 }, cta("primaryCta", "Primary CTA"), cta("secondaryCta", "Secondary CTA")] },
  { key: "home.impact", page: "Home", label: "13 Campaign impact", fields: [...heading(), { name: "note", label: "Footnote", type: "textarea", rows: 2 }] },
  { key: "home.brands", page: "Home", label: "14 Brand logos", fields: heading() },
  { key: "home.testimonials", page: "Home", label: "15 Testimonials", fields: heading() },
  { key: "home.pacewalk", page: "Home", label: "16 PACEWALK", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 3 }, cta("cta", "CTA")] },
  {
    key: "home.locations",
    page: "Home",
    label: "17 Shoot locations",
    fields: [
      ...heading(),
      { name: "tricityTitle", label: "Tricity title", type: "text" },
      { name: "tricityText", label: "Tricity text", type: "textarea", rows: 2 },
      { name: "tricityCities", label: "Tricity cities (one per line)", type: "list" },
      { name: "outstationTitle", label: "Outstation title", type: "text" },
      { name: "outstationText", label: "Outstation text", type: "textarea", rows: 2 },
      { name: "outstationItems", label: "Separately charged items (one per line)", type: "list" },
    ],
  },
  { key: "home.faq", page: "Home", label: "18 FAQ", fields: heading() },
  { key: "home.startCollab", page: "Home", label: "19 Collaboration form intro", fields: [...heading(), { name: "text", label: "Text", type: "textarea", rows: 3 }, cta("cta", "CTA"), cta("commercialCta", "Commercials link")] },
  { key: "home.finalCta", page: "Home", label: "20 Final CTA", fields: [{ name: "heading", label: "Heading", type: "textarea", rows: 2 }, { name: "text", label: "Text", type: "textarea", rows: 2 }, cta("primaryCta", "Primary CTA"), cta("secondaryCta", "Secondary CTA")] },
  {
    key: "formats",
    page: "Collaborations",
    label: "Collaboration formats",
    fields: [
      {
        name: "items",
        label: "Formats",
        type: "items",
        itemLabel: "Format",
        fields: [
          { name: "key", label: "Key (matches form option)", type: "text" },
          { name: "title", label: "Title", type: "text" },
          { name: "summary", label: "Summary", type: "textarea", rows: 2 },
          { name: "idealFor", label: "Perfect for (one per line)", type: "list" },
          { name: "deliverables", label: "Possible deliverables (one per line)", type: "list" },
        ],
      },
    ],
  },
  {
    key: "page.portfolio",
    page: "Portfolio",
    label: "Portfolio & project pages",
    fields: [...heading(), { name: "intro", label: "Intro", type: "textarea", rows: 3 }, { name: "ctaHeading", label: "Project page CTA heading", type: "text" }, { name: "ctaText", label: "Project page CTA text", type: "textarea", rows: 2 }],
  },
  { key: "page.collaborations", page: "Collaborations", label: "Page intro", fields: [...heading(), { name: "intro", label: "Intro", type: "textarea", rows: 3 }, { name: "scopesHeading", label: "Scopes heading", type: "text" }, { name: "scopesText", label: "Scopes text", type: "text" }] },
  {
    key: "page.commercialKit",
    page: "Commercial kit",
    label: "Page copy",
    fields: [
      ...heading(),
      { name: "intro", label: "Intro", type: "textarea", rows: 3 },
      { name: "usageHeading", label: "Usage rights heading", type: "text" },
      { name: "usageText", label: "Usage rights text", type: "textarea", rows: 4 },
      { name: "mediaKitHeading", label: "Media kit heading", type: "text" },
      { name: "mediaKitText", label: "Media kit text", type: "textarea", rows: 3 },
      { name: "requestHeading", label: "Request heading", type: "text" },
      { name: "requestText", label: "Request text", type: "textarea", rows: 2 },
      { name: "subheading", label: "Hero italic line", type: "text" },
      { name: "stepsHeading", label: "Steps heading", type: "text" },
      { name: "steps", label: "How commercials work", type: "items", itemLabel: "Step", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] },
    ],
  },
  {
    key: "page.harjot",
    page: "Harjot",
    label: "Page copy",
    fields: [
      ...heading(),
      { name: "styleHeading", label: "Presentation style heading", type: "text" },
      { name: "styleText", label: "Presentation style", type: "textarea", rows: 3 },
      { name: "categoriesHeading", label: "Categories heading", type: "text" },
      { name: "workHeading", label: "Work heading", type: "text" },
      { name: "ctaHeading", label: "CTA heading", type: "text" },
      { name: "ctaText", label: "CTA text", type: "textarea", rows: 2 },
      { name: "presentsHeading", label: "Formats heading", type: "text" },
      { name: "approachHeading", label: "Approach heading", type: "text" },
      { name: "approach", label: "How an appearance works", type: "items", itemLabel: "Step", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] },
    ],
  },
  {
    key: "page.property1313",
    page: "Property1313",
    label: "Page copy",
    fields: [...heading(), { name: "intro", label: "Intro", type: "textarea", rows: 3 }, { name: "categoriesHeading", label: "Categories heading", type: "text" }, { name: "workHeading", label: "Work heading", type: "text" }, { name: "ctaHeading", label: "CTA heading", type: "text" }],
  },
  {
    key: "page.pacewalk",
    page: "PACEWALK",
    label: "Page copy",
    fields: [...heading(), { name: "intro", label: "Intro", type: "textarea", rows: 2 }, { name: "body", label: "Body", type: "textarea", rows: 5 }, { name: "capabilitiesHeading", label: "Capabilities heading", type: "text" }, cta("ctaText", "Website link text")],
  },
  {
    key: "page.agency",
    page: "Agency partners",
    label: "Page copy",
    fields: [
      ...heading(),
      { name: "intro", label: "Intro", type: "textarea", rows: 3 },
      { name: "offerings", label: "What we offer (one per line)", type: "list", rows: 6 },
      { name: "steps", label: "How it works", type: "items", itemLabel: "Step", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] },
      cta("cta", "CTA"),
    ],
  },
  { key: "page.contact", page: "Contact", label: "Page copy", fields: [{ name: "heading", label: "Heading", type: "textarea", rows: 2 }, { name: "intro", label: "Intro", type: "textarea", rows: 2 }, { name: "managedBy", label: "Managed-by line", type: "text" }] },
  { key: "page.thankYou", page: "Contact", label: "Thank-you page", fields: [{ name: "heading", label: "Heading", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 3 }] },
  { key: "legal.privacy", page: "Legal", label: "Privacy Policy", fields: legal },
  { key: "legal.terms", page: "Legal", label: "Terms & Conditions", fields: legal },
  { key: "legal.disclaimer", page: "Legal", label: "Collaboration Disclaimer", fields: legal },
];
