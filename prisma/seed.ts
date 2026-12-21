// Seeds defaults without overwriting anything an admin has already edited.
// Run: npm run db:seed
//
// NOTHING here invents client names, brands, statistics, testimonials, results
// or prices. Sample projects/videos are flagged isPlaceholder = true.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CONTENT_DEFAULTS } from "../src/lib/content-schema";
import { SETTINGS_DEFAULTS } from "../src/lib/settings-schema";

const db = new PrismaClient();

async function main() {
  // ── Admin ────────────────────────────────────────────────
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@pacewalk.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 12) throw new Error("Set SEED_ADMIN_PASSWORD (12+ characters) in .env");
  const existingAdmin = await db.user.findUnique({ where: { email } });
  if (!existingAdmin) {
    await db.user.create({
      data: {
        email,
        name: process.env.SEED_ADMIN_NAME || "PACEWALK Admin",
        role: "SUPER_ADMIN",
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
    console.log(`✓ Super admin created: ${email}`);
  }

  // ── Settings & content (create-only) ─────────────────────
  for (const [key, value] of Object.entries(SETTINGS_DEFAULTS)) {
    await db.setting.upsert({ where: { key }, create: { key, value }, update: {} });
  }
  for (const [key, data] of Object.entries(CONTENT_DEFAULTS)) {
    await db.contentBlock.upsert({ where: { key }, create: { key, data }, update: {} });
  }
  console.log("✓ Settings and content blocks");

  // ── Profiles ─────────────────────────────────────────────
  const profiles = [
    {
      key: "harjot",
      name: "Harjot Singh Bains",
      title: "On-camera presenter · Selected collaborations",
      tagline: "Presenter-led stories about spaces, ideas and the people behind them.",
      shortIntro:
        "Harjot Singh Bains appears on camera as presenter for selected, approved Property1313 collaborations — introducing projects, spaces and the people who create them.",
      bio: "Harjot Singh Bains presents selected Property1313 collaborations on camera, introducing projects, spaces and brands with a considered, credible voice.\n\nReplace this sample text with Harjot's approved professional biography in Admin → Profiles before launch.",
      categories: ["Project showcases", "Property walkthroughs", "Brand stories", "Conversations", "Lifestyle"],
      interests: ["Architecture", "Design", "Real estate", "Hospitality"],
    },
    {
      key: "property1313",
      name: "Property1313",
      title: "Real estate & lifestyle content platform",
      tagline: "Stories about property, architecture, interiors and the way people live.",
      shortIntro:
        "Property1313 is a content platform for real estate, property, architecture, interiors, lifestyle and project showcases.",
      bio: "Property1313 showcases residential and commercial projects, architecture, interiors and lifestyle through presenter-led video.\n\nReplace this sample text with the approved Property1313 description in Admin → Profiles before launch.",
      categories: ["Real Estate", "Property", "Architecture", "Interiors", "Lifestyle", "Project Showcases"],
    },
    {
      key: "pacewalk",
      name: "PACEWALK",
      title: "Strategy, production & digital marketing",
      tagline: "From idea to camera to audience.",
      shortIntro: "PACEWALK manages the complete collaboration process from strategy through production and publishing.",
      websiteUrl: "https://pacewalk.com",
      capabilities: [
        "Creative Strategy",
        "Campaign Planning",
        "Concept Development",
        "Scriptwriting",
        "Production",
        "Direction",
        "Photography",
        "Videography",
        "Editing",
        "Motion Graphics",
        "Social Media",
        "Influencer Coordination",
        "Advertising",
        "Analytics",
        "Campaign Management",
      ],
    },
  ];
  for (const p of profiles) {
    await db.profile.upsert({ where: { key: p.key }, create: { ...p, isPlaceholder: true }, update: {} });
  }
  console.log("✓ Profiles (marked placeholder until approved copy is added)");

  // ── Categories ───────────────────────────────────────────
  const categories = [
    "Real Estate",
    "Interiors",
    "Architecture",
    "Developers",
    "Luxury Homes",
    "Hospitality",
    "Home Décor",
    "Lifestyle",
    "Brands",
    "Events",
    "Commercial Projects",
  ];
  const categorySlug = (name: string) =>
    name.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const [i, name] of categories.entries()) {
    const slug = categorySlug(name);
    await db.category.upsert({ where: { slug }, create: { name, slug, sortOrder: i }, update: {} });
  }
  console.log("✓ Portfolio categories");

  // ── Industries ("Who we collaborate with") ───────────────
  const industries: [string, string][] = [
    ["Real Estate Developers", "developers"],
    ["Builders", "real-estate"],
    ["Architects", "architecture"],
    ["Interior Designers", "interiors"],
    ["Luxury Homes", "luxury-homes"],
    ["Furniture", "home-decor"],
    ["Lighting", "home-decor"],
    ["Home Automation", "brands"],
    ["Kitchen", "interiors"],
    ["Bath", "interiors"],
    ["Tiles", "brands"],
    ["Flooring", "brands"],
    ["Paints", "brands"],
    ["Hospitality", "hospitality"],
    ["Lifestyle", "lifestyle"],
    ["Automobile", "brands"],
    ["Agencies", "commercial-projects"],
    ["Premium Brands", "brands"],
  ];
  for (const [i, [name, filter]] of industries.entries()) {
    const slug = categorySlug(name);
    await db.industry.upsert({ where: { slug }, create: { name, slug, portfolioCategorySlug: filter, sortOrder: i }, update: {} });
  }
  console.log("✓ Industries");

  // ── Commercial packages (no prices — show_price off) ─────
  const packages = [
    {
      slug: "starter-collaboration",
      title: "Starter Collaboration",
      tagline: "A single, professionally produced presenter-led reel.",
      idealFor: "Brands testing presenter-led content for the first time",
      deliverables: ["Creative concept", "Script", "Half-day shoot", "One vertical reel", "Collaboration post"],
      videos: "—",
      reels: "1",
      harjotAppearance: "On-camera presentation",
      editing: "Edit, colour and sound",
      posting: "Agreed collaboration channels",
      collaborationPost: "Included",
      turnaround: "Confirmed at booking",
      travel: "Tricity included; outstation charged separately",
    },
    {
      slug: "project-showcase",
      title: "Project Showcase",
      tagline: "A cinematic project film with presenter walkthrough.",
      idealFor: "Builders, developers, architects and interior designers",
      deliverables: ["Concept & script", "Professional shoot", "Harjot presentation", "Property walkthrough", "Landscape film", "Vertical reel", "Publishing"],
      videos: "1",
      reels: "1",
      harjotAppearance: "Presenter walkthrough",
      crew: "Director, camera team",
      editing: "Edit, colour, graphics and sound",
      posting: "Agreed collaboration channels",
      collaborationPost: "Included",
      turnaround: "Confirmed at booking",
      travel: "Tricity included; outstation charged separately",
      isHighlighted: true,
    },
    {
      slug: "premium-collaboration",
      title: "Premium Collaboration",
      tagline: "A hero film with a set of reels and stories.",
      idealFor: "Premium launches and flagship projects",
      deliverables: ["Campaign concept", "Script", "Full-day shoot", "Hero film", "Multiple reels", "Stories", "Photography", "Publishing"],
      harjotAppearance: "Presenter-led hero film and reels",
      crew: "Director, camera team, drone where permitted",
      editing: "Edit, colour, motion graphics, sound design",
      posting: "Agreed collaboration channels",
      collaborationPost: "Included",
      turnaround: "Confirmed at booking",
      travel: "Tricity included; outstation charged separately",
    },
    {
      slug: "full-campaign",
      title: "Full Campaign",
      tagline: "A multi-video campaign with amplification and reporting.",
      idealFor: "Multi-project developers, national brands and agencies",
      deliverables: ["Campaign strategy", "Content calendar", "Series production", "Reels & stories", "Optional paid amplification", "Performance reporting"],
      harjotAppearance: "Across the campaign, as agreed",
      crew: "Full production team",
      editing: "Series post-production",
      posting: "Agreed collaboration channels",
      paidAdRights: "Available by agreement",
      turnaround: "Scheduled per campaign calendar",
      travel: "Quoted per campaign",
    },
    {
      slug: "custom-collaboration",
      title: "Custom Collaboration",
      tagline: "Built around your brief, timeline and usage needs.",
      idealFor: "Anything that doesn't fit a standard format",
      deliverables: ["Scoped to your brief"],
      turnaround: "Scoped to your brief",
      travel: "Quoted per brief",
    },
  ];
  for (const [i, p] of packages.entries()) {
    await db.commercialPackage.upsert({
      where: { slug: p.slug },
      create: {
        ...p,
        sortOrder: i,
        showPrice: false,
        ctaLabel: "Request commercials",
        usageRights: [
          { scope: "organic", duration: "custom", note: "Publishing on agreed collaboration channels" },
          { scope: "brand_social", duration: "custom", note: "Licensed by agreement" },
          { scope: "paid_ads", duration: "custom", note: "Licensed separately for a defined period" },
        ],
        addOns: ["Additional reels", "Photography", "Drone (where permitted)", "Paid-ad cut-downs", "Extended usage rights"],
      },
      update: {},
    });
  }
  console.log("✓ Commercial packages (prices hidden)");

  // ── FAQs ─────────────────────────────────────────────────
  if ((await db.faq.count()) === 0) {
    const faqs: [string, string, string][] = [
      ["How do paid collaborations work?", "You share your project and objective. PACEWALK reviews suitability and availability, proposes a creative approach with deliverables and commercials, and — once agreed in writing — manages scripting, production, post-production and publishing.", "general"],
      ["What kinds of brands can collaborate?", "Real-estate developers, builders, architects, interior designers, home and lifestyle product brands, hospitality businesses, premium retail and automobile brands, and agencies representing them. Every collaboration is assessed for suitability.", "general"],
      ["Is Harjot available for every campaign?", "No. Collaborations are subject to availability, suitability, commercial terms and final approval. We confirm availability for your dates before any commitment.", "general"],
      ["Who handles production?", "PACEWALK manages the full production: strategy, script, crew, direction, filming, editing, colour, graphics, sound and publishing.", "production"],
      ["Who writes the scripts?", "PACEWALK writes the script based on your brief. Where applicable, you review it before the shoot.", "production"],
      ["Can we shoot outside the Tricity?", "Yes. Regular shoot operations are in Chandigarh, Mohali, Panchkula and Zirakpur, subject to scope. Outstation shoots can be planned.", "production"],
      ["Who pays travel costs?", "For shoots outside the regular operating region, travel, accommodation, transport, equipment logistics and crew expenses may be charged separately. These are confirmed in your commercials.", "commercial"],
      ["Can agencies contact you for their clients?", "Yes. Agencies can enquire on behalf of clients — see the Agency Partners page or choose ‘Agency’ in the collaboration form.", "general"],
      ["Can brands use the videos on their own pages?", "Brand reposting and website usage are licensed as agreed in your commercials, for a defined period.", "rights"],
      ["Can the videos be used for Meta or Google ads?", "Paid-advertising usage is available by separate agreement for a defined period. It is never assumed or perpetual.", "rights"],
      ["What are content usage rights?", "Usage rights define where and for how long content can be used — organic, brand social, website and paid advertising — typically for 30 days, 90 days, 6 months, 12 months or a custom term.", "rights"],
      ["How long does production take?", "Timelines depend on format, locations and approvals. We confirm the schedule and turnaround in your proposal.", "production"],
      ["How can we get commercial rates?", "Use ‘Request Commercials’ on the Commercial Kit page, or submit the collaboration form. Commercials depend on deliverables, usage rights and schedule.", "commercial"],
      ["Can we request multiple videos?", "Yes. Multi-video and series campaigns can be scoped together, including reels, stories and long-form edits.", "commercial"],
      ["Can we book a long-term campaign?", "Yes. Monthly campaigns and long-term brand partnerships can be discussed, subject to availability and approval.", "commercial"],
    ];
    await db.faq.createMany({ data: faqs.map(([question, answer, group], i) => ({ question, answer, group, sortOrder: i })) });
    console.log("✓ FAQs");
  }

  // ── Outreach landing pages ───────────────────────────────
  const landing = [
    ["interior-designers", "Interior Designers", "Let your interiors be seen the way they were designed.", ["interiors", "luxury-homes", "home-decor"]],
    ["architects", "Architects", "Architecture, presented with the clarity it deserves.", ["architecture", "luxury-homes"]],
    ["builders", "Builders", "Turn your project into a film buyers want to watch.", ["real-estate", "developers"]],
    ["real-estate-developers", "Real Estate Developers", "Launch-ready project films, presented on camera.", ["developers", "real-estate", "commercial-projects"]],
    ["luxury-brands", "Luxury Brands", "Premium products, placed inside premium stories.", ["brands", "lifestyle", "hospitality"]],
    ["agencies", "Agencies", "A presenter, a platform and a production team for your client's campaign.", ["brands", "commercial-projects"]],
  ] as const;
  for (const [slug, audience, headline, cats] of landing) {
    await db.landingPage.upsert({
      where: { slug },
      create: {
        slug,
        audience,
        headline,
        intro: `Presenter-led content for ${audience.toLowerCase()} — strategy, script, shoot, production and publishing managed end-to-end by PACEWALK.`,
        benefits: [
          "A recognisable on-camera presenter for approved collaborations",
          "Professional crew, direction and post-production",
          "Published with Property1313",
          "Usage rights agreed around your marketing plan",
        ],
        categorySlugs: [...cats],
        ctaLabel: "Start collaboration",
        isPublished: true,
      },
      update: {},
    });
  }
  console.log("✓ Outreach landing pages");

  // ── Sample portfolio (placeholders) ──────────────────────
  if ((await db.project.count()) === 0) {
    const cat = async (slug: string) => ({ id: (await db.category.findUniqueOrThrow({ where: { slug } })).id });
    const samples = [
      { slug: "sample-luxury-residence-showcase", title: "Sample — Luxury Residence Showcase", cats: ["luxury-homes", "real-estate"], year: 2026 },
      { slug: "sample-architect-studio-conversation", title: "Sample — Architect Studio Conversation", cats: ["architecture"], year: 2026 },
      { slug: "sample-interior-walkthrough", title: "Sample — Interior Design Walkthrough", cats: ["interiors", "home-decor"], year: 2026 },
      { slug: "sample-hospitality-experience", title: "Sample — Hospitality Experience Film", cats: ["hospitality", "lifestyle"], year: 2025 },
    ];
    for (const [i, s] of samples.entries()) {
      await db.project.create({
        data: {
          slug: s.slug,
          title: s.title,
          clientName: "Sample client",
          location: "Chandigarh Tricity",
          year: s.year,
          isPlaceholder: true,
          isPublished: true,
          isFeatured: i < 3,
          sortOrder: i,
          publishedAt: new Date(),
          approvalStatus: "draft",
          adminNotes: "Sample project created during development. Replace with a real, client-approved case study or delete.",
          excerpt: "Sample case study. Replace with a real project, approved by the client, before launch.",
          overview: "This is a sample case study that demonstrates the layout. Replace every field with real project information approved by the client.",
          objective: "Describe the campaign objective agreed with the client.",
          creativeApproach: "Describe the creative angle, script approach and visual treatment.",
          harjotRole: "Describe Harjot's on-camera role in this approved collaboration.",
          productionNotes: "Describe what PACEWALK produced: crew, shoot days, post-production and publishing.",
          deliverables: ["Presenter-led film", "Vertical reel", "Collaboration post"],
          categories: { connect: await Promise.all(s.cats.map(cat)) },
        },
      });
    }
    console.log("✓ Sample projects (placeholder)");
  }

  if ((await db.video.count()) === 0) {
    await db.video.create({
      data: {
        title: "Showreel — sample",
        description: "Replace with the 30–60 second compilation reel.",
        orientation: "landscape",
        sourceType: "upload",
        isShowreel: true,
        isPublished: true,
        isPlaceholder: true,
      },
    });
    const reels = [
      ["Sample reel — Residence walkthrough", "luxury-homes"],
      ["Sample reel — Architect conversation", "architecture"],
      ["Sample reel — Interior reveal", "interiors"],
      ["Sample reel — Project launch", "developers"],
      ["Sample reel — Product integration", "brands"],
      ["Sample reel — Hospitality experience", "hospitality"],
    ];
    for (const [i, [title, slug]] of reels.entries()) {
      const category = await db.category.findUnique({ where: { slug } });
      await db.video.create({
        data: {
          title,
          brand: "Sample brand",
          location: "Chandigarh Tricity",
          description: "Replace with a real reel: thumbnail, Instagram URL or uploaded MP4.",
          orientation: "vertical",
          sourceType: "instagram",
          isFeatured: true,
          isPublished: true,
          isPlaceholder: true,
          sortOrder: i,
          categoryId: category?.id,
        },
      });
    }
    console.log("✓ Sample videos (placeholder)");
  }

  console.log("\nSeed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
