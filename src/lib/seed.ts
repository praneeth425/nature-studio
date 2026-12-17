import type { Client, InStatement } from "@libsql/client";
import { hashPassword } from "./password";
import { DEMO_ACCOUNTS, demoAccountsEnabled } from "./demo";

type SeedProduct = {
  slug: string;
  name: string;
  botanical?: string;
  cat: string;
  price: number;
  compare?: number;
  stock: number;
  short: string;
  description: string;
  light?: string;
  water?: string;
  care?: string;
  pet?: boolean;
  size?: string;
  art: string;
  pot?: string;
  accent?: string;
  featured?: boolean;
};

const POT = {
  terracotta: "#c8693f",
  cream: "#efe4cf",
  sage: "#9cb59a",
  charcoal: "#3b4540",
  white: "#f5f1e8",
  blush: "#dba79a",
  ochre: "#d6a24a",
};

const CATEGORIES = [
  ["indoor-plants", "Indoor Plants", "Leafy companions that thrive under your roof.", "monstera"],
  ["flowering-outdoor", "Flowering & Outdoor", "Colour and fragrance for balconies, terraces and gardens.", "flower"],
  ["succulents-cacti", "Succulents & Cacti", "Sculptural, sun-loving and almost impossible to kill.", "succulent"],
  ["herbs-edibles", "Herbs & Edibles", "Grow your own kitchen garden, one pot at a time.", "herb"],
  ["seeds", "Seeds & Bulbs", "Start from scratch and watch every leaf unfold.", "seeds"],
  ["pots-planters", "Pots & Planters", "Hand-finished homes for your plants.", "pot"],
  ["soil-care", "Soil & Plant Care", "Organic mixes, feeds and tools for healthy roots.", "can"],
] as const;

