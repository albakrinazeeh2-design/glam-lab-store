import { db } from "@workspace/db";
import { categoriesTable, productsTable } from "@workspace/db/schema";

const categories = [
  { name: "أحذية نسائية", slug: "women", icon: "👠" },
  { name: "أحذية رجالية", slug: "men", icon: "👞" },
  { name: "أحذية رياضية", slug: "sports", icon: "👟" },
  { name: "أحذية أطفال", slug: "kids", icon: "🧒" },
];

const products = [
  {
    name: "كعب عالٍ أنيق - روز غولد",
    description: "حذاء كعب عالٍ فاخر من الجلد الطبيعي بلون روز غولد الأنيق، مثالي للمناسبات الراقية",
    price: "149.99",
    originalPrice: "199.99",
    imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80",
      "https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=600&q=80",
    ],
    categorySlug: "women",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: ["روز غولد", "أسود", "نودي"],
    isNew: true,
    onSale: true,
    inStock: true,
    rating: "4.8",
    reviewCount: 124,
  },
  {
    name: "صندل نسائي - ذهبي",
    description: "صندل أنيق بتصميم عصري وراحة استثنائية للاستخدام اليومي والمناسبات",
    price: "89.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600&q=80"],
    categorySlug: "women",
    sizes: ["36", "37", "38", "39", "40"],
    colors: ["ذهبي", "فضي"],
    isNew: false,
    onSale: false,
    inStock: true,
    rating: "4.5",
    reviewCount: 89,
  },
  {
    name: "بوت جلد نسائي - أسود",
    description: "بوت جلد فاخر بتصميم كلاسيكي يناسب جميع الإطلالات الشتوية",
    price: "219.99",
    originalPrice: "280.00",
    imageUrl: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&q=80"],
    categorySlug: "women",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: ["أسود", "بني"],
    isNew: false,
    onSale: true,
    inStock: true,
    rating: "4.7",
    reviewCount: 203,
  },
  {
    name: "فلات ناعم - بيج",
    description: "حذاء فلات ناعم ومريح للاستخدام اليومي بألوان محايدة تناسب أي لوك",
    price: "69.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1617952739607-25e9b9f73f20?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1617952739607-25e9b9f73f20?w=600&q=80"],
    categorySlug: "women",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: ["بيج", "أبيض", "أسود"],
    isNew: true,
    onSale: false,
    inStock: true,
    rating: "4.3",
    reviewCount: 67,
  },
  {
    name: "حذاء كاجوال رجالي - بني",
    description: "حذاء كاجوال رجالي أنيق من الجلد الطبيعي للاستخدام اليومي والعمل",
    price: "159.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"],
    categorySlug: "men",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: ["بني", "أسود", "تان"],
    isNew: false,
    onSale: false,
    inStock: true,
    rating: "4.6",
    reviewCount: 156,
  },
  {
    name: "أوكسفورد فورمال - أسود",
    description: "حذاء أوكسفورد رسمي فاخر للمناسبات الرسمية والأعمال",
    price: "249.99",
    originalPrice: "299.99",
    imageUrl: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80"],
    categorySlug: "men",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: ["أسود"],
    isNew: false,
    onSale: true,
    inStock: true,
    rating: "4.9",
    reviewCount: 312,
  },
  {
    name: "سنيكر رجالي - أبيض",
    description: "سنيكر عصري خفيف الوزن مريح جداً للاستخدام اليومي والرياضة الخفيفة",
    price: "129.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80"],
    categorySlug: "men",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: ["أبيض", "رمادي", "أسود"],
    isNew: true,
    onSale: false,
    inStock: true,
    rating: "4.4",
    reviewCount: 98,
  },
  {
    name: "حذاء ركض احترافي",
    description: "حذاء ركض احترافي بتقنية امتصاص الصدمات للرياضيين المحترفين",
    price: "199.99",
    originalPrice: "249.99",
    imageUrl: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80"],
    categorySlug: "sports",
    sizes: ["38", "39", "40", "41", "42", "43", "44", "45"],
    colors: ["أبيض/أزرق", "أسود/أحمر", "رمادي"],
    isNew: false,
    onSale: true,
    inStock: true,
    rating: "4.8",
    reviewCount: 445,
  },
  {
    name: "حذاء تمرين - نسائي",
    description: "حذاء رياضي نسائي خفيف ومرن لتمارين الجيم واليوغا والكارديو",
    price: "139.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1562183241-b937e9102303?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1562183241-b937e9102303?w=600&q=80"],
    categorySlug: "sports",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: ["وردي/أبيض", "أسود/نيون", "بنفسجي"],
    isNew: true,
    onSale: false,
    inStock: true,
    rating: "4.6",
    reviewCount: 187,
  },
  {
    name: "حذاء كرة السلة",
    description: "حذاء كرة سلة عالي الأداء بدعم جانبي ممتاز وجريب قوي",
    price: "179.99",
    originalPrice: "220.00",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"],
    categorySlug: "sports",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: ["أسود/أبيض", "أبيض/أحمر"],
    isNew: false,
    onSale: true,
    inStock: true,
    rating: "4.5",
    reviewCount: 231,
  },
  {
    name: "حذاء أطفال مطاطي - ألوان",
    description: "حذاء أطفال مريح وعملي بألوان زاهية ومواد آمنة للأطفال",
    price: "59.99",
    originalPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80"],
    categorySlug: "kids",
    sizes: ["25", "26", "27", "28", "29", "30", "31", "32"],
    colors: ["أحمر", "أزرق", "أخضر", "وردي"],
    isNew: true,
    onSale: false,
    inStock: true,
    rating: "4.7",
    reviewCount: 89,
  },
  {
    name: "سنيكر أطفال - أبيض",
    description: "سنيكر أطفال كلاسيكي مريح للمدرسة والنزهات اليومية",
    price: "49.99",
    originalPrice: "65.00",
    imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80"],
    categorySlug: "kids",
    sizes: ["28", "29", "30", "31", "32", "33", "34", "35"],
    colors: ["أبيض", "أسود", "بيج"],
    isNew: false,
    onSale: true,
    inStock: true,
    rating: "4.4",
    reviewCount: 52,
  },
];

async function seed() {
  console.log("🌱 Starting seed...");

  const existingCategories = await db.select().from(categoriesTable);
  if (existingCategories.length > 0) {
    console.log("✅ Data already seeded, skipping.");
    process.exit(0);
  }

  const insertedCategories = await db.insert(categoriesTable).values(categories).returning();
  console.log(`✅ Inserted ${insertedCategories.length} categories`);

  const categoryMap = new Map(insertedCategories.map((c) => [c.slug, c.id]));

  const productRows = products.map((p) => ({
    name: p.name,
    description: p.description,
    price: p.price,
    originalPrice: p.originalPrice,
    imageUrl: p.imageUrl,
    images: p.images,
    categoryId: categoryMap.get(p.categorySlug)!,
    sizes: p.sizes,
    colors: p.colors,
    isNew: p.isNew,
    onSale: p.onSale,
    inStock: p.inStock,
    rating: p.rating,
    reviewCount: p.reviewCount,
  }));

  const insertedProducts = await db.insert(productsTable).values(productRows).returning();
  console.log(`✅ Inserted ${insertedProducts.length} products`);

  console.log("🎉 Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
