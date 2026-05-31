// ============================================================================
// Database Seed Script
// ============================================================================
// Seeds the database with initial data: admin user, categories, brands,
// affiliate sources, and sample products.
// ============================================================================

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcryptjs from "bcryptjs";
import "dotenv/config";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...\n");

  // ---- 1. Admin User ----
  const hashedPassword = await bcryptjs.hash("admin123456", 12);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@affiliatepro.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@affiliatepro.com",
      hashedPassword,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });
  console.log("✅ Admin user created:", adminUser.email);

  // ---- 2. Categories ----
  const categories = [
    { name: "Electronics", slug: "electronics", icon: "Laptop", description: "Discover the latest electronics, gadgets, smartphones, laptops and more at the best prices across India." },
    { name: "Fashion", slug: "fashion", icon: "Shirt", description: "Shop trending fashion for men, women and kids. Compare prices from top brands on Myntra, Ajio and more." },
    { name: "Home & Kitchen", slug: "home-kitchen", icon: "Home", description: "Find the best deals on home appliances, kitchen essentials, furniture and decor." },
    { name: "Sports & Fitness", slug: "sports-fitness", icon: "Dumbbell", description: "Get the best prices on sports equipment, fitness gear, gym accessories and outdoor products." },
    { name: "Books", slug: "books", icon: "BookOpen", description: "Compare prices on books, eBooks, and audiobooks across Amazon, Flipkart and other platforms." },
    { name: "Beauty & Health", slug: "beauty-health", icon: "Heart", description: "Discover skincare, haircare, makeup and health products from top brands at the best prices." },
    { name: "Toys & Games", slug: "toys-games", icon: "Gamepad2", description: "Find the best deals on toys, board games, video games and entertainment products." },
    { name: "Automotive", slug: "automotive", icon: "Car", description: "Shop for car accessories, bike parts, and automotive essentials at the best prices." },
  ];

  const subCategories: Record<string, { name: string; slug: string; description: string }[]> = {
    electronics: [
      { name: "Smartphones", slug: "smartphones", description: "Compare prices on latest smartphones from Samsung, Apple, OnePlus, Xiaomi and more." },
      { name: "Laptops", slug: "laptops", description: "Find the best laptop deals across Amazon, Flipkart and Croma." },
      { name: "Headphones", slug: "headphones", description: "Shop headphones, earbuds and audio accessories at the best prices." },
      { name: "Cameras", slug: "cameras", description: "Compare prices on DSLR cameras, mirrorless cameras and photography gear." },
      { name: "Televisions", slug: "televisions", description: "Find the best TV deals on Smart TVs, 4K TVs and more." },
      { name: "Gaming", slug: "gaming", description: "Compare prices on gaming consoles, controllers and gaming accessories." },
    ],
    fashion: [
      { name: "Men's Clothing", slug: "mens-clothing", description: "Shop men's shirts, t-shirts, jeans, and formal wear." },
      { name: "Women's Clothing", slug: "womens-clothing", description: "Find the best deals on women's dresses, tops, and ethnic wear." },
      { name: "Footwear", slug: "footwear", description: "Compare prices on shoes, sneakers, sandals and boots." },
      { name: "Watches", slug: "watches", description: "Shop watches from Titan, Casio, Fossil and more." },
    ],
    "home-kitchen": [
      { name: "Appliances", slug: "appliances", description: "Find deals on washing machines, refrigerators, air conditioners and more." },
      { name: "Furniture", slug: "furniture", description: "Compare prices on sofas, beds, tables and storage." },
      { name: "Kitchen Tools", slug: "kitchen-tools", description: "Shop kitchen appliances, cookware and utensils." },
    ],
  };

  const createdCategories: Record<string, string> = {};

  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isActive: true,
        metaTitle: `${cat.name} - Best Deals & Price Comparison | AffiliatePro`,
        metaDescription: cat.description,
      },
    });
    createdCategories[cat.slug] = created.id;

    // Create subcategories
    const subs = subCategories[cat.slug] || [];
    for (const sub of subs) {
      const createdSub = await prisma.category.upsert({
        where: { slug: sub.slug },
        update: {},
        create: {
          name: sub.name,
          slug: sub.slug,
          description: sub.description,
          parentId: created.id,
          isActive: true,
          metaTitle: `${sub.name} - Best Deals | AffiliatePro`,
          metaDescription: sub.description,
        },
      });
      createdCategories[sub.slug] = createdSub.id;
    }
  }
  console.log("✅ Categories created:", Object.keys(createdCategories).length);

  // ---- 3. Brands ----
  const brands = [
    { name: "Samsung", slug: "samsung", website: "https://www.samsung.com/in/" },
    { name: "Apple", slug: "apple", website: "https://www.apple.com/in/" },
    { name: "OnePlus", slug: "oneplus", website: "https://www.oneplus.in/" },
    { name: "Xiaomi", slug: "xiaomi", website: "https://www.mi.com/in" },
    { name: "Sony", slug: "sony", website: "https://www.sony.co.in/" },
    { name: "Nike", slug: "nike", website: "https://www.nike.com/in/" },
    { name: "Adidas", slug: "adidas", website: "https://www.adidas.co.in/" },
    { name: "Boat", slug: "boat", website: "https://www.boat-lifestyle.com/" },
    { name: "JBL", slug: "jbl", website: "https://in.jbl.com/" },
    { name: "LG", slug: "lg", website: "https://www.lg.com/in/" },
    { name: "HP", slug: "hp", website: "https://www.hp.com/in-en/" },
    { name: "Dell", slug: "dell", website: "https://www.dell.com/en-in" },
    { name: "Lenovo", slug: "lenovo", website: "https://www.lenovo.com/in/" },
    { name: "ASUS", slug: "asus", website: "https://www.asus.com/in/" },
    { name: "Realme", slug: "realme", website: "https://www.realme.com/in/" },
  ];

  const createdBrands: Record<string, string> = {};
  for (const brand of brands) {
    const created = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: { name: brand.name, slug: brand.slug, website: brand.website, isActive: true },
    });
    createdBrands[brand.slug] = created.id;
  }
  console.log("✅ Brands created:", brands.length);

  // ---- 4. Affiliate Sources ----
  const sources = [
    { name: "Amazon", slug: "amazon", website: "https://www.amazon.in", logo: "/uploads/sources/amazon.png" },
    { name: "Flipkart", slug: "flipkart", website: "https://www.flipkart.com", logo: "/uploads/sources/flipkart.png" },
    { name: "Myntra", slug: "myntra", website: "https://www.myntra.com", logo: "/uploads/sources/myntra.png" },
    { name: "Ajio", slug: "ajio", website: "https://www.ajio.com", logo: "/uploads/sources/ajio.png" },
    { name: "Croma", slug: "croma", website: "https://www.croma.com", logo: "/uploads/sources/croma.png" },
    { name: "Vijay Sales", slug: "vijay-sales", website: "https://www.vijaysales.com", logo: "/uploads/sources/vijaysales.png" },
  ];

  const createdSources: Record<string, string> = {};
  for (const source of sources) {
    const created = await prisma.affiliateSource.upsert({
      where: { slug: source.slug },
      update: {},
      create: { name: source.name, slug: source.slug, website: source.website, logo: source.logo, isActive: true },
    });
    createdSources[source.slug] = created.id;
  }
  console.log("✅ Affiliate sources created:", sources.length);

  // ---- 5. Sample Products ----
  const sampleProducts = [
    {
      name: "Samsung Galaxy S24 Ultra",
      slug: "samsung-galaxy-s24-ultra",
      shortDescription: "The ultimate Galaxy experience with titanium design and AI features.",
      description: "The Samsung Galaxy S24 Ultra features a stunning 6.8-inch Dynamic AMOLED 2X display, Snapdragon 8 Gen 3 processor, 200MP camera system with AI-powered photography, built-in S Pen, and titanium frame. Experience Galaxy AI features like Circle to Search, Live Translate, and Chat Assist.",
      features: ["6.8-inch QHD+ AMOLED Display", "200MP Main Camera", "Snapdragon 8 Gen 3", "5000mAh Battery", "S Pen included", "Titanium Frame", "Galaxy AI Features"],
      categorySlug: "smartphones",
      brandSlug: "samsung",
      basePrice: 129999,
      originalPrice: 149999,
      isFeatured: true,
      isTrending: true,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Display", value: "6.8-inch QHD+ Dynamic AMOLED 2X", group: "Display" },
        { name: "Processor", value: "Snapdragon 8 Gen 3", group: "Performance" },
        { name: "RAM", value: "12 GB", group: "Performance" },
        { name: "Storage", value: "256 GB / 512 GB / 1 TB", group: "Performance" },
        { name: "Battery", value: "5000 mAh", group: "Battery" },
        { name: "OS", value: "Android 14, One UI 6.1", group: "Software" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/dp/B0CS5Q9XDJ", currentPrice: 129999, originalPrice: 149999 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/samsung-galaxy-s24-ultra", currentPrice: 131999, originalPrice: 149999 },
        { sourceSlug: "croma", url: "https://www.croma.com/samsung-galaxy-s24-ultra", currentPrice: 134999, originalPrice: 149999 },
      ],
    },
    {
      name: "Apple MacBook Air M3",
      slug: "apple-macbook-air-m3",
      shortDescription: "Supercharged by M3 chip. Strikingly thin. Impressively big 13.6-inch display.",
      description: "The new MacBook Air with M3 chip delivers faster performance, up to 18 hours of battery life, and a brilliant 13.6-inch Liquid Retina display. With 8-core CPU, up to 10-core GPU, and support for up to 24GB of unified memory.",
      features: ["Apple M3 Chip", "13.6-inch Liquid Retina Display", "Up to 18 hours battery", "MagSafe charging", "1080p FaceTime HD camera", "Fanless design"],
      categorySlug: "laptops",
      brandSlug: "apple",
      basePrice: 114900,
      originalPrice: 114900,
      isFeatured: true,
      isTrending: false,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Display", value: "13.6-inch Liquid Retina, 2560×1664", group: "Display" },
        { name: "Chip", value: "Apple M3", group: "Performance" },
        { name: "RAM", value: "8 GB / 16 GB / 24 GB", group: "Performance" },
        { name: "Storage", value: "256 GB / 512 GB / 1 TB / 2 TB SSD", group: "Performance" },
        { name: "Battery", value: "Up to 18 hours", group: "Battery" },
        { name: "Weight", value: "1.24 kg", group: "Design" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/Apple-MacBook-Air-M3", currentPrice: 114900, originalPrice: 114900 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/apple-macbook-air-m3", currentPrice: 112990, originalPrice: 114900 },
        { sourceSlug: "croma", url: "https://www.croma.com/apple-macbook-air-m3", currentPrice: 114900, originalPrice: 114900 },
      ],
    },
    {
      name: "Sony WH-1000XM5 Wireless Headphones",
      slug: "sony-wh-1000xm5",
      shortDescription: "Industry-leading noise cancellation with exceptional sound quality.",
      description: "The Sony WH-1000XM5 delivers industry-leading noise cancellation with two processors controlling 8 microphones. Enjoy exceptional sound quality with 30mm drivers, 30-hour battery life, and ultra-comfortable design.",
      features: ["Industry-leading ANC", "30-hour battery", "Multipoint connection", "Speak-to-Chat", "Quick Attention mode", "LDAC codec support"],
      categorySlug: "headphones",
      brandSlug: "sony",
      basePrice: 26990,
      originalPrice: 34990,
      isFeatured: true,
      isTrending: true,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Driver", value: "30mm", group: "Audio" },
        { name: "Frequency Response", value: "4 Hz - 40,000 Hz", group: "Audio" },
        { name: "Battery Life", value: "30 hours", group: "Battery" },
        { name: "Weight", value: "250g", group: "Design" },
        { name: "Connectivity", value: "Bluetooth 5.2, 3.5mm", group: "Connectivity" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/Sony-WH-1000XM5", currentPrice: 26990, originalPrice: 34990 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/sony-wh-1000xm5", currentPrice: 27490, originalPrice: 34990 },
        { sourceSlug: "croma", url: "https://www.croma.com/sony-wh-1000xm5", currentPrice: 28990, originalPrice: 34990 },
        { sourceSlug: "vijay-sales", url: "https://www.vijaysales.com/sony-wh-1000xm5", currentPrice: 27990, originalPrice: 34990 },
      ],
    },
    {
      name: "Nike Air Max 270",
      slug: "nike-air-max-270",
      shortDescription: "Iconic lifestyle sneaker with the first-ever Max Air unit designed for all-day comfort.",
      description: "The Nike Air Max 270 features the first-ever Max Air unit created specifically for Nike Sportswear. Inspired by the Air Max 180 and Air Max 93, the Air Max 270 delivers visible cushioning and an incredible all-day comfort experience.",
      features: ["Max Air unit for cushioning", "Mesh upper for breathability", "Rubber outsole", "Bootie construction", "Foam midsole"],
      categorySlug: "footwear",
      brandSlug: "nike",
      basePrice: 13995,
      originalPrice: 15995,
      isFeatured: false,
      isTrending: true,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Material", value: "Mesh upper, Rubber sole", group: "Material" },
        { name: "Closure", value: "Lace-up", group: "Design" },
        { name: "Cushioning", value: "Max Air unit", group: "Comfort" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/Nike-Air-Max-270", currentPrice: 13995, originalPrice: 15995 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/nike-air-max-270", currentPrice: 14495, originalPrice: 15995 },
        { sourceSlug: "myntra", url: "https://www.myntra.com/nike-air-max-270", currentPrice: 12796, originalPrice: 15995 },
        { sourceSlug: "ajio", url: "https://www.ajio.com/nike-air-max-270", currentPrice: 13596, originalPrice: 15995 },
      ],
    },
    {
      name: "boAt Rockerz 450 Bluetooth Headphones",
      slug: "boat-rockerz-450",
      shortDescription: "Wireless headphones with 40mm drivers and up to 15 hours of playback.",
      description: "boAt Rockerz 450 wireless headphones deliver immersive sound with 40mm dynamic drivers. Enjoy up to 15 hours of playback, soft padded ear cushions, and dual connectivity modes.",
      features: ["40mm Dynamic Drivers", "15-hour battery", "Bluetooth 4.2", "Soft padded ear cushions", "Built-in mic"],
      categorySlug: "headphones",
      brandSlug: "boat",
      basePrice: 999,
      originalPrice: 2990,
      isFeatured: false,
      isTrending: true,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Driver", value: "40mm", group: "Audio" },
        { name: "Battery Life", value: "15 hours", group: "Battery" },
        { name: "Weight", value: "224g", group: "Design" },
        { name: "Connectivity", value: "Bluetooth 4.2, AUX", group: "Connectivity" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/boAt-Rockerz-450", currentPrice: 999, originalPrice: 2990 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/boat-rockerz-450", currentPrice: 1099, originalPrice: 2990 },
      ],
    },
    {
      name: "LG 55-inch 4K Smart OLED TV",
      slug: "lg-55-4k-oled-tv",
      shortDescription: "Stunning OLED display with perfect blacks, Dolby Vision, and webOS.",
      description: "Experience cinema-quality visuals with LG's 55-inch 4K OLED TV. Features self-lit OLED pixels for perfect black, Dolby Vision IQ and Dolby Atmos, α9 Gen6 AI Processor, and the intuitive webOS smart platform.",
      features: ["4K OLED Display", "Dolby Vision IQ & Atmos", "α9 Gen6 AI Processor", "webOS", "120Hz refresh rate", "HDMI 2.1"],
      categorySlug: "televisions",
      brandSlug: "lg",
      basePrice: 119990,
      originalPrice: 154990,
      isFeatured: true,
      isTrending: false,
      status: "PUBLISHED" as const,
      specs: [
        { name: "Display", value: "55-inch 4K OLED", group: "Display" },
        { name: "Refresh Rate", value: "120Hz", group: "Display" },
        { name: "Processor", value: "α9 Gen6 AI", group: "Performance" },
        { name: "HDR", value: "Dolby Vision IQ, HDR10, HLG", group: "Display" },
        { name: "Sound", value: "Dolby Atmos, 40W", group: "Audio" },
      ],
      affiliateLinks: [
        { sourceSlug: "amazon", url: "https://www.amazon.in/LG-OLED55", currentPrice: 119990, originalPrice: 154990 },
        { sourceSlug: "flipkart", url: "https://www.flipkart.com/lg-oled55", currentPrice: 121990, originalPrice: 154990 },
        { sourceSlug: "croma", url: "https://www.croma.com/lg-oled55", currentPrice: 124990, originalPrice: 154990 },
        { sourceSlug: "vijay-sales", url: "https://www.vijaysales.com/lg-oled55", currentPrice: 122990, originalPrice: 154990 },
      ],
    },
  ];

  for (const product of sampleProducts) {
    const categoryId = createdCategories[product.categorySlug];
    const brandId = createdBrands[product.brandSlug];

    if (!categoryId) {
      console.warn(`⚠️ Category not found: ${product.categorySlug}`);
      continue;
    }

    const existing = await prisma.product.findUnique({ where: { slug: product.slug } });
    if (existing) {
      console.log(`⏭️  Product already exists: ${product.name}`);
      continue;
    }

    const created = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        shortDescription: product.shortDescription,
        description: product.description,
        features: product.features,
        status: product.status,
        isFeatured: product.isFeatured,
        isTrending: product.isTrending,
        basePrice: product.basePrice,
        originalPrice: product.originalPrice,
        currency: "INR",
        categoryId,
        brandId,
        metaTitle: `${product.name} - Best Price in India | AffiliatePro`,
        metaDescription: product.shortDescription,
        keywords: product.name.toLowerCase().split(" "),
        specifications: {
          create: product.specs.map((s, i) => ({ ...s, sortOrder: i })),
        },
        affiliateLinks: {
          create: product.affiliateLinks.map((link) => ({
            url: link.url,
            currentPrice: link.currentPrice,
            originalPrice: link.originalPrice,
            isAvailable: true,
            lastSyncedAt: new Date(),
            sourceId: createdSources[link.sourceSlug],
          })),
        },
      },
    });

    console.log(`✅ Product created: ${created.name}`);
  }

  // ---- 6. Sample Blog Post ----
  await prisma.blogPost.upsert({
    where: { slug: "best-smartphones-under-30000" },
    update: {},
    create: {
      title: "Best Smartphones Under ₹30,000 in 2024",
      slug: "best-smartphones-under-30000",
      excerpt: "Looking for the best smartphone under ₹30,000? We compare the top options from Samsung, OnePlus, Xiaomi and more to help you find the perfect device.",
      content: `# Best Smartphones Under ₹30,000 in 2024\n\nFinding the perfect smartphone under ₹30,000 can be challenging with so many great options available. In this guide, we compare the top smartphones in this price range to help you make an informed decision.\n\n## Top Picks\n\n### 1. OnePlus Nord 4\nThe OnePlus Nord 4 offers flagship-like performance with the Snapdragon 7+ Gen 3 processor, a stunning AMOLED display, and rapid 100W charging.\n\n### 2. Samsung Galaxy A55\nSamsung's Galaxy A55 brings the premium Galaxy experience with a Super AMOLED display, IP67 water resistance, and Samsung's software support promise.\n\n### 3. Xiaomi 14 CIVI\nXiaomi 14 CIVI stands out with its Leica-tuned cameras, vibrant AMOLED display, and fast performance.\n\n## Comparison Table\n\n| Feature | OnePlus Nord 4 | Galaxy A55 | Xiaomi 14 CIVI |\n|---------|---------------|------------|----------------|\n| Price | ₹29,999 | ₹28,999 | ₹27,999 |\n| Display | 6.7" AMOLED | 6.6" Super AMOLED | 6.55" AMOLED |\n| Processor | SD 7+ Gen 3 | Exynos 1480 | SD 7 Gen 3 |\n\n## Conclusion\n\nAll three phones offer excellent value for money. Your choice depends on your priorities — camera quality, display, or charging speed.`,
      coverImage: null,
      status: "PUBLISHED",
      publishedAt: new Date(),
      authorId: adminUser.id,
      metaTitle: "Best Smartphones Under ₹30,000 in 2024 | AffiliatePro",
      metaDescription: "Compare the best smartphones under ₹30,000 in India. Find top picks from Samsung, OnePlus, Xiaomi with detailed specs and price comparison.",
      keywords: ["best smartphones", "under 30000", "2024", "budget phones", "comparison"],
    },
  });
  console.log("✅ Sample blog post created");

  // ---- 7. Default Settings ----
  const defaultSettings = [
    { key: "site_title_template", value: "%s | AffiliatePro", group: "seo" },
    { key: "default_meta_description", value: "India's smartest affiliate product comparison platform", group: "seo" },
    { key: "google_analytics_id", value: "", group: "analytics" },
    { key: "newsletter_enabled", value: true, group: "features" },
    { key: "comparison_enabled", value: true, group: "features" },
    { key: "blog_enabled", value: true, group: "features" },
  ];

  for (const setting of defaultSettings) {
    await prisma.settings.upsert({
      where: { key: setting.key },
      update: {},
      create: { key: setting.key, value: setting.value as never, group: setting.group },
    });
  }
  console.log("✅ Default settings created");

  console.log("\n🎉 Seed completed successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Admin Login Credentials:");
  console.log("Email:    admin@affiliatepro.com");
  console.log("Password: admin123456");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