const PRODUCTS: SeedProduct[] = [
  // Indoor
  {
    slug: "monstera-deliciosa", name: "Monstera Deliciosa", botanical: "Monstera deliciosa", cat: "indoor-plants",
    price: 89900, compare: 109900, stock: 14, light: "indirect", water: "moderate", care: "easy", size: "60–70 cm with pot",
    art: "monstera", pot: POT.cream, featured: true,
    short: "The iconic split-leaf plant that turns any corner into a jungle.",
    description: "Big, glossy leaves that develop their famous splits as the plant matures. Monstera loves bright, indirect light and a drink once the top few centimetres of soil feel dry. Ships in a 10-inch nursery pot with a moss pole.",
  },
  {
    slug: "snake-plant-laurentii", name: "Snake Plant Laurentii", botanical: "Dracaena trifasciata 'Laurentii'", cat: "indoor-plants",
    price: 49900, stock: 30, light: "low", water: "low", care: "easy", size: "45–55 cm with pot",
    art: "snake", pot: POT.terracotta, featured: true,
    short: "Architectural, air-purifying and happy in low light.",
    description: "Upright sword-shaped leaves edged in gold. One of the toughest houseplants there is: it tolerates low light, forgets-to-water weeks and dry air. Perfect for bedrooms and offices.",
  },
  {
    slug: "golden-pothos", name: "Golden Pothos", botanical: "Epipremnum aureum", cat: "indoor-plants",
    price: 34900, stock: 40, light: "low", water: "moderate", care: "easy", size: "Trails 40–60 cm",
    art: "trailing", pot: POT.sage, featured: true,
    short: "A fast-growing trailer with heart-shaped, marbled leaves.",
    description: "Let it cascade from a shelf or train it up a pole. Pothos grows quickly, forgives missed waterings and tells you when it is thirsty by drooping slightly. Lovely in hanging planters.",
  },
  {
    slug: "boston-fern", name: "Boston Fern", botanical: "Nephrolepis exaltata", cat: "indoor-plants",
    price: 44900, stock: 18, light: "indirect", water: "high", care: "moderate", pet: true, size: "35–45 cm with pot",
    art: "fern", pot: POT.white,
    short: "Soft, feathery fronds that love humidity. Pet-safe.",
    description: "Lush arching fronds that bring an instant forest-floor feel. Keep the soil evenly moist and mist in dry weather. Bathrooms with a window are its favourite place. Non-toxic to cats and dogs.",
  },
  {
    slug: "fiddle-leaf-fig", name: "Fiddle Leaf Fig", botanical: "Ficus lyrata", cat: "indoor-plants",
    price: 129900, compare: 149900, stock: 6, light: "bright", water: "moderate", care: "expert", size: "90–110 cm with pot",
    art: "tree", pot: POT.charcoal, featured: true,
    short: "A statement tree with large, violin-shaped leaves.",
    description: "The designer's favourite. Fiddle leaf figs like a consistent spot near a bright window and dislike being moved. Water when the top 5 cm of soil is dry and wipe the leaves monthly to keep them glossy.",
  },
  {
    slug: "areca-palm", name: "Areca Palm", botanical: "Dypsis lutescens", cat: "indoor-plants",
    price: 79900, stock: 10, light: "bright", water: "moderate", care: "easy", pet: true, size: "80–100 cm with pot",
    art: "palm", pot: POT.terracotta,
    short: "Graceful, feathery fronds for a tropical living room. Pet-safe.",
    description: "Clusters of golden stems topped with soft arching fronds. Areca palms are excellent natural humidifiers and grow happily near a bright window. Safe for pets.",
  },
  {
    slug: "peace-lily", name: "Peace Lily", botanical: "Spathiphyllum wallisii", cat: "indoor-plants",
    price: 42900, stock: 22, light: "low", water: "moderate", care: "easy", size: "40–50 cm with pot",
    art: "flower", pot: POT.white, accent: "#fbf8ef",
    short: "Dark green leaves and elegant white blooms, even in shade.",
    description: "One of the few flowering plants that blooms indoors in lower light. Peace lilies droop dramatically when thirsty and perk back up within hours of watering, so they are easy to read.",
  },
  {
    slug: "rubber-plant-burgundy", name: "Rubber Plant Burgundy", botanical: "Ficus elastica 'Burgundy'", cat: "indoor-plants",
    price: 69900, stock: 3, light: "bright", water: "moderate", care: "easy", size: "60–75 cm with pot",
    art: "tree", pot: POT.cream, accent: "#4a2a30",
    short: "Deep wine-coloured, glossy leaves on a sturdy stem.",
    description: "Thick, leathery leaves in a deep burgundy that look almost black in the shade. Rubber plants are forgiving and grow steadily into a small indoor tree.",
  },

  // Flowering & outdoor
  {
    slug: "red-hibiscus", name: "Red Hibiscus", botanical: "Hibiscus rosa-sinensis", cat: "flowering-outdoor",
    price: 39900, stock: 25, light: "sun", water: "high", care: "moderate", pet: true, size: "50–60 cm with pot",
    art: "flower", pot: POT.terracotta, accent: "#d6453d", featured: true,
    short: "Big, bold red blooms all through the warm months.",
    description: "Classic garden hibiscus with dinner-plate red flowers. Give it at least 5 hours of direct sun and regular watering, and feed every few weeks during the flowering season.",
  },
  {
    slug: "bougainvillea-magenta", name: "Bougainvillea Magenta", botanical: "Bougainvillea glabra", cat: "flowering-outdoor",
    price: 44900, stock: 16, light: "sun", water: "low", care: "easy", size: "60–70 cm with pot",
    art: "flower", pot: POT.terracotta, accent: "#c2378a",
    short: "A riot of magenta bracts for sunny walls and balconies.",
    description: "Thrives on heat, sun and a little neglect. Water deeply but infrequently, and it will reward you with waves of vivid colour. Can be trained as a climber or kept as a bushy shrub.",
  },
  {
    slug: "arabian-jasmine-mogra", name: "Arabian Jasmine (Mogra)", botanical: "Jasminum sambac", cat: "flowering-outdoor",
    price: 29900, stock: 30, light: "sun", water: "moderate", care: "easy", pet: true, size: "35–45 cm with pot",
    art: "flower", pot: POT.cream, accent: "#fffaf0", featured: true,
    short: "Intensely fragrant white flowers on summer evenings.",
    description: "The beloved mogra, with small white blossoms that perfume a whole balcony. Loves sun and regular watering; pinch the tips after flowering for a bushier plant.",
  },
  {
    slug: "desi-rose", name: "Desi Rose", botanical: "Rosa × damascena", cat: "flowering-outdoor",
    price: 34900, stock: 20, light: "sun", water: "high", care: "moderate", pet: true, size: "40–50 cm with pot",
    art: "flower", pot: POT.terracotta, accent: "#e0607e",
    short: "Old-fashioned, deeply scented pink roses.",
    description: "A hardy, fragrant rose variety that flowers repeatedly in full sun. Water at the base, deadhead spent blooms and feed with compost monthly.",
  },

  // Succulents & cacti
  {
    slug: "echeveria-elegans", name: "Echeveria Elegans", botanical: "Echeveria elegans", cat: "succulents-cacti",
    price: 19900, stock: 50, light: "bright", water: "low", care: "easy", pet: true, size: "8–10 cm rosette",
    art: "succulent", pot: POT.blush, accent: "#9fc2b5", featured: true,
    short: "A perfect blue-green rosette, like a stone flower.",
    description: "Powdery, pale blue-green leaves arranged in a tight rosette. Give it your sunniest windowsill and water only when the soil is completely dry.",
  },
  {
    slug: "jade-plant", name: "Jade Plant", botanical: "Crassula ovata", cat: "succulents-cacti",
    price: 24900, stock: 35, light: "bright", water: "low", care: "easy", size: "20–25 cm with pot",
    art: "succulent", pot: POT.terracotta, accent: "#5f9a5a",
    short: "A lucky little tree with plump, jade-green leaves.",
    description: "Thick, glossy leaves on woody stems that slowly grow into a miniature tree. Jade plants are long-lived, easy to propagate and traditionally believed to bring good fortune.",
  },
  {
    slug: "golden-barrel-cactus", name: "Golden Barrel Cactus", botanical: "Echinocactus grusonii", cat: "succulents-cacti",
    price: 29900, stock: 20, light: "sun", water: "low", care: "easy", pet: true, size: "12–15 cm wide",
    art: "cactus", pot: POT.ochre,
    short: "A round, ribbed cactus with golden spines.",
    description: "A sculptural sphere for the brightest spot you have. Water every few weeks in summer and barely at all in winter.",
  },
  {
    slug: "aloe-vera", name: "Aloe Vera", botanical: "Aloe barbadensis miller", cat: "succulents-cacti",
    price: 19900, stock: 45, light: "bright", water: "low", care: "easy", size: "25–30 cm with pot",
    art: "aloe", pot: POT.terracotta,
    short: "The soothing medicinal succulent every home needs.",
    description: "Fleshy, serrated leaves filled with cooling gel. Aloe enjoys bright light, gritty soil and very little water. It produces pups you can repot and share.",
  },

  // Herbs & edibles
  {
    slug: "holy-basil-tulsi", name: "Holy Basil (Tulsi)", botanical: "Ocimum tenuiflorum", cat: "herbs-edibles",
    price: 14900, stock: 60, light: "sun", water: "moderate", care: "easy", pet: true, size: "25–30 cm with pot",
    art: "herb", pot: POT.terracotta, featured: true,
    short: "Fragrant, sacred and wonderful in teas.",
    description: "Aromatic leaves for tea and home remedies. Tulsi loves sun and warmth; pinch off the flower spikes to keep the plant leafy and bushy.",
  },
  {
    slug: "spearmint", name: "Spearmint", botanical: "Mentha spicata", cat: "herbs-edibles",
    price: 12900, stock: 40, light: "indirect", water: "high", care: "easy", size: "20–25 cm with pot",
    art: "herb", pot: POT.white, accent: "#7fb069",
    short: "Fresh mint for chutneys, chai and summer drinks.",
    description: "Vigorous and cheerful. Keep the soil moist and harvest often to encourage new growth. Mint is best grown in its own pot as it spreads quickly.",
  },
  {
    slug: "curry-leaf-plant", name: "Curry Leaf Plant", botanical: "Murraya koenigii", cat: "herbs-edibles",
    price: 24900, stock: 25, light: "sun", water: "moderate", care: "easy", pet: true, size: "35–45 cm with pot",
    art: "herb", pot: POT.terracotta, accent: "#3f7a3a",
    short: "Fresh kadi patta for your tadka, straight from the balcony.",
    description: "Aromatic leaves for everyday cooking. Curry leaf plants love sun and warmth, and grow bushier when you harvest from the tips.",
  },
  {
    slug: "kagzi-lime", name: "Kagzi Lime", botanical: "Citrus aurantiifolia", cat: "herbs-edibles",
    price: 59900, stock: 8, light: "sun", water: "moderate", care: "moderate", size: "60–70 cm with pot",
    art: "tree", pot: POT.terracotta, accent: "#b5c93a",
    short: "A grafted lime tree that fruits in a pot.",
    description: "Grafted for early fruiting, with fragrant blossoms and juicy limes. Needs full sun, a large pot and a citrus feed in the growing season.",
  },

  // Seeds
  {
    slug: "kitchen-garden-seed-kit", name: "Kitchen Garden Seed Kit", cat: "seeds",
    price: 29900, compare: 34900, stock: 70, care: "easy", size: "8 varieties",
    art: "seeds", accent: "#6a994e", featured: true,
    short: "Tomato, chilli, spinach, coriander and four more.",
    description: "Eight easy vegetable and herb varieties with a sowing calendar and growing guide. Ideal for first-time gardeners and balcony growers.",
  },
  {
    slug: "marigold-seeds", name: "Marigold Seeds", botanical: "Tagetes erecta", cat: "seeds",
    price: 7900, stock: 100, light: "sun", care: "easy", size: "Approx. 100 seeds",
    art: "seeds", accent: "#f0a020",
    short: "Golden-orange blooms that also keep pests away.",
    description: "Quick to germinate and flower within 8 weeks of sowing. Marigolds are great companions in vegetable beds as they deter many pests.",
  },
  {
    slug: "dwarf-sunflower-seeds", name: "Dwarf Sunflower Seeds", botanical: "Helianthus annuus", cat: "seeds",
    price: 8900, stock: 90, light: "sun", care: "easy", size: "Approx. 30 seeds",
    art: "seeds", accent: "#f2c12e",
    short: "Compact sunflowers that fit a balcony pot.",
    description: "Grows to about 60 cm, perfect for containers. Sow directly in a sunny spot and watch them turn to follow the sun.",
  },

  // Pots
  {
    slug: "classic-terracotta-pot", name: "Classic Terracotta Pot – 8 inch", cat: "pots-planters",
    price: 34900, stock: 40, size: "20 cm diameter",
    art: "pot", pot: POT.terracotta,
    short: "Breathable, hand-thrown clay with a drainage hole.",
    description: "Traditional terracotta that lets roots breathe and helps prevent overwatering. Comes with a matching saucer.",
  },
  {
    slug: "speckled-ceramic-planter", name: "Speckled Ceramic Planter", cat: "pots-planters",
    price: 64900, stock: 15, size: "18 cm diameter",
    art: "pot", pot: POT.white,
    short: "Matte cream glaze with natural speckles.",
    description: "A minimal glazed planter with a drainage hole and cork plug. Looks beautiful with leafy greens and trailing plants.",
  },
  {
    slug: "sage-glazed-planter", name: "Sage Glazed Planter", cat: "pots-planters",
    price: 54900, stock: 12, size: "16 cm diameter",
    art: "pot", pot: POT.sage,
    short: "A soft sage-green glaze, the colour of new leaves.",
    description: "Hand-glazed stoneware in a calming sage green. Includes a drainage hole and saucer.",
  },

  // Soil & care
  {
    slug: "organic-potting-mix", name: "Organic Potting Mix – 5 kg", cat: "soil-care",
    price: 29900, stock: 50, size: "5 kg bag",
    art: "soil", accent: "#6b4f3a",
    short: "Airy blend of cocopeat, compost, perlite and bark.",
    description: "Our nursery's own mix, used for every plant we grow. Drains well, holds the right amount of moisture and is enriched with slow-release organic nutrients.",
  },
  {
    slug: "vermicompost", name: "Vermicompost – 2 kg", cat: "soil-care",
    price: 19900, stock: 60, size: "2 kg bag",
    art: "soil", accent: "#4a3426",
    short: "Pure worm castings to feed soil life.",
    description: "Rich, odourless organic fertiliser. Mix into potting soil or top-dress existing plants every 6–8 weeks.",
  },
  {
    slug: "brass-watering-can", name: "Brass Watering Can – 1.5 L", cat: "soil-care",
    price: 119900, stock: 7, size: "1.5 litres",
    art: "can", accent: "#c9a14a",
    short: "A long-spout indoor watering can in polished brass.",
    description: "A heritage-style can with a long, narrow spout to reach under leaves without splashing. Develops a lovely patina over time.",
  },
  {
    slug: "neem-oil-spray", name: "Cold-pressed Neem Oil Spray", cat: "soil-care",
    price: 24900, stock: 40, size: "250 ml",
    art: "bottle", accent: "#8a9a3b",
    short: "Natural protection against mealybugs, aphids and mites.",
    description: "Ready-to-use, organic neem spray. Mist leaves (both sides) once a week in the evening to prevent and treat common pests.",
  },
];

