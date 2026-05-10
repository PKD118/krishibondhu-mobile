/**
 * Demo data seed for Krishibondhu — runs against the live Spark-tier Firebase project.
 *
 * Idempotent:
 *   - Users:    auth/email-already-in-use → sign in; setDoc skipped for existing.
 *   - Products: deterministic ids → setDoc upserts.
 *   - Orders:   deterministic ids; getDoc check before create; skip if already present.
 *
 * Auth strategy:
 *   - We sign in as each seller to create/upsert their products (rule: sellerId==uid).
 *   - We sign in as the buyer ONCE before the orders loop (rule: buyerId==uid for create).
 *   - For non-pending target statuses we sign in as the relevant seller, advance
 *     through the state machine, then sign back in as buyer for the next order.
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBhdaJYwTNJag_fP6LCAEkw0ojj-Nor4tc",
  authDomain: "krishibandhu-fdc33.firebaseapp.com",
  projectId: "krishibandhu-fdc33",
  storageBucket: "krishibandhu-fdc33.firebasestorage.app",
  messagingSenderId: "1071815601032",
  appId: "1:1071815601032:ios:bbd12d934d23db72fda83d",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SYNTH_DOMAIN = "krishibondhu.local";
function phoneToEmail(phone) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  const e164 = digits.startsWith("880") ? digits : `880${digits}`;
  return `${e164}@${SYNTH_DOMAIN}`;
}

const PLACEHOLDER_IMG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const PASSWORD = "demo1234";

// ── Cast ──────────────────────────────────────────────────────────────────────

const SELLERS = [
  { key: "karim",   phone: "+8801711000001", displayName: "করিম মিয়া",    district: "bogura"   },
  { key: "rashida", phone: "+8801712000002", displayName: "রাশিদা বেগম",   district: "rajshahi" },
  { key: "mostafa", phone: "+8801713000003", displayName: "মোস্তফা আহমেদ", district: "khulna"   },
];

const BUYER = {
  phone: "+8801719000099",
  displayName: "আনোয়ার হোসেন",
  district: "dhaka",
  addressLine1: "১২/বি, ধানমন্ডি, ঢাকা",
};

const PRODUCTS = [
  { seller: "karim",   slug: "rice",     name: { bn: "সুগন্ধি চাল",  en: "Aromatic Rice"   }, description: { bn: "নিজের জমিতে চাষ করা।",      en: "From our own paddy fields."       }, category: "rice",       pricePerUnit: 75,   unit: "kg",    quantityAvailable: 100 },
  { seller: "karim",   slug: "onion",    name: { bn: "দেশি পেঁয়াজ", en: "Local Onion"     }, description: { bn: "তাজা দেশি পেঁয়াজ।",          en: "Fresh local onions."              }, category: "vegetables", pricePerUnit: 60,   unit: "kg",    quantityAvailable: 80  },
  { seller: "karim",   slug: "potato",   name: { bn: "আলু",          en: "Potato"          }, description: { bn: "মাঠ থেকে সরাসরি।",           en: "Straight from the field."         }, category: "vegetables", pricePerUnit: 40,   unit: "kg",    quantityAvailable: 120 },
  { seller: "karim",   slug: "turmeric", name: { bn: "হলুদ গুঁড়া",  en: "Turmeric Powder" }, description: { bn: "ঘরে গুঁড়া করা খাঁটি হলুদ।", en: "Hand-ground pure turmeric."       }, category: "spices",     pricePerUnit: 240,  unit: "kg",    quantityAvailable: 25  },
  { seller: "karim",   slug: "milk",     name: { bn: "গরুর দুধ",     en: "Cow Milk"        }, description: { bn: "প্রতিদিনের তাজা দুধ।",       en: "Fresh daily milk."                }, category: "dairy",      pricePerUnit: 80,   unit: "litre", quantityAvailable: 30  },
  { seller: "rashida", slug: "mango",    name: { bn: "হিমসাগর আম",   en: "Himsagar Mango"  }, description: { bn: "রাজশাহীর বিখ্যাত মিষ্টি আম।",en: "Famous sweet mango from Rajshahi." }, category: "fruits",     pricePerUnit: 130,  unit: "kg",    quantityAvailable: 60  },
  { seller: "rashida", slug: "lychee",   name: { bn: "লিচু",          en: "Lychee"          }, description: { bn: "বাগান থেকে তোলা মৌসুমি লিচু।",en: "Just-picked seasonal lychee."    }, category: "fruits",     pricePerUnit: 280,  unit: "kg",    quantityAvailable: 25  },
  { seller: "rashida", slug: "banana",   name: { bn: "সাগর কলা",     en: "Sagar Banana"    }, description: { bn: "মিষ্টি দেশি কলা।",           en: "Sweet local banana."              }, category: "fruits",     pricePerUnit: 6,    unit: "piece", quantityAvailable: 150 },
  { seller: "rashida", slug: "egg",      name: { bn: "দেশি ডিম",     en: "Free-range Egg"  }, description: { bn: "মুক্ত-পালন মুরগির ডিম।",     en: "Eggs from free-range hens."       }, category: "poultry",    pricePerUnit: 16,   unit: "piece", quantityAvailable: 100 },
  { seller: "rashida", slug: "chicken",  name: { bn: "দেশি মুরগি",   en: "Country Chicken" }, description: { bn: "জ্যান্ত দেশি মুরগি।",         en: "Live country chicken."            }, category: "poultry",    pricePerUnit: 380,  unit: "kg",    quantityAvailable: 15  },
  { seller: "mostafa", slug: "hilsa",    name: { bn: "ইলিশ মাছ",     en: "Hilsa Fish"      }, description: { bn: "পদ্মা নদীর তাজা ইলিশ।",      en: "Fresh Padma river hilsa."         }, category: "fish",       pricePerUnit: 1200, unit: "kg",    quantityAvailable: 10  },
  { seller: "mostafa", slug: "rui",      name: { bn: "রুই মাছ",       en: "Rui Fish"        }, description: { bn: "নদীর তাজা রুই।",             en: "Fresh river rui."                 }, category: "fish",       pricePerUnit: 350,  unit: "kg",    quantityAvailable: 25  },
  { seller: "mostafa", slug: "catla",    name: { bn: "কাতলা মাছ",    en: "Catla Fish"      }, description: { bn: "জ্যান্ত কাতলা।",             en: "Live catla fish."                 }, category: "fish",       pricePerUnit: 320,  unit: "kg",    quantityAvailable: 20  },
  { seller: "mostafa", slug: "coconut",  name: { bn: "ডাব",           en: "Green Coconut"   }, description: { bn: "ঠান্ডা মিষ্টি ডাব।",          en: "Cool sweet green coconut."        }, category: "fruits",     pricePerUnit: 80,   unit: "piece", quantityAvailable: 50  },
  { seller: "mostafa", slug: "chili",    name: { bn: "কাঁচা মরিচ",   en: "Green Chili"     }, description: { bn: "ঝাঁঝালো দেশি মরিচ।",          en: "Pungent local green chili."       }, category: "spices",     pricePerUnit: 180,  unit: "kg",    quantityAvailable: 8   },
  { seller: "karim",   slug: "urea",     name: { bn: "ইউরিয়া সার",   en: "Urea Fertilizer" }, description: { bn: "৫০ কেজির বস্তা — ধান ও সবজির জন্য।", en: "50 kg sack — for rice and vegetables." }, category: "fertilizer", pricePerUnit: 1450, unit: "bundle", quantityAvailable: 40  },
  { seller: "rashida", slug: "compost",  name: { bn: "জৈব সার",       en: "Organic Compost" }, description: { bn: "ঘরে তৈরি জৈব সার, রাসায়নিকমুক্ত।",  en: "Home-made organic compost, chemical-free." }, category: "fertilizer", pricePerUnit: 25,   unit: "kg",     quantityAvailable: 200 },
];

// Orders are created as "pending" (create rule enforces this) then advanced via
// seller sign-ins. "pending" orders need no seller action.
const ORDERS = [
  { productKey: "karim/rice",     sellerKey: "karim",   quantity: 5,  targetStatus: "pending"   },
  { productKey: "karim/potato",   sellerKey: "karim",   quantity: 2,  targetStatus: "confirmed"  },
  { productKey: "rashida/mango",  sellerKey: "rashida", quantity: 3,  targetStatus: "shipped"    },
  { productKey: "mostafa/rui",    sellerKey: "mostafa", quantity: 1,  targetStatus: "delivered"  },
  { productKey: "rashida/banana", sellerKey: "rashida", quantity: 10, targetStatus: "cancelled"  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function signInAs(phone) {
  const cred = await signInWithEmailAndPassword(auth, phoneToEmail(phone), PASSWORD);
  return cred.user.uid;
}

async function ensureUser({ phone, displayName, district, role }) {
  const email = phoneToEmail(phone);
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, PASSWORD);
    const uid = cred.user.uid;
    await setDoc(doc(db, "users", uid), {
      role, phone, email: null, displayName, district,
      avatarUrl: null, createdAt: serverTimestamp(),
    });
    console.log(`  + created: ${email}`);
    return uid;
  } catch (err) {
    if (err.code !== "auth/email-already-in-use") throw err;
    const cred = await signInWithEmailAndPassword(auth, email, PASSWORD);
    console.log(`  ↳ existing: ${email}`);
    // Skip setDoc — doc already exists. Avoids buyer-update-rule timing issues.
    return cred.user.uid;
  }
}

async function writeProduct(p, sellerUid, sellerName, sellerDistrict) {
  const id = `seed-${p.seller}-${p.slug}`;
  await setDoc(doc(db, "products", id), {
    sellerId: sellerUid, sellerName, sellerDistrict,
    name: p.name, description: p.description,
    category: p.category, pricePerUnit: p.pricePerUnit,
    unit: p.unit, quantityAvailable: p.quantityAvailable,
    images: [PLACEHOLDER_IMG],
    status: p.quantityAvailable > 0 ? "active" : "sold_out",
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  return id;
}

/**
 * State-machine chain from "pending" to targetStatus (seller transitions only).
 */