/**
 * Loads the sample catalog into an empty database and makes sure an admin
 * exists. Safe to run on every server start, even several at once: every
 * insert skips rows that are already there.
 */
export async function seedDatabase(db: Client) {
  const { c } = (await db.execute("SELECT COUNT(*) AS c FROM categories")).rows[0] as unknown as { c: number };
  if (Number(c) === 0) {
    const stmts: InStatement[] = [];
    CATEGORIES.forEach(([slug, name, desc, art], i) =>
      stmts.push({ sql: "INSERT OR IGNORE INTO categories (slug, name, description, art, sort) VALUES (?, ?, ?, ?, ?)", args: [slug, name, desc, art, i] }),
    );
    for (const p of PRODUCTS) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO products
          (slug, name, botanical, category_id, price, compare_at, stock, short, description, light, water, care_level,
           pet_friendly, size, art, pot_color, accent, featured)
          VALUES (?, ?, ?, (SELECT id FROM categories WHERE slug = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          p.slug, p.name, p.botanical ?? null, p.cat, p.price, p.compare ?? null, p.stock,
          p.short, p.description, p.light ?? null, p.water ?? null, p.care ?? null, p.pet ? 1 : 0,
          p.size ?? null, p.art, p.pot ?? POT.terracotta, p.accent ?? null, p.featured ? 1 : 0,
        ],
      });
    }
    const coupon = "INSERT OR IGNORE INTO coupons (code, kind, value, min_subtotal, description) VALUES (?, ?, ?, ?, ?)";
    stmts.push({ sql: coupon, args: ["GREEN10", "percent", 10, 0, "10% off your order"] });
    stmts.push({ sql: coupon, args: ["WELCOME100", "flat", 10000, 79900, "₹100 off orders above ₹799"] });
    await db.batch(stmts, "write");
  }

  const users: InStatement[] = [];
  const { u } = (await db.execute("SELECT COUNT(*) AS u FROM users WHERE role = 'admin'")).rows[0] as unknown as { u: number };
  if (Number(u) === 0) {
    users.push({
      sql: "INSERT OR IGNORE INTO users (email, name, password_hash, role) VALUES (?, ?, ?, 'admin')",
      args: [process.env.ADMIN_EMAIL || "admin@naturestudio.local", "Store Admin", hashPassword(process.env.ADMIN_PASSWORD || "change-me-now")],
    });
  }
  if (demoAccountsEnabled()) {
    for (const d of DEMO_ACCOUNTS) {
      const exists = (await db.execute({ sql: "SELECT 1 FROM users WHERE email = ?", args: [d.email] })).rows.length > 0;
      if (!exists) {
        users.push({ sql: "INSERT OR IGNORE INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)", args: [d.email, d.name, hashPassword(d.password), d.role] });
      }
    }
  }
  if (users.length) await db.batch(users, "write");
}