function buildTransitionChain(targetStatus) {
  if (targetStatus === "cancelled") return ["cancelled"];
  const full = ["confirmed", "shipped", "delivered"];
  const idx = full.indexOf(targetStatus);
  if (idx === -1) throw new Error(`Unknown target: ${targetStatus}`);
  return full.slice(0, idx + 1);
}

/**
 * Write one order. Buyer MUST be signed in before calling this function.
 * Returns "created", "skipped", or throws.
 */
async function writeOrder(idx, order, buyerUid, productLookup, sellerLookup) {
  const [sellerKey, slug] = order.productKey.split("/");
  const productId = `seed-${sellerKey}-${slug}`;
  const product = productLookup.get(productId);
  const sellerInfo = sellerLookup.get(sellerKey);
  if (!product || !sellerInfo) throw new Error(`Missing: ${order.productKey}`);

  const id = `seed-order-${idx}`;
  const orderRef = doc(db, "orders", id);

  // ── Idempotency check ──────────────────────────────────────────────────────
  // Buyer can read their own existing orders; a non-existent doc may return
  // permission-denied (rules evaluate resource.data on a null doc → fail).
  // Either way, if the doc already exists we skip; if it doesn't, we create.
  try {
    const snap = await getDoc(orderRef);
    if (snap.exists()) {
      console.log(`    ↳ seed-order-${idx} already exists (${snap.data().status}), skipping`);
      return "skipped";
    }
    // snap.exists() === false → proceed to create
  } catch (e) {
    if (e.code === "permission-denied") {
      // Doc doesn't exist; Firestore rules deny reads of missing docs when
      // resource.data is null. Treat as "not found" → proceed to create.
    } else {
      throw e;
    }
  }

  // ── Create as "pending" (required by the order create rule) ───────────────
  const totalPrice = product.pricePerUnit * order.quantity;
  await setDoc(orderRef, {
    buyerId: buyerUid, buyerName: BUYER.displayName,
    sellerId: sellerInfo.uid, sellerName: sellerInfo.displayName,
    productId, productName: product.name,
    productImage: PLACEHOLDER_IMG,
    pricePerUnit: product.pricePerUnit, unit: product.unit,
    quantity: order.quantity, totalPrice,
    deliveryAddress: { line1: BUYER.addressLine1, district: BUYER.district, phone: BUYER.phone },
    status: "pending", paymentMethod: "cod",
    createdAt: serverTimestamp(), statusUpdatedAt: serverTimestamp(),
  });

  // ── Advance to targetStatus via seller ────────────────────────────────────
  if (order.targetStatus !== "pending") {
    await signInAs(sellerInfo.phone);
    const chain = buildTransitionChain(order.targetStatus);
    for (const toStatus of chain) {
      await updateDoc(orderRef, { status: toStatus, statusUpdatedAt: serverTimestamp() });
    }
    // Sign back in as buyer so the next writeOrder call can create its order.
    await signInAs(BUYER.phone);
  }

  return "created";
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\nSeeding Krishibondhu demo data...\n");

  // 1. Sellers
  const sellerLookup = new Map();
  const productLookup = new Map();

  for (const s of SELLERS) {
    console.log(`Seller: ${s.displayName} (${s.district})`);
    const uid = await ensureUser({ phone: s.phone, displayName: s.displayName, district: s.district, role: "seller" });
    sellerLookup.set(s.key, { uid, displayName: s.displayName, phone: s.phone });
    for (const p of PRODUCTS.filter((p) => p.seller === s.key)) {
      await writeProduct(p, uid, s.displayName, s.district);
      productLookup.set(`seed-${p.seller}-${p.slug}`, p);
      console.log(`    ✓ seed-${p.seller}-${p.slug}`);
    }
  }

  // 2. Buyer — ensureUser leaves auth signed in as the buyer.
  console.log(`\nBuyer: ${BUYER.displayName} (${BUYER.district})`);
  const buyerUid = await ensureUser({ phone: BUYER.phone, displayName: BUYER.displayName, district: BUYER.district, role: "buyer" });

  // 3. Orders — buyer is already signed in from ensureUser above.
  console.log(`\nOrders:`);
  let created = 0, skipped = 0;
  for (let i = 0; i < ORDERS.length; i++) {
    const result = await writeOrder(i + 1, ORDERS[i], buyerUid, productLookup, sellerLookup);
    if (result === "created") {
      console.log(`    ✓ seed-order-${i + 1} → ${ORDERS[i].targetStatus}`);
      created++;
    } else {
      skipped++;
    }
  }

  console.log(`\nDone. ${created} order(s) created, ${skipped} skipped.\n`);
  console.log("Demo credentials (password: demo1234):");
  console.log(`  Buyer:  +880 17190 00099  (${BUYER.displayName})`);
  for (const s of SELLERS) console.log(`  Seller: ${s.phone}  (${s.displayName})`);
  console.log(`  Admin:  provision in Firebase Console (see README)\n`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\nSeed failed:", err.code ?? err.message ?? err);
    process.exit(1);
  });
