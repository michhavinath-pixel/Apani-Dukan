import React, { useState, useEffect, useMemo, useRef } from "react";
import { supabase, isCloudEnabled } from "./supabase.js";

const DEFAULT_SHOP = {
  name: "Apni Dukaan - Chanda Nagar",
  subtitle: "Ramesh Kirana Store, Chanda Nagar",
  phone: "",
  lowThreshold: 20,
  supportPhone: "9876543210",
};

const SEED = [
  ["Rice","Chawal",60,52,100,"kg","🍚","Anaaj"],["Dal","Dal",120,105,50,"kg","🫘","Anaaj"],
  ["Sugar","Cheeni",45,38,80,"kg","🍬","Ration"],["Oil","Tel",180,165,30,"litre","🛢️","Ration"],
  ["Flour","Atta",50,42,60,"kg","🌾","Anaaj"],["Biscuit","Biscuit",20,16,100,"packet","🍪","Snacks"],
  ["Milk","Doodh",30,26,40,"litre","🥛","Dairy"],["Tea","Chai Patti",250,220,20,"kg","🍵","Ration"],
  ["Salt","Namak",25,20,90,"kg","🧂","Masala"],["Soap","Sabun",45,35,70,"piece","🧼","Ghar"],
  ["Shampoo","Shampoo",99,80,50,"piece","🧴","Ghar"],["Turmeric","Haldi",300,260,25,"kg","🟡","Masala"],
  ["Chilli","Mirchi",400,350,15,"kg","🌶️","Masala"],["Maggi","Maggi",14,11,200,"packet","🍜","Snacks"],
  ["Cold Drink","Cold Drink",40,32,60,"piece","🥤","Drinks"],["Potato","Aloo",30,22,80,"kg","🥔","Sabzi"],
  ["Onion","Pyaaz",40,30,70,"kg","🧅","Sabzi"],["Egg","Anda",8,6,120,"piece","🥚","Dairy"],
  ["Bread","Bread",30,24,40,"packet","🍞","Dairy"],["Detergent","Detergent",120,100,35,"packet","🧺","Ghar"],
].map(([name,name_hindi,price,costPrice,stock,unit,icon,category],i) => ({ id:i+1,name,name_hindi,price,costPrice,stock,unit,icon,category,image:"" }));

const BASE_CATEGORIES = ["Anaaj", "Ration", "Snacks", "Dairy", "Masala", "Ghar", "Drinks", "Sabzi", "Other"];

const ICON_KEYWORDS = [
  [["rice","chawal","basmati","poha"], "🍚"],
  [["dal","daal","lentil","moong","chana","toor","rajma"], "🫘"],
  [["sugar","cheeni","chini","jaggery","gur"], "🍬"],
  [["oil","tel","ghee","mustard","refined"], "🛢️"],
  [["flour","atta","aata","maida","besan","suji","rava","wheat"], "🌾"],
  [["biscuit","cookie","parle","cream"], "🍪"],
  [["milk","doodh","dudh","curd","dahi","lassi"], "🥛"],
  [["butter","cheese","paneer"], "🧀"],
  [["tea","chai","coffee"], "🍵"],
  [["salt","namak"], "🧂"],
  [["soap","sabun","dettol","handwash"], "🧼"],
  [["shampoo","conditioner","lotion"], "🧴"],
  [["turmeric","haldi"], "🟡"],
  [["chilli","mirchi","mirch","pepper"], "🌶️"],
  [["masala","spice","jeera","dhania","garam"], "🫙"],
  [["maggi","noodle","pasta","chowmein"], "🍜"],
  [["cold drink","coke","pepsi","sprite","soda","juice","frooti"], "🥤"],
  [["water","paani"], "💧"],
  [["potato","aloo","alu"], "🥔"],
  [["onion","pyaaz","pyaz"], "🧅"],
  [["tomato","tamatar"], "🍅"],
  [["egg","anda","ande"], "🥚"],
  [["bread","bun","pav","toast"], "🍞"],
  [["detergent","surf","tide","ariel","wash","phenyl"], "🧺"],
  [["chocolate","candy","toffee","cadbury"], "🍫"],
  [["chips","kurkure","namkeen","mixture","snack"], "🍿"],
  [["apple","seb"], "🍎"],
  [["banana","kela"], "🍌"],
  [["mango","aam"], "🥭"],
  [["pen","pencil","copy","notebook","book"], "📓"],
  [["bulb","led","battery","cell"], "💡"],
  [["agarbatti","dhoop","puja","diya","camphor"], "🪔"],
  [["toothpaste","brush","colgate"], "🪥"],
  [["match","machis","lighter"], "🔥"],
  [["ice cream","kulfi"], "🍦"],
  [["medicine","tablet","syrup"], "💊"],
];

const suggestIcon = (name) => {
  const s = (name || "").toLowerCase().trim();
  if (!s) return "📦";
  for (const [words, emoji] of ICON_KEYWORDS) {
    if (words.some(w => s.includes(w))) return emoji;
  }
  return "📦";
};

const UOM_OPTIONS = ["kg", "litre", "piece", "packet", "gram", "ml", "dozen", "box", "custom"];

const LANG_OPTIONS = [
  ["hinglish", "Hinglish"],
  ["hi", "हिन्दी"],
  ["en", "English"],
];

const T = {
  hinglish: {
    navHome: "Home", navItems: "Items", navSale: "Sale", navCustomers: "Grahak", navOffers: "Offers", navReport: "Report",
    setup: "Setup", todaySale: "Aaj Ki Sale", todayProfit: "Aaj Ka Profit", todayCust: "Aaj Ke Customer",
    lowStock: "Low Stock", lowStockAlert: "item me stock kam hai", newSale: "NAYI SALE KARO",
    todayList: "Aaj Ki Sale List", noSaleToday: "Aaj abhi koi sale nahi hui.", noSaleSub: "Upar wala hara button dabakar pehla bill banayein.",
    addItem: "+ Naya Item", restockBtn: "Maal Bharo", deadStockBtn: "Dead Stock",
    gridView: "Grid View", listView: "List View", holdToReorder: "Kisi bhi item ko press & hold karke upar-neeche set karein",
    lowOnly: "Sirf Low Stock", showAll: "Sab Items",
    searchItems: "Item ya category dhoondo...", allCats: "Sab", editItem: "Edit", deleteItem: "Item Delete Karo",
    addStock: "+ Maal", scrap: "Scrap", cancelBill: "Cancel", cancelBillTitle: "Bill Cancel Karein?",
    cancelBillDesc: "Ye bill hat jayega, saara stock wapas jud jayega aur customer ka hisaab update ho jayega.",
    confirmCancel: "Haan, Bill Cancel Karo", deleteItemConfirm: "Haan, Item Delete Karo",
    bill: "Bill", clearAll: "Clear All", emptyCart: "Upar koi bhi item dabao, bill me jud jayega.",
    grandTotal: "Grand Total", saveBill: "BILL SAVE KARO", waBill: "WHATSAPP PE BILL BHEJO",
    paidNow: "Abhi Kitna Diya", autoUdhaar: "Baki Udhaar me jayega", fullPaid: "Full Paid ✅",
    custDetails: "Customer Details", custName: "Customer ka naam", custMobile: "Mobile number (10 digit)",
    reminders: "Udhaar reminder har", remindBtn: "WhatsApp Bhejo", noRemind: "Aaj koi reminder baaki nahi.",
    sortHigh: "Zyada Kharid", sortAway: "Kab Se Nahi Aaye", searchCust: "Naam ya mobile dhoondo",
    jamaHistory: "Udhaar Jama History", noJamaHistory: "Abhi koi jama entry nahi hui.", sendReceipt: "Receipt Bhejo",
    jamaBtn: "Udhaar Jama Karo", remindDueBtn: "Udhaar Reminder Bhejo", payMode: "Payment Mode", noteOpt: "Note (optional)",
    offersTitle: "Wapas Bulao Offers", offersSub: "Jo grahak kaafi din se nahi aaye, unko offer bhejo",
    sendOffer: "Offer Bhejo", noInactive: "Is filter me koi purana inactive grahak nahi mila.",
    dateFilter: "Date Filter", saleType: "Sale Type Filter",
    tabOverview: "Overview", tabTop: "Top Bike", tabLow: "Kam Bike", tabZero: "Bina Biki (0)", tabBest: "Best Grahak", tabUdhaar: "Udhaari", tabFilter: "Item/Grahak Filter",
    zeroEmpty: "Badhiya! Is date range me sabhi items bike hain.", zeroSummaryPrefix: "items ki is period me ek bhi sale nahi hui. Stuck Stock Value:",
    changeStatus: "Status", trialLeft: "din Free bacha", expired: "Plan Khatam", paidActive: "Pro Active",
    adminPanel: "Admin Panel", logout: "Logout", back: "Wapas", save: "Save Karo", cancel: "Cancel", close: "Band Karo",
    viewBtn: "Dekho", walkIn: "Walk-in Customer", billsWord: "bills", billWord: "bill",
    waBillGreet: (n, s) => `Namaste ${n || "Customer"} ji, ${s} se aapne liya -`,
    waBillBye: "Dhanyavaad, phir aaiyega!",
    waRemind: (n, s, a) => `Namaste ${n} ji, ${s} me aapka ${a} udhaar baaki hai. Kripya jama kar dein. Dhanyavaad!`,
    waReceipt: (n, s, amt, mode, bal) => `Namaste ${n} ji, ${s} me aapke ${amt} (${mode}) udhaar jama ho gaye hain. Bacha hua udhaar: ${bal}. Dhanyavaad!`,
    waOffer: (n, s, msg) => `Namaste ${n} ji! ${s} me aapka intezaar hai.\n\n🎁 ${msg}\n\nDhanyavaad!`,
  },
  hi: {
    navHome: "होम", navItems: "सामान", navSale: "बिल", navCustomers: "ग्राहक", navOffers: "ऑफर", navReport: "रिपोर्ट",
    setup: "सेटिंग", todaySale: "आज की बिक्री", todayProfit: "आज का मुनाफा", todayCust: "आज के ग्राहक",
    lowStock: "कम स्टॉक", lowStockAlert: "सामान में स्टॉक कम है", newSale: "नई बिक्री करें",
    todayList: "आज की बिक्री लिस्ट", noSaleToday: "आज अभी कोई बिक्री नहीं हुई।", noSaleSub: "ऊपर हरा बटन दबाकर पहला बिल बनाएं।",
    addItem: "+ नया सामान", restockBtn: "माल भरें", deadStockBtn: "खराब माल",
    gridView: "ग्रिड व्यू", listView: "लिस्ट व्यू", holdToReorder: "किसी भी सामान को दबाकर (Hold) ऊपर-नीचे सेट करें",
    lowOnly: "सिर्फ कम स्टॉक", showAll: "सभी सामान",
    searchItems: "सामान या कैटेगरी खोजें...", allCats: "सभी", editItem: "एडिट", deleteItem: "सामान हटाएं",
    addStock: "+ माल", scrap: "खराब", cancelBill: "रद्द करें", cancelBillTitle: "बिल रद्द करें?",
    cancelBillDesc: "यह बिल हट जाएगा, सारा स्टॉक वापस जुड़ जाएगा और ग्राहक का हिसाब अपडेट हो जाएगा।",
    confirmCancel: "हाँ, बिल रद्द करें", deleteItemConfirm: "हाँ, सामान हटाएं",
    bill: "बिल", clearAll: "सब हटाएं", emptyCart: "ऊपर कोई भी सामान दबाएं, बिल में जुड़ जाएगा।",
    grandTotal: "कुल राशि", saveBill: "बिल सेव करें", waBill: "व्हाट्सऐप बिल भेजें",
    paidNow: "अभी कितना दिया", autoUdhaar: "बाकी उधार में जाएगा", fullPaid: "पूरा भुगतान ✅",
    custDetails: "ग्राहक जानकारी", custName: "ग्राहक का नाम", custMobile: "मोबाइल नंबर (10 अंक)",
    reminders: "उधार रिमाइंडर हर", remindBtn: "व्हाट्सऐप भेजें", noRemind: "आज कोई रिमाइंडर बाकी नहीं।",
    sortHigh: "ज़्यादा खरीद", sortAway: "कब से नहीं आए", searchCust: "नाम या मोबाइल खोजें",
    jamaHistory: "उधार जमा इतिहास", noJamaHistory: "अभी कोई जमा एंट्री नहीं हुई।", sendReceipt: "रसीद भेजें",
    jamaBtn: "उधार जमा करें", remindDueBtn: "उधार रिमाइंडर भेजें", payMode: "भुगतान माध्यम", noteOpt: "नोट (वैकल्पिक)",
    offersTitle: "ग्राहक ऑफर", offersSub: "जो ग्राहक दोबारा नहीं आए, उन्हें ऑफर भेजें",
    sendOffer: "ऑफर भेजें", noInactive: "इस समय सीमा में कोई निष्क्रिय ग्राहक नहीं मिला।",
    dateFilter: "तारीख फ़िल्टर", saleType: "बिक्री प्रकार",
    tabOverview: "सारांश", tabTop: "ज़्यादा बिके", tabLow: "कम बिके", tabZero: "बिना बिके (0)", tabBest: "बेस्ट ग्राहक", tabUdhaar: "उधारी वाले", tabFilter: "सामान/ग्राहक फ़िल्टर",
    zeroEmpty: "बढ़िया! इस अवधि में सभी सामान बिके हैं।", zeroSummaryPrefix: "सामान की इस अवधि में एक भी बिक्री नहीं हुई। फंसा स्टॉक मूल्य:",
    changeStatus: "स्थिति", trialLeft: "दिन फ्री बाकी", expired: "प्लान समाप्त", paidActive: "प्रो सक्रिय",
    adminPanel: "एडमिन पैनल", logout: "लॉगआउट", back: "वापस", save: "सेव करें", cancel: "रद्द करें", close: "बंद करें",
    viewBtn: "देखें", walkIn: "वॉक-इन ग्राहक", billsWord: "बिल", billWord: "बिल",
    waBillGreet: (n, s) => `नमस्ते ${n || "ग्राहक"} जी, ${s} से आपने लिया -`,
    waBillBye: "धन्यवाद, फिर आइएगा!",
    waRemind: (n, s, a) => `नमस्ते ${n} जी, ${s} में आपका ${a} उधार बाकी है। कृपया जमा कर दें। धन्यवाद!`,
    waReceipt: (n, s, amt, mode, bal) => `नमस्ते ${n} जी, ${s} में आपके ${amt} (${mode}) उधार जमा हो गए हैं। बाकी उधार: ${bal}। धन्यवाद!`,
    waOffer: (n, s, msg) => `नमस्ते ${n} जी! ${s} में आपका इंतज़ार है।\n\n🎁 ${msg}\n\nधन्यवाद!`,
  },
  en: {
    navHome: "Home", navItems: "Items", navSale: "Sale", navCustomers: "Customers", navOffers: "Offers", navReport: "Report",
    setup: "Setup", todaySale: "Today's Sale", todayProfit: "Today's Profit", todayCust: "Today's Customers",
    lowStock: "Low Stock", lowStockAlert: "items running low on stock", newSale: "NEW SALE",
    todayList: "Today's Sales", noSaleToday: "No sales recorded today.", noSaleSub: "Tap the green button above to create your first bill.",
    addItem: "+ Add Item", restockBtn: "Restock", deadStockBtn: "Dead Stock",
    gridView: "Grid View", listView: "List View", holdToReorder: "Tap & hold any item to drag and reorder",
    lowOnly: "Low Stock Only", showAll: "All Items",
    searchItems: "Search item or category...", allCats: "All", editItem: "Edit", deleteItem: "Delete Item",
    addStock: "+ Stock", scrap: "Scrap", cancelBill: "Cancel", cancelBillTitle: "Cancel this Bill?",
    cancelBillDesc: "This bill will be removed, sold stock will be restored, and customer balance will be updated.",
    confirmCancel: "Yes, Cancel Bill", deleteItemConfirm: "Yes, Delete Item",
    bill: "Bill", clearAll: "Clear All", emptyCart: "Tap any item above to add it to the bill.",
    grandTotal: "Grand Total", saveBill: "SAVE BILL", waBill: "SEND BILL ON WHATSAPP",
    paidNow: "Amount Paid Now", autoUdhaar: "Remaining goes to Credit (Udhaar)", fullPaid: "Full Paid ✅",
    custDetails: "Customer Details", custName: "Customer name", custMobile: "Mobile number (10 digits)",
    reminders: "Credit reminder every", remindBtn: "Send WhatsApp", noRemind: "No reminders due today.",
    sortHigh: "Top Buyers", sortAway: "Most Inactive", searchCust: "Search name or mobile",
    jamaHistory: "Credit Payment History", noJamaHistory: "No credit payments recorded yet.", sendReceipt: "Send Receipt",
    jamaBtn: "Record Payment", remindDueBtn: "Send Reminder", payMode: "Payment Mode", noteOpt: "Note (optional)",
    offersTitle: "Win-Back Offers", offersSub: "Send offers to customers who haven't visited recently",
    sendOffer: "Send Offer", noInactive: "No inactive customers found for this filter.",
    dateFilter: "Date Filter", saleType: "Sale Type",
    tabOverview: "Overview", tabTop: "Best Sellers", tabLow: "Slow Moving", tabZero: "Zero Sale (0)", tabBest: "Best Buyers", tabUdhaar: "Credit Due", tabFilter: "Item/Cust Filter",
    zeroEmpty: "Great! Every item had at least one sale in this period.", zeroSummaryPrefix: "items had zero sales in this period. Stuck Stock Value:",
    changeStatus: "Status", trialLeft: "days free left", expired: "Plan Expired", paidActive: "Pro Active",
    adminPanel: "Admin Panel", logout: "Logout", back: "Back", save: "Save", cancel: "Cancel", close: "Close",
    viewBtn: "View", walkIn: "Walk-in Customer", billsWord: "bills", billWord: "bill",
    waBillGreet: (n, s) => `Hello ${n || "Customer"}, thank you for shopping at ${s} -`,
    waBillBye: "Thank you, visit again!",
    waRemind: (n, s, a) => `Hello ${n}, your credit balance of ${a} is pending at ${s}. Please settle at your convenience. Thank you!`,
    waReceipt: (n, s, amt, mode, bal) => `Hello ${n}, received ${amt} (${mode}) towards your credit at ${s}. Remaining balance: ${bal}. Thank you!`,
    waOffer: (n, s, msg) => `Hello ${n}! We miss you at ${s}.\n\n🎁 ${msg}\n\nThank you!`,
  },
};

const EMPTY = { items: SEED, sales: [], customers: [], deadStock: [], udhaarPayments: [] };
const safePrefix = sid => `ds_${(sid || "demo").toLowerCase().replace(/[^a-z0-9_-]/g, "_")}_`;

const loadForAccount = (sid) => {
  const p = safePrefix(sid);
  const result = {};
  for (const [k, def] of Object.entries(EMPTY)) {
    try {
      const scoped = localStorage.getItem(p + k);
      if (scoped !== null) {
        result[k] = JSON.parse(scoped) || def;
      } else if (sid === "demo") {
        const legacy = localStorage.getItem("ds_" + k);
        result[k] = legacy ? (JSON.parse(legacy) || def) : def;
      } else {
        result[k] = def;
      }
    } catch {
      result[k] = def;
    }
  }
  return result;
};

const loadShopForAccount = (sid, accName) => {
  const p = safePrefix(sid);
  try {
    const scoped = localStorage.getItem(p + "shop");
    if (scoped) {
      const parsed = JSON.parse(scoped);
      if (parsed && typeof parsed === "object") return { ...DEFAULT_SHOP, ...parsed };
    }
    if (sid === "demo") {
      const legacy = JSON.parse(localStorage.getItem("ds_shop"));
      if (legacy && typeof legacy === "object") return { ...DEFAULT_SHOP, ...legacy };
    }
  } catch {}
  return accName ? { ...DEFAULT_SHOP, name: accName, subtitle: accName } : DEFAULT_SHOP;
};

const loadQrForAccount = (sid) => {
  const p = safePrefix(sid);
  try {
    const scoped = localStorage.getItem(p + "qr");
    if (scoped !== null) return scoped;
    if (sid === "demo") return localStorage.getItem("ds_qr") || "";
  } catch {}
  return "";
};

const addDaysIso = (days, fromIso) => {
  const d = fromIso ? new Date(fromIso) : new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

const DEFAULT_ACCOUNTS = [
  { id: "admin", pass: "admin123", shopName: "Admin Master", role: "admin", plan: "paid", trialStart: new Date().toISOString(), paidUntil: addDaysIso(3650), phone: "", active: true },
  { id: "demo", pass: "1234", shopName: "Ramesh Kirana Store", role: "user", plan: "trial", trialStart: new Date().toISOString(), paidUntil: null, phone: "", active: true },
];

const loadAccounts = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("ds_accounts"));
    return Array.isArray(saved) && saved.length ? saved : DEFAULT_ACCOUNTS;
  } catch { return DEFAULT_ACCOUNTS; }
};

const loadSession = () => {
  try { return localStorage.getItem("ds_session") || "demo"; } catch { return "demo"; }
};

const round = n => Math.round(n * 100) / 100;
const rs = n => "₹" + round(n).toLocaleString("en-IN");
const day = d => new Date(d).toLocaleDateString("en-CA");
const fromDay = s => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};
const shiftDay = (base, n) => {
  const d = typeof base === "string" ? fromDay(base) : new Date(base);
  d.setDate(d.getDate() + n);
  return day(d);
};
const nice = d => (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? fromDay(d) : new Date(d))
  .toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const qtyText = l => l.qty + (l.unit === "kg" ? "kg" : l.unit === "litre" ? "L" : ` ${l.unit || ""}`.trimEnd());
const daysAgo = d => Math.round((fromDay(day(new Date())) - fromDay(day(d))) / 864e5);
const visitGap = sales => {
  const d = [...new Set(sales.map(x => day(x.date)))].sort();
  return d.length > 1 ? Math.round((fromDay(d[d.length - 1]) - fromDay(d[0])) / 864e5 / (d.length - 1)) : null;
};

// Helper to get exact udhaar & paid amounts (supports both legacy bills & new partial-payment bills)
const getSaleUdhaar = s => (typeof s.udhaarAmount === "number" ? s.udhaarAmount : (s.paymentType === "Udhaar" ? s.grandTotal : 0));
const getSalePaid = s => (typeof s.paidAmount === "number" ? s.paidAmount : (s.paymentType === "Udhaar" ? 0 : s.grandTotal));

const DATE_PRESETS = [
  ["today", "Aaj"],
  ["yesterday", "Kal (Bita)"],
  ["tomorrow", "Kal (Aane)"],
  ["week", "Is Hafte"],
  ["month", "Is Mahine"],
  ["custom", "Custom Date"],
];

const SALE_FILTERS = [
  ["all", "Total Sale"],
  ["udhaar", "Udhaar Sale"],
  ["paid", "Cash / UPI"],
];

const OFFER_TEMPLATES = [
  "Aaj ki khaas deal: ₹500 ki kharid par ₹50 ki chhoot! Jaldi aayein.",
  "Special Offer: Sabhi ration items par 5% discount sirf is hafte!",
  "Free Home Delivery ₹300+ ke order par. WhatsApp par list bhejein!",
];

function getDateRange(preset, customFrom, customTo) {
  const now = new Date();
  const todayStr = day(now);
  if (preset === "today") return [todayStr, todayStr];
  if (preset === "yesterday") { const y = shiftDay(todayStr, -1); return [y, y]; }
  if (preset === "tomorrow") { const t = shiftDay(todayStr, 1); return [t, t]; }
  if (preset === "week") {
    const dow = (now.getDay() + 6) % 7;
    return [shiftDay(todayStr, -dow), shiftDay(todayStr, 6 - dow)];
  }
  if (preset === "month") {
    const start = day(new Date(now.getFullYear(), now.getMonth(), 1));
    const end = day(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    return [start, end];
  }
  const f = customFrom || todayStr;
  const t = customTo || f;
  return f <= t ? [f, t] : [t, f];
}

function getSubStatus(acc) {
  if (!acc) return { ok: false, label: "Expired", daysLeft: 0, mode: "expired" };
  if (acc.role === "admin") return { ok: true, label: "Admin", daysLeft: 999, mode: "admin" };
  if (!acc.active) return { ok: false, label: "Blocked", daysLeft: 0, mode: "blocked" };
  const now = Date.now();
  if (acc.plan === "paid" && acc.paidUntil) {
    const left = Math.ceil((new Date(acc.paidUntil) - now) / 864e5);
    return left > 0 ? { ok: true, label: `Pro (${left}d)`, daysLeft: left, mode: "paid" } : { ok: false, label: "Expired", daysLeft: 0, mode: "expired" };
  }
  const start = acc.trialStart ? new Date(acc.trialStart).getTime() : now;
  const trialEnd = start + 7 * 864e5;
  const left = Math.ceil((trialEnd - now) / 864e5);
  return left > 0 ? { ok: true, label: `Free ${left}d`, daysLeft: left, mode: "trial" } : { ok: false, label: "Expired", daysLeft: 0, mode: "expired" };
}

const box = "bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3.5";
const field = "w-full min-h-[48px] rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none bg-slate-50/70 focus:bg-white px-3 text-base font-medium transition-colors";
const btn = "min-h-[48px] rounded-xl font-bold text-sm px-3 active:scale-[0.98] transition-all cursor-pointer";
const chip = "min-h-[40px] rounded-xl font-bold text-xs px-2.5 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap";
const green = btn + " bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 hover:brightness-105";
const orange = btn + " bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 hover:brightness-105";

const qrIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="inline w-4 h-4 mr-1 align-text-bottom">
    <path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h3v3h-3zm5 0h3v3h-3zm-5 5h3v3h-3zm5 0h3v3h-3z" />
  </svg>
);

export default function App() {
  const [accounts, setAccounts] = useState(loadAccounts);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== "undefined" ? navigator.onLine : true));
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const triggerInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res?.outcome === "accepted") setToast("App phone par install ho raha hai ✅");
    setInstallPrompt(null);
  };


  const [sessionId, setSessionId] = useState(loadSession);
  const [db, setDb] = useState(() => loadForAccount(loadSession()));
  const [shop, setShop] = useState(() => {
    const sid = loadSession();
    const acc = loadAccounts().find(a => a.id === sid);
    return loadShopForAccount(sid, acc?.shopName);
  });
  const [qr, setQr] = useState(() => loadQrForAccount(loadSession()));
  const [lang, setLang] = useState(() => { try { return localStorage.getItem("ds_lang") || "hinglish"; } catch { return "hinglish"; } });
  const [showLogin, setShowLogin] = useState(false);
  const [loginForm, setLoginForm] = useState({ id: "", pass: "", shopName: "", mode: "login" });
  const [activationCode, setActivationCode] = useState("");
  const [newAcc, setNewAcc] = useState({ id: "", pass: "", shopName: "", phone: "" });

  const [tab, setTab] = useState("home");
  const [cart, setCart] = useState([]);
  const [cust, setCust] = useState({ name: "", mobile: "" });
  const [pay, setPay] = useState("Cash");
  const [paidInput, setPaidInput] = useState("");
  const [paidEdited, setPaidEdited] = useState(false);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [query, setQuery] = useState("");
  const [itemQuery, setItemQuery] = useState("");
  const [itemCat, setItemCat] = useState("All");
  const [openId, setOpenId] = useState(null);
  const [refill, setRefill] = useState({});
  const [bigQr, setBigQr] = useState(false);
  const [freq, setFreq] = useState(() => { try { return localStorage.getItem("ds_remindDays") || "7"; } catch { return "7"; } });
  const [sortBy, setSortBy] = useState("kharid");

  const [viewMode, setViewMode] = useState(() => { try { return localStorage.getItem("ds_viewMode") || "grid"; } catch { return "grid"; } });
  const [lowOnly, setLowOnly] = useState(false);

  // Tap-and-Hold Drag-to-Reorder state
  const [dragId, setDragId] = useState(null);
  const holdTimerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragMovedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const [repRange, setRepRange] = useState("month");
  const [repFrom, setRepFrom] = useState(() => day(new Date()));
  const [repTo, setRepTo] = useState(() => day(new Date()));
  const [repType, setRepType] = useState("all");
  const [repTab, setRepTab] = useState("overview");
  const [filterItemId, setFilterItemId] = useState("");
  const [filterCustId, setFilterCustId] = useState("");

  const [offerDays, setOfferDays] = useState(15);
  const [offerMsg, setOfferMsg] = useState(OFFER_TEMPLATES[0]);

  // Step 3: Supabase Cloud Auth & Offline-First Auto-Sync state
  const [cloudUser, setCloudUser] = useState(null);
  const [cloudProfile, setCloudProfile] = useState(null);
  const [cloudProfilesList, setCloudProfilesList] = useState([]);
  const [cloudLoading, setCloudLoading] = useState(isCloudEnabled);
  const [syncState, setSyncState] = useState("idle"); // idle | syncing | synced | error
  const cloudReadyRef = useRef(false);
  const syncTimerRef = useRef(null);

  const mapCloudProfile = (p) => p ? ({
    id: p.id,
    email: p.email || "",
    shopName: p.shop_name || "Apni Dukaan",
    phone: p.phone || "",
    role: p.role || "user",
    plan: p.plan || "trial",
    trialStart: p.trial_start,
    paidUntil: p.paid_until,
    active: p.active !== false,
  }) : null;

  const loadCloudBundle = async (user) => {
    if (!supabase || !user) return;
    setCloudLoading(true);
    cloudReadyRef.current = false;
    try {
      const [{ data: prof }, { data: sdata }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("shop_data").select("*").eq("user_id", user.id).maybeSingle(),
      ]);
      const mapped = mapCloudProfile(prof || { id: user.id, email: user.email, shop_name: user.user_metadata?.shop_name || "Apni Dukaan", role: "user", plan: "trial", trial_start: new Date().toISOString(), active: true });
      setCloudProfile(mapped);
      setSessionId(user.id);

      const hasCloudDb = sdata?.db && Array.isArray(sdata.db.items) && sdata.db.items.length > 0;
      if (hasCloudDb) {
        setDb({
          items: sdata.db.items,
          sales: Array.isArray(sdata.db.sales) ? sdata.db.sales : [],
          customers: Array.isArray(sdata.db.customers) ? sdata.db.customers : [],
          deadStock: Array.isArray(sdata.db.deadStock) ? sdata.db.deadStock : [],
          udhaarPayments: Array.isArray(sdata.db.udhaarPayments) ? sdata.db.udhaarPayments : [],
        });
      } else {
        setDb(loadForAccount(user.id));
      }
      if (sdata?.shop && typeof sdata.shop === "object" && sdata.shop.name) {
        setShop({ ...DEFAULT_SHOP, ...sdata.shop });
      } else {
        setShop(loadShopForAccount(user.id, mapped.shopName));
      }
      if (typeof sdata?.qr === "string" && sdata.qr) {
        setQr(sdata.qr);
      } else {
        setQr(loadQrForAccount(user.id));
      }
      setSyncState("synced");
      setTimeout(() => { cloudReadyRef.current = true; }, 300);
    } catch {
      setSyncState("error");
      cloudReadyRef.current = true;
    } finally {
      setCloudLoading(false);
    }
  };

  useEffect(() => {
    if (!isCloudEnabled || !supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const u = data?.session?.user || null;
      setCloudUser(u);
      if (u) loadCloudBundle(u);
      else setCloudLoading(false);
    }).catch(() => {
      if (alive) setCloudLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setCloudUser(u);
      if (u) {
        loadCloudBundle(u);
      } else {
        setCloudProfile(null);
        cloudReadyRef.current = false;
        setCloudLoading(false);
      }
    });
    return () => { alive = false; sub?.subscription?.unsubscribe(); };
  }, []);

  // Debounced auto-sync to Supabase whenever db, shop, or qr changes while online
  useEffect(() => {
    if (!isCloudEnabled || !supabase || !cloudUser || !cloudReadyRef.current || !isOnline) return;
    clearTimeout(syncTimerRef.current);
    setSyncState("syncing");
    syncTimerRef.current = setTimeout(async () => {
      try {
        const { error } = await supabase.from("shop_data").upsert({
          user_id: cloudUser.id,
          shop,
          db,
          qr,
          updated_at: new Date().toISOString(),
        });
        setSyncState(error ? "error" : "synced");
      } catch {
        setSyncState("error");
      }
    }, 1200);
    return () => clearTimeout(syncTimerRef.current);
  }, [db, shop, qr, isOnline, cloudUser]);

  const refreshCloudProfiles = async () => {
    if (!supabase || !cloudProfile || cloudProfile.role !== "admin") return;
    const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (Array.isArray(data)) setCloudProfilesList(data.map(mapCloudProfile));
  };

  useEffect(() => {
    if (isCloudEnabled && tab === "admin" && cloudProfile?.role === "admin") {
      refreshCloudProfiles();
    }
  }, [tab, cloudProfile]);

  const handleCloudLogout = async () => {
    if (isCloudEnabled && supabase) {
      await supabase.auth.signOut();
      setCloudUser(null);
      setCloudProfile(null);
      setModal(null);
      setShowLogin(true);
      setToast("Logout ho gaye ✅");
    } else {
      setModal(null);
      setShowLogin(true);
    }
  };


  const tx = T[lang] || T.hinglish;
  const currentAccount = isCloudEnabled ? cloudProfile : (accounts.find(a => a.id === sessionId) || null);
  const isAdmin = currentAccount?.role === "admin";
  const subStatus = getSubStatus(currentAccount);

  const total = sum(cart, c => round((+c.qty || 0) * (+c.price || 0)));

  // Keep paidInput auto-synced with total unless user manually edited it
  useEffect(() => {
    if (!paidEdited) {
      setPaidInput(total > 0 ? String(total) : "");
    }
  }, [total, paidEdited]);

  const switchAccountSession = (nextId, accObj) => {
    setSessionId(nextId);
    setDb(loadForAccount(nextId));
    setShop(loadShopForAccount(nextId, accObj?.shopName));
    setQr(loadQrForAccount(nextId));
    setCart([]);
    setCust({ name: "", mobile: "" });
    setPaidInput("");
    setPaidEdited(false);
    setOpenId(null);
    setTab("home");
  };

  useEffect(() => {
    if (!sessionId) return;
    const p = safePrefix(sessionId);
    try {
      Object.entries(db).forEach(([k, v]) => localStorage.setItem(p + k, JSON.stringify(v)));
    } catch {
      setToast("Storage full! Purane photos hata kar backup lein");
    }
  }, [db, sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    try { localStorage.setItem(safePrefix(sessionId) + "shop", JSON.stringify(shop)); } catch {}
  }, [shop, sessionId]);

  useEffect(() => { try { localStorage.setItem("ds_lang", lang); } catch {} }, [lang]);
  useEffect(() => { try { localStorage.setItem("ds_viewMode", viewMode); } catch {} }, [viewMode]);
  useEffect(() => { try { localStorage.setItem("ds_accounts", JSON.stringify(accounts)); } catch {} }, [accounts]);
  useEffect(() => { try { if (sessionId) localStorage.setItem("ds_session", sessionId); else localStorage.removeItem("ds_session"); } catch {} }, [sessionId]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (tab === "admin" && !isAdmin) setTab("home");
  }, [tab, isAdmin]);

  // Global pointer move / up listeners during active Tap-and-Hold drag
  useEffect(() => {
    if (dragId === null) return;
    const onMove = (e) => {
      if (e.cancelable) e.preventDefault();
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const card = el && el.closest ? el.closest("[data-drag-item-id]") : null;
      if (!card) return;
      const targetId = Number(card.getAttribute("data-drag-item-id"));
      if (!targetId || targetId === dragId) return;
      setDb(prev => {
        const fromIdx = prev.items.findIndex(x => x.id === dragId);
        const toIdx = prev.items.findIndex(x => x.id === targetId);
        if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return prev;
        const next = [...prev.items];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        dragMovedRef.current = true;
        return { ...prev, items: next };
      });
    };
    const onEnd = () => {
      setDragId(null);
      if (dragMovedRef.current) {
        setToast("Item order update ho gaya ✅");
      }
      dragMovedRef.current = false;
      setTimeout(() => { suppressClickRef.current = false; }, 120);
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [dragId]);

  const startHoldDrag = (e, id) => {
    if (e.target.closest("button[data-no-drag='true']")) return;
    clearTimeout(holdTimerRef.current);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;
    holdTimerRef.current = setTimeout(() => {
      suppressClickRef.current = true;
      setDragId(id);
      try { if (navigator.vibrate) navigator.vibrate(25); } catch {}
    }, 320);
  };

  const checkHoldMove = (e) => {
    if (!holdTimerRef.current || dragId !== null) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    if (dx > 10 || dy > 10) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const cancelHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const categories = useMemo(() => {
    const set = new Set(BASE_CATEGORIES);
    db.items.forEach(i => { if (i.category) set.add(i.category); });
    return ["All", ...Array.from(set)];
  }, [db.items]);

  const lowLimit = Number(shop.lowThreshold) > 0 ? Number(shop.lowThreshold) : 20;
  const shopLabel = shop.subtitle || shop.name || DEFAULT_SHOP.subtitle;

  const renderIcon = (it, sizeClass = "text-3xl") => it?.image
    ? <img src={it.image} alt={it.name_hindi} className="w-full h-full object-cover" />
    : <span className={sizeClass}>{it?.icon || "📦"}</span>;

  const sendBill = s => {
    const sUdhaar = getSaleUdhaar(s);
    const sPaid = getSalePaid(s);
    const payLine = sPaid > 0 && sUdhaar > 0
      ? `Total: ${rs(s.grandTotal)}\nDiya (${s.paymentType}): ${rs(sPaid)} | Udhaar: ${rs(sUdhaar)}`
      : `Total: ${rs(s.grandTotal)} (${s.paymentType})`;
    const text = `${tx.waBillGreet(s.customerName, shopLabel)}\n` +
      s.items.map(l => `${qtyText(l)} ${l.name} - ${rs(l.total)}`).join("\n") +
      `\n${payLine}\n${tx.waBillBye}`;
    window.open(`https://wa.me/91${s.customerMobile}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const sendJamaReceipt = p => {
    if (!p.customerMobile) return setToast("Customer ka mobile number nahi hai");
    const text = tx.waReceipt(p.customerName, shopLabel, rs(p.amount), p.mode || "Cash", rs(p.balanceAfter));
    window.open(`https://wa.me/91${p.customerMobile}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const item = id => db.items.find(i => i.id === id);
  const go = t => { setTab(t); setOpenId(null); window.scrollTo(0, 0); };
  const open = (type, data = {}) => {
    setModal({ type, ...data });
    if (type === "setup") {
      setForm({
        shopName: shop.name,
        shopSubtitle: shop.subtitle,
        shopPhone: shop.phone || "",
        lowThreshold: String(lowLimit),
        supportPhone: shop.supportPhone || "9876543210",
      });
    } else if (type === "new") {
      setForm({ unit: "kg", customUnit: "", category: "Ration", icon: "📦", autoIcon: true, image: "", reason: "Expired" });
    } else if (type === "edit" && data.item) {
      const it = data.item;
      const isStdUnit = UOM_OPTIONS.includes(it.unit) && it.unit !== "custom";
      setForm({
        name: it.name_hindi,
        engName: it.name !== it.name_hindi ? it.name : "",
        price: String(it.price),
        cost: String(it.costPrice),
        stock: String(it.stock),
        unit: isStdUnit ? it.unit : "custom",
        customUnit: isStdUnit ? "" : it.unit,
        category: it.category || "Other",
        icon: it.icon || "📦",
        autoIcon: false,
        image: it.image || "",
        confirmDelete: false,
      });
    } else if (type === "jama") {
      setForm({ qty: "", mode: "Cash", note: "" });
    } else {
      setForm({ unit: "kg", icon: "📦", reason: "Expired" });
    }
  };

  const input = (key, label, numeric) => (
    <input className={field} placeholder={label} inputMode={numeric ? "decimal" : "text"} value={form[key] || ""}
      onChange={e => setForm({ ...form, [key]: e.target.value })} />
  );

  const exportBackup = () => {
    try {
      const payload = { version: 3, exportedAt: new Date().toISOString(), accountId: sessionId, shop, db, freq, qr, lang };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `apni-dukaan-${sessionId}-backup-${day(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToast("Backup file download ho gayi ✅");
    } catch { setToast("Backup download nahi ho paya"); }
  };

  const importBackup = e => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const nextDb = parsed?.db;
        if (!nextDb || !Array.isArray(nextDb.items) || !Array.isArray(nextDb.sales) || !Array.isArray(nextDb.customers)) {
          return setToast("Ye sahi backup file nahi hai");
        }
        setDb({
          items: nextDb.items,
          sales: nextDb.sales,
          customers: nextDb.customers,
          deadStock: Array.isArray(nextDb.deadStock) ? nextDb.deadStock : [],
          udhaarPayments: Array.isArray(nextDb.udhaarPayments) ? nextDb.udhaarPayments : [],
        });
        if (parsed.shop && typeof parsed.shop === "object") setShop({ ...DEFAULT_SHOP, ...parsed.shop });
        if (typeof parsed.freq === "string") { setFreq(parsed.freq); try { localStorage.setItem("ds_remindDays", parsed.freq); } catch {} }
        if (typeof parsed.qr === "string") { setQr(parsed.qr); try { localStorage.setItem(safePrefix(sessionId) + "qr", parsed.qr); } catch {} }
        if (typeof parsed.lang === "string" && T[parsed.lang]) setLang(parsed.lang);
        setModal(null);
        setToast("Backup restore ho gaya ✅");
      } catch { setToast("Backup file padh nahi paye"); }
    };
    reader.onerror = () => setToast("File khul nahi paayi");
    reader.readAsText(file);
  };

  const handleLogin = async () => {
    const uid = loginForm.id.trim().toLowerCase();
    const pass = loginForm.pass.trim();
    if (!uid || !pass) return setToast(isCloudEnabled ? "Email aur Password daalo" : "User ID aur Password daalo");
    if (isCloudEnabled && supabase) {
      if (pass.length < 6) return setToast("Password kam se kam 6 characters ka daalo");
      setCloudLoading(true);
      try {
        if (loginForm.mode === "register") {
          const { data, error } = await supabase.auth.signUp({
            email: uid,
            password: pass,
            options: { data: { shop_name: loginForm.shopName.trim() || "Apni Dukaan", phone: "" } },
          });
          if (error) return setToast(error.message);
          if (data?.user) {
            setShowLogin(false);
            setToast("Account ban gaya! 7 Din Free Trial start 🎉");
          }
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email: uid, password: pass });
          if (error) return setToast("Email ya Password galat hai");
          setShowLogin(false);
          setToast("Cloud Login Successful ✅");
        }
      } finally {
        setCloudLoading(false);
      }
      return;
    }
    if (loginForm.mode === "register") {
      if (accounts.some(a => a.id.toLowerCase() === uid)) return setToast("Ye User ID pehle se hai");
      const acc = {
        id: uid,
        pass,
        shopName: loginForm.shopName.trim() || uid,
        role: "user",
        plan: "trial",
        trialStart: new Date().toISOString(),
        paidUntil: null,
        phone: "",
        active: true,
      };
      setAccounts([acc, ...accounts]);
      switchAccountSession(uid, acc);
      setShowLogin(false);
      setToast("7 Din Free Trial start ho gaya 🎉");
      return;
    }
    const found = accounts.find(a => a.id.toLowerCase() === uid && a.pass === pass);
    if (!found) return setToast("User ID ya Password galat hai");
    if (!found.active && found.role !== "admin") return setToast("Ye account block hai. Admin se sampark karein");
    switchAccountSession(found.id, found);
    setShowLogin(false);
    setToast(`Welcome ${found.shopName} ✅`);
  };

  const activateProCode = () => {
    if (isCloudEnabled) {
      return setToast("Cloud plan WhatsApp payment ke baad Admin activate karega");
    }
    const code = activationCode.trim().toUpperCase();
    if (code === "PRO499" || code === "APNI499") {
      setAccounts(accounts.map(a => a.id === sessionId ? { ...a, plan: "paid", paidUntil: addDaysIso(30), active: true } : a));
      setActivationCode("");
      setToast("₹499 Pro Plan 30 din ke liye activate ho gaya 🎉");
    } else {
      setToast("Galat code. Support se valid activation code lein");
    }
  };

  const today = day(new Date()), month = today.slice(0, 7);
  const todaySales = db.sales.filter(s => day(s.date) === today);
  const monthSales = db.sales.filter(s => day(s.date).startsWith(month));
  const monthDead = db.deadStock.filter(d => day(d.date).startsWith(month));
  const deadLoss = sum(monthDead, d => d.loss);
  const lowItems = db.items.filter(i => i.stock <= lowLimit);
  const low = lowItems.length;

  const every = +freq >= 1 ? +freq : 7;
  const changeFreq = v => {
    setFreq(v);
    try { localStorage.setItem("ds_remindDays", v); } catch { setToast("Setting save nahi hui"); }
  };
  const udhaarFrom = c => c.lastReminder || c.udhaarSince ||
    db.sales.filter(x => x.customerId === c.id && getSaleUdhaar(x) > 0).slice(-1)[0]?.date || c.lastVisit;
  const due = db.customers.filter(c => c.totalUdhaar > 0 && c.mobile && daysAgo(udhaarFrom(c)) >= every);
  const remind = c => {
    const text = tx.waRemind(c.name, shopLabel, rs(c.totalUdhaar));
    window.open(`https://wa.me/91${c.mobile}?text=${encodeURIComponent(text)}`, "_blank");
    setDb({ ...db, customers: db.customers.map(x => x.id === c.id ? { ...x, lastReminder: new Date().toISOString() } : x) });
  };
  const monthBuy = id => sum(monthSales.filter(x => x.customerId === id), x => x.grandTotal);
  const visitInfo = c => {
    const gap = visitGap(db.sales.filter(x => x.customerId === c.id)), away = daysAgo(c.lastVisit);
    return <div className="mt-1.5 space-y-0.5 text-xs text-slate-600">
      <div className="font-bold text-emerald-700">{lang === "en" ? "This month:" : lang === "hi" ? "इस महीने की खरीद:" : "Is mahine ki kharid:"} {rs(monthBuy(c.id))}</div>
      <div>{gap ? (lang === "en" ? `Visits approx every ${gap} days` : lang === "hi" ? `लगभग हर ${gap} दिन में आते हैं` : `Lagbhag har ${gap} din me aate hain`) : (lang === "en" ? "Not enough visits yet" : "Dobara aane ka hisaab abhi nahi")}</div>
      <div className={away >= 15 ? "font-bold text-rose-600" : ""}>{away ? (lang === "en" ? `Last visited ${away} days ago` : `${away} din se nahi aaye`) : (lang === "en" ? "Visited today" : "Aaj aaye the")}</div>
    </div>;
  };

  const add = it => {
    const line = cart.find(c => c.id === it.id);
    const qty = line ? +line.qty + 1 : Math.min(1, it.stock);
    if (it.stock <= 0 || qty > it.stock) return setToast(`${it.name_hindi}: stock khatam`);
    setCart(line ? cart.map(c => c.id === it.id ? { ...c, qty } : c) : [...cart, { id: it.id, qty, price: it.price }]);
    setPaidEdited(false);
    setToast(`${it.name_hindi} bill me juda`);
  };
  const edit = (id, key, val) => {
    setCart(cart.map(c => c.id === id ? { ...c, [key]: val } : c));
    setPaidEdited(false);
  };

  const changeBillStatus = (saleId, nextPay) => {
    const target = db.sales.find(s => s.id === saleId);
    if (!target) return;
    if (nextPay === "Udhaar" && !target.customerId) {
      return setToast("Is bill me customer naam/mobile nahi hai, isliye Udhaar nahi ho sakta");
    }
    const prevUdhaarAmt = getSaleUdhaar(target);
    const nextUdhaarAmt = nextPay === "Udhaar" ? target.grandTotal : 0;
    const nextPaidAmt = nextPay === "Udhaar" ? 0 : target.grandTotal;
    if (target.paymentType === nextPay && prevUdhaarAmt === nextUdhaarAmt) return;

    const nextSales = db.sales.map(s => s.id === saleId ? { ...s, paymentType: nextPay, paidAmount: nextPaidAmt, udhaarAmount: nextUdhaarAmt } : s);
    let nextCustomers = db.customers;
    const delta = round(nextUdhaarAmt - prevUdhaarAmt);
    if (target.customerId && delta !== 0) {
      nextCustomers = db.customers.map(c => {
        if (c.id !== target.customerId) return c;
        const updatedUdhaar = Math.max(0, round((c.totalUdhaar || 0) + delta));
        return {
          ...c,
          totalUdhaar: updatedUdhaar,
          ...(delta > 0 && !(c.totalUdhaar > 0) && { udhaarSince: target.date, lastReminder: null }),
        };
      });
    }
    setDb({ ...db, sales: nextSales, customers: nextCustomers });
    setToast(`Bill status badal kar "${nextPay}" ho gaya ✅`);
  };

  const cancelSale = (sale) => {
    const qtyBack = {};
    sale.items.forEach(l => {
      qtyBack[l.item_id] = round((qtyBack[l.item_id] || 0) + (+l.quantity || +l.qty || 0));
    });
    const nextItems = db.items.map(i => qtyBack[i.id] ? { ...i, stock: round(i.stock + qtyBack[i.id]) } : i);
    const nextSales = db.sales.filter(s => s.id !== sale.id);
    const saleUdhaar = getSaleUdhaar(sale);
    const nextCustomers = sale.customerId
      ? db.customers.map(c => {
          if (c.id !== sale.customerId) return c;
          return {
            ...c,
            totalPurchase: Math.max(0, round((c.totalPurchase || 0) - sale.grandTotal)),
            totalUdhaar: saleUdhaar > 0 ? Math.max(0, round((c.totalUdhaar || 0) - saleUdhaar)) : c.totalUdhaar,
            visitCount: Math.max(0, (c.visitCount || 1) - 1),
          };
        })
      : db.customers;
    setDb({ ...db, items: nextItems, sales: nextSales, customers: nextCustomers });
    setModal(null);
    setToast("Bill cancel ho gaya, stock wapas jud gaya ✅");
  };

  // Compute live split payment values for Sale screen
  const rawPaid = pay === "Udhaar" ? 0 : (paidInput === "" ? total : Math.max(0, +paidInput || 0));
  const effectivePaid = Math.min(total, round(rawPaid));
  const effectiveUdhaar = pay === "Udhaar" ? total : Math.max(0, round(total - effectivePaid));

  const save = whatsapp => {
    const name = cust.name.trim(), mobile = cust.mobile;
    if (!cart.length) return setToast("Pehle item jodo");
    for (const c of cart) {
      const it = item(c.id);
      if (!it) return setToast("Cart me koi item delete ho gaya hai");
      if (!(+c.qty > 0) || !(+c.price > 0)) return setToast(`${it.name_hindi}: quantity aur price sahi daalo`);
      if (+c.qty > it.stock) return setToast(`${it.name_hindi}: sirf ${it.stock} bacha hai`);
    }
    if (pay !== "Udhaar" && paidInput !== "" && (+paidInput < 0 || +paidInput > total)) {
      return setToast(`Diya hua amount ₹0 se ${rs(total)} ke beech hona chahiye`);
    }
    const finalPaid = effectivePaid;
    const finalUdhaar = effectiveUdhaar;
    const finalPayType = finalPaid === 0 && finalUdhaar > 0 ? "Udhaar" : pay;

    if (mobile && mobile.length !== 10) return setToast("Mobile number 10 digit ka daalo");
    if (whatsapp && !mobile) return setToast("WhatsApp ke liye mobile number daalo");
    if (finalUdhaar > 0 && (!name || !mobile)) return setToast("Udhaar ke liye customer ka naam aur mobile zaroori hai");

    const id = Date.now(), date = new Date().toISOString();
    const items = cart.map(c => {
      const it = item(c.id);
      return { item_id: c.id, name: it.name_hindi, unit: it.unit, quantity: +c.qty, qty: +c.qty, price: +c.price, total: round(c.qty * c.price), cost: it.costPrice };
    });
    const old = db.customers.find(x => mobile ? x.mobile === mobile : name && !x.mobile && x.name.toLowerCase() === name.toLowerCase());
    const customer = (old || name || mobile) && {
      ...old,
      ...(finalUdhaar > 0 && !(old?.totalUdhaar > 0) && { udhaarSince: date, lastReminder: null }),
      id: old?.id || id, name: name || old?.name || mobile, mobile,
      totalPurchase: round((old?.totalPurchase || 0) + total),
      totalUdhaar: round((old?.totalUdhaar || 0) + finalUdhaar),
      visitCount: (old?.visitCount || 0) + 1, lastVisit: date,
    };
    const sale = {
      id, date, customerId: customer?.id, customerName: customer?.name || "", customerMobile: mobile, items,
      grandTotal: total, paidAmount: finalPaid, udhaarAmount: finalUdhaar,
      profit: round(sum(items, l => l.total - l.cost * l.quantity)), paymentType: finalPayType,
    };
    if (whatsapp) sendBill(sale);
    setDb({
      ...db,
      items: db.items.map(i => { const l = cart.find(c => c.id === i.id); return l ? { ...i, stock: round(i.stock - l.qty) } : i; }),
      sales: [sale, ...db.sales],
      customers: customer ? [customer, ...db.customers.filter(x => x.id !== customer.id)] : db.customers,
    });
    setCart([]); setCust({ name: "", mobile: "" }); setPay("Cash"); setPaidInput(""); setPaidEdited(false); go("home");
    setToast(finalPaid > 0 && finalUdhaar > 0
      ? `Bill save: ${rs(finalPaid)} ${finalPayType} + ${rs(finalUdhaar)} Udhaar ✅`
      : `Bill save ho gaya: ${rs(total)}`);
  };

  const deleteItemConfirmed = (targetItem) => {
    setDb({ ...db, items: db.items.filter(i => i.id !== targetItem.id) });
    setCart(cart.filter(c => c.id !== targetItem.id));
    setModal(null);
    setToast(`${targetItem.name_hindi} delete ho gaya 🗑️`);
  };

  const submit = () => {
    const { type } = modal, n = +form.qty;
    if (type === "setup") {
      const nextName = (form.shopName || "").trim();
      const nextSub = (form.shopSubtitle || "").trim();
      const nextPhone = (form.shopPhone || "").replace(/\D/g, "").slice(0, 10);
      const nextLow = Math.max(1, parseInt(form.lowThreshold || "20", 10) || 20);
      const nextSupport = (form.supportPhone || "").replace(/\D/g, "").slice(0, 10);
      if (!nextName) return setToast("Dukaan ka naam daalo");
      if (nextPhone && nextPhone.length !== 10) return setToast("Mobile number 10 digit ka daalo");
      setShop({ name: nextName, subtitle: nextSub || nextName, phone: nextPhone, lowThreshold: nextLow, supportPhone: nextSupport || "9876543210" });
      setModal(null);
      return setToast("Dukaan ki jaankari save ho gayi ✅");
    }
    if (type === "new" || type === "edit") {
      const name = (form.name || "").trim();
      const engName = (form.engName || "").trim() || name;
      const unit = form.unit === "custom" ? (form.customUnit || "").trim() : form.unit;
      const category = (form.category || "Other").trim() || "Other";
      const price = +form.price, costPrice = +form.cost, stock = +form.stock;
      const icon = form.icon?.trim() || suggestIcon(name);
      if (!name || !unit || !(price > 0) || !(costPrice > 0) || !(stock >= 0)) return setToast("Saari jaankari aur UOM sahi bharo");
      if (type === "new") {
        setDb({ ...db, items: [...db.items, { id: Date.now(), name: engName, name_hindi: name, price, costPrice, stock, unit, icon, image: form.image || "", category }] });
      } else {
        const id = modal.item.id;
        setDb({
          ...db,
          items: db.items.map(i => i.id === id ? { ...i, name: engName, name_hindi: name, price, costPrice, stock, unit, icon, image: form.image || "", category } : i),
        });
        setCart(cart.map(c => c.id === id ? { ...c, price } : c));
      }
      setModal(null);
      return setToast(type === "new" ? "Naya item jud gaya ✅" : "Item update ho gaya ✅");
    } else {
      if (!(n > 0)) return setToast("Sahi number daalo");
      if (type === "jama") {
        if (n > modal.customer.totalUdhaar) return setToast("Udhaar se zyada hai");
        const balanceAfter = round(modal.customer.totalUdhaar - n);
        const paymentEntry = {
          id: Date.now(),
          customerId: modal.customer.id,
          customerName: modal.customer.name,
          customerMobile: modal.customer.mobile || "",
          amount: round(n),
          mode: form.mode || "Cash",
          note: (form.note || "").trim(),
          date: new Date().toISOString(),
          balanceAfter,
        };
        setDb({
          ...db,
          customers: db.customers.map(c => c.id === modal.customer.id ? { ...c, totalUdhaar: balanceAfter } : c),
          udhaarPayments: [paymentEntry, ...(db.udhaarPayments || [])],
        });
        setModal(null);
        return setToast(`${rs(n)} jama ho gaye! Bacha udhaar: ${rs(balanceAfter)} ✅`);
      } else {
        const it = modal.item;
        if (type === "scrap" && n > it.stock) return setToast("Itna stock nahi hai");
        setDb({ ...db,
          items: db.items.map(i => i.id === it.id ? { ...i, stock: round(i.stock + (type === "scrap" ? -n : n)) } : i),
          deadStock: type === "scrap" ? [{ id: Date.now(), itemId: it.id, quantity: n, loss: round(n * it.costPrice), reason: form.reason, date: new Date().toISOString() }, ...db.deadStock] : db.deadStock,
        });
      }
    }
    setModal(null); setToast("Ho gaya ✅");
  };

  const pick = id => {
    const it = item(+id);
    setRefill(it ? { id: it.id, qty: "", cost: it.costPrice, price: it.price } : {});
  };
  const restock = () => {
    const it = item(refill.id), qty = Number(refill.qty || 0), costPrice = +refill.cost, price = +refill.price;
    if (!(qty >= 0) || !(costPrice > 0) || !(price > 0)) return setToast("Quantity aur price sahi daalo");
    setDb({ ...db, items: db.items.map(i => i.id === it.id ? { ...i, stock: round(i.stock + qty), costPrice, price } : i) });
    setCart(cart.map(c => c.id === it.id && +c.price === it.price ? { ...c, price } : c));
    setRefill({}); setToast(`${it.name_hindi} update ho gaya, stock: ${round(it.stock + qty)} ${it.unit}`);
  };

  const uploadQr = e => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 700 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = img.width * k; cv.height = img.height * k;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const data = cv.toDataURL("image/jpeg", 0.85);
      setQr(data); URL.revokeObjectURL(url);
      try { localStorage.setItem(safePrefix(sessionId) + "qr", data); setToast("QR lag gaya ✅"); } catch { setToast("QR save nahi hua"); }
    };
    img.onerror = () => { setToast("Ye photo nahi khuli"); URL.revokeObjectURL(url); };
    img.src = url;
  };

  const uploadItemPhoto = e => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 140 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, img.width * k); cv.height = Math.max(1, img.height * k);
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const data = cv.toDataURL("image/jpeg", 0.72);
      setForm(f => ({ ...f, image: data }));
      URL.revokeObjectURL(url);
      setToast("Photo add ho gayi ✅");
    };
    img.onerror = () => { setToast("Photo nahi khuli"); URL.revokeObjectURL(url); };
    img.src = url;
  };

  const ItemFilterBar = () => (
    <div className="space-y-2">
      <div className="relative">
        <input
          className={field + " !min-h-[42px] text-sm pr-9"}
          placeholder={`🔍 ${tx.searchItems}`}
          value={itemQuery}
          onChange={e => setItemQuery(e.target.value)}
        />
        {itemQuery && (
          <button aria-label="Clear search" onClick={() => setItemQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 font-bold text-sm px-1 cursor-pointer">✕</button>
        )}
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setItemCat(cat)}
            className={chip + " !min-h-[34px] " + (itemCat === cat ? "bg-emerald-600 text-white shadow-sm" : "bg-white border border-slate-200 text-slate-700")}
          >
            {cat === "All" ? tx.allCats : cat}
          </button>
        ))}
      </div>
    </div>
  );

  const Grid = ({ manage, onlyLow, mode = "grid" }) => {
    const q = itemQuery.trim().toLowerCase();
    const list = db.items.filter(i => {
      if (onlyLow && i.stock > lowLimit) return false;
      if (itemCat !== "All" && (i.category || "Other") !== itemCat) return false;
      if (q) {
        const hay = `${i.name_hindi} ${i.name} ${i.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!list.length) {
      return <p className={box + " text-center text-sm text-slate-500 py-6"}>
        {onlyLow ? "Koi low stock item nahi hai 🎉" : "Is search/category me koi item nahi mila."}
      </p>;
    }

    const dragProps = (it) => manage ? {
      "data-drag-item-id": it.id,
      onPointerDown: (e) => startHoldDrag(e, it.id),
      onPointerMove: checkHoldMove,
      onPointerUp: cancelHoldTimer,
      onPointerCancel: cancelHoldTimer,
      onContextMenu: (e) => e.preventDefault(),
      style: { touchAction: dragId === it.id ? "none" : "pan-y", userSelect: "none", WebkitUserSelect: "none" },
    } : {};

    const handleCardClick = (it) => {
      if (suppressClickRef.current || dragId !== null) return;
      add(it);
      if (manage) go("sale");
    };

    if (mode === "list") {
      return (
        <div className="space-y-2">
          {list.map(i => {
            const isDragging = dragId === i.id;
            return (
              <div
                key={i.id}
                {...dragProps(i)}
                className={"bg-white rounded-2xl border p-2.5 flex items-center gap-2.5 transition-all " + (isDragging ? "border-emerald-500 ring-2 ring-emerald-400 shadow-xl scale-[1.02] bg-emerald-50/40" : "border-slate-200/80 shadow-sm")}
              >
                <button onClick={() => handleCardClick(i)} className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                    {renderIcon(i, "text-2xl")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-slate-900 truncate">{i.name_hindi}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {i.name !== i.name_hindi ? `${i.name} • ` : ""}{i.category || "Other"}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-extrabold text-xs text-emerald-700 tabular-nums">{rs(i.price)}/{i.unit}</span>
                      <span className={"text-[10px] font-bold rounded-full py-0.5 px-1.5 " + (i.stock < Math.max(5, lowLimit / 2) ? "bg-rose-100 text-rose-700" : i.stock <= lowLimit ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800")}>
                        {i.stock} {i.unit}
                      </span>
                    </div>
                  </div>
                </button>
                {manage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button data-no-drag="true" onClick={() => open("stock", { item: i })} className="min-h-[34px] px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold cursor-pointer">{tx.addStock}</button>
                    <button data-no-drag="true" onClick={() => open("scrap", { item: i })} className="min-h-[34px] px-2 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 text-[10px] font-bold cursor-pointer">{tx.scrap}</button>
                    <button data-no-drag="true" onClick={() => open("edit", { item: i })} className="min-h-[34px] px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer">✏️</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-3 gap-2.5">
        {list.map(i => {
          const isDragging = dragId === i.id;
          return (
            <div
              key={i.id}
              {...dragProps(i)}
              className={"bg-white rounded-2xl border overflow-hidden flex flex-col transition-all " + (isDragging ? "border-emerald-500 ring-2 ring-emerald-400 shadow-xl scale-[1.04] bg-emerald-50/40" : "border-slate-200/80 shadow-sm hover:shadow-md")}
            >
              <button onClick={() => handleCardClick(i)} className="flex-1 p-2 text-center active:bg-emerald-50 transition-colors cursor-pointer">
                <div className="w-12 h-12 mx-auto mb-1 rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 flex items-center justify-center overflow-hidden shadow-inner">
                  {renderIcon(i, "text-3xl")}
                </div>
                <div className="font-bold text-xs text-slate-800 leading-tight truncate">{i.name_hindi}</div>
                {i.name !== i.name_hindi && <div className="text-[10px] text-slate-400 truncate">{i.name}</div>}
                <div className="font-extrabold text-xs text-emerald-700 mt-1 tabular-nums">{rs(i.price)}</div>
                <div className={"mt-1 text-[10px] font-bold rounded-full py-0.5 px-1.5 inline-block " + (i.stock < Math.max(5, lowLimit / 2) ? "bg-rose-100 text-rose-700" : i.stock <= lowLimit ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800")}>
                  {i.stock} {i.unit}
                </div>
              </button>
              {manage && (
                <div className="border-t border-slate-100">
                  <div className="grid grid-cols-2 divide-x divide-slate-100">
                    <button data-no-drag="true" onClick={() => open("stock", { item: i })} className="min-h-[34px] bg-emerald-50/80 hover:bg-emerald-100/80 text-emerald-800 text-[10px] font-bold cursor-pointer">{tx.addStock}</button>
                    <button data-no-drag="true" onClick={() => open("scrap", { item: i })} className="min-h-[34px] bg-orange-50/80 hover:bg-orange-100/80 text-orange-700 text-[10px] font-bold cursor-pointer">{tx.scrap}</button>
                  </div>
                  <button data-no-drag="true" onClick={() => open("edit", { item: i })} className="w-full min-h-[32px] border-t border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[10px] font-bold cursor-pointer">✏️ {tx.editItem}</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const SaleRow = ({ s, detail }) => {
    const sUdhaar = getSaleUdhaar(s);
    const sPaid = getSalePaid(s);
    const isPartial = sPaid > 0 && sUdhaar > 0;
    return (
      <div className={box + " hover:border-emerald-200 transition-colors"}>
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 truncate">{s.customerName || tx.walkIn}</div>
            {detail && <div className="text-[11px] text-slate-400 font-medium">{nice(s.date)}</div>}
          </div>
          <span className="text-base font-extrabold text-slate-900 tabular-nums shrink-0">{rs(s.grandTotal)}</span>
        </div>
        {detail && <div className="text-slate-600 text-xs mt-1.5 bg-slate-50 rounded-xl px-2.5 py-1.5 leading-relaxed">{s.items.map(l => `${qtyText(l)} ${l.name} (${rs(l.total)})`).join(", ")}</div>}
        {isPartial && (
          <div className="mt-1.5 text-[11px] font-bold bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 text-amber-800 flex justify-between">
            <span>Diya ({s.paymentType}): {rs(sPaid)}</span>
            <span className="text-orange-700">Udhaar: {rs(sUdhaar)}</span>
          </div>
        )}
        <div className="flex justify-between items-center gap-2 mt-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className={"text-[11px] font-bold px-2 py-0.5 rounded-full " + (isPartial ? "bg-amber-100 text-amber-800" : s.paymentType === "Udhaar" ? "bg-orange-100 text-orange-700" : s.paymentType === "UPI" ? "bg-sky-100 text-sky-700" : "bg-emerald-100 text-emerald-700")}>
              {isPartial ? `${s.paymentType} + Udhaar` : s.paymentType}
            </span>
            <select
              aria-label="Edit payment status"
              value={s.paymentType}
              onChange={e => changeBillStatus(s.id, e.target.value)}
              className="text-[11px] font-bold bg-slate-100 border border-slate-200 rounded-lg px-1.5 py-1 text-slate-700 cursor-pointer"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Udhaar">Udhaar</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            {s.customerMobile && <button onClick={() => sendBill(s)} className="min-h-[34px] px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[11px] font-bold text-emerald-700 cursor-pointer">📲 Bill</button>}
            <button onClick={() => open("cancelSale", { sale: s })} className="min-h-[34px] px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-rose-600 cursor-pointer">✕ {tx.cancelBill}</button>
          </div>
        </div>
      </div>
    );
  };

  const Stat = ({ label, value, sub, warn, icon }) => (
    <div className={box + " relative overflow-hidden " + (warn ? "border-l-4 border-l-orange-500" : "border-l-4 border-l-emerald-500")}>
      <div className="flex items-center justify-between gap-1">
        <div className="text-slate-500 text-xs font-semibold truncate">{label}</div>
        {icon && <span className="text-sm">{icon}</span>}
      </div>
      <div className={"text-lg font-extrabold mt-0.5 tabular-nums leading-snug " + (warn ? "text-orange-600" : "text-emerald-700")}>{value}</div>
      {sub && <div className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">{sub}</div>}
    </div>
  );

  const views = {
    home: () => <>
      <div className="grid grid-cols-2 gap-2.5">
        {Stat({ label: tx.todaySale, value: rs(sum(todaySales, s => s.grandTotal)), icon: "💰", sub: `${todaySales.length} ${tx.billWord}` })}
        {Stat({ label: tx.todayProfit, value: rs(sum(todaySales, s => s.profit)), icon: "📈" })}
        {Stat({ label: tx.todayCust, value: new Set(todaySales.map(s => s.customerId || s.id)).size, icon: "👥" })}
        {Stat({ label: tx.lowStock, value: low, warn: low > 0, icon: "⚠️", sub: `≤ ${lowLimit}` })}
      </div>
      {low > 0 && (
        <button onClick={() => { setLowOnly(true); go("items"); }} className="w-full rounded-2xl bg-rose-50 border border-rose-200 p-3 flex items-center justify-between text-left active:scale-[0.99] cursor-pointer">
          <div>
            <div className="text-sm font-extrabold text-rose-700">⚠️ {low} {tx.lowStockAlert}</div>
            <div className="text-[11px] text-rose-600 truncate">{lowItems.slice(0, 4).map(x => x.name_hindi).join(", ")}{lowItems.length > 4 ? "..." : ""}</div>
          </div>
          <span className="text-xs font-bold bg-rose-600 text-white px-2.5 py-1 rounded-lg shrink-0">{tx.viewBtn}</span>
        </button>
      )}
      {due.length > 0 && (
        <button onClick={() => go("customers")} className={orange + " w-full flex items-center justify-center gap-2"}>
          <span>🔔</span><span>{due.length} {lang === "en" ? "customers have credit reminders due" : "grahak ko udhaar yaad dilana hai"}</span>
        </button>
      )}
      <button onClick={() => go("sale")} className={green + " w-full min-h-[70px] text-lg tracking-wide flex items-center justify-center gap-2.5"}>
        <span className="text-2xl">🛒</span><span>{tx.newSale}</span>
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => go("restock")} className={btn + " bg-white border border-slate-200 text-slate-800"}>📥 {tx.restockBtn}</button>
        <button onClick={() => go("offers")} className={btn + " bg-white border border-orange-200 text-orange-700"}>🎁 {tx.navOffers}</button>
      </div>
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-base font-extrabold text-slate-800">{tx.todayList}</h2>
        <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">{todaySales.length} {tx.billsWord}</span>
      </div>
      {todaySales.length ? todaySales.map(s => <div key={s.id}>{SaleRow({ s })}</div>) : (
        <div className={box + " text-center py-6 text-slate-500"}>
          <div className="text-3xl mb-1">🧾</div>
          <div className="font-semibold text-sm">{tx.noSaleToday}</div>
          <div className="text-xs text-slate-400 mt-0.5">{tx.noSaleSub}</div>
        </div>
      )}
    </>,

    items: () => <>
      <div className="grid grid-cols-3 gap-1.5">
        <button onClick={() => open("new")} className={orange + " !min-h-[44px] text-xs px-1.5"}>{tx.addItem}</button>
        <button onClick={() => go("restock")} className={green + " !min-h-[44px] text-xs px-1.5"}>📥 {tx.restockBtn}</button>
        <button onClick={() => go("dead")} className={btn + " !min-h-[44px] text-xs px-1.5 bg-white border border-orange-300 text-orange-700"}>🗑️ {tx.deadStockBtn}</button>
      </div>
      <div className="flex items-center gap-2">
        <div className="grid grid-cols-2 gap-1 bg-slate-200/80 p-1 rounded-xl flex-1">
          <button onClick={() => setViewMode("grid")} className={chip + " !min-h-[36px] " + (viewMode === "grid" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-600")}>▦ {tx.gridView}</button>
          <button onClick={() => setViewMode("list")} className={chip + " !min-h-[36px] " + (viewMode === "list" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-600")}>☰ {tx.listView}</button>
        </div>
        <button onClick={() => setLowOnly(l => !l)} className={chip + " !min-h-[44px] shrink-0 " + (lowOnly ? "bg-rose-600 text-white" : "bg-white border border-slate-200 text-slate-700")}>
          ⚠️ {lowOnly ? tx.showAll : `Low (${low})`}
        </button>
      </div>
      {ItemFilterBar()}
      <div className="text-[11px] text-slate-500 bg-slate-100/90 border border-slate-200/80 rounded-xl px-3 py-1.5 font-medium">
        👆 {tx.holdToReorder}
      </div>
      {Grid({ manage: true, onlyLow: lowOnly, mode: viewMode })}
    </>,

    sale: () => <>
      {ItemFilterBar()}
      <div className="max-h-[38vh] overflow-y-auto pr-0.5">{Grid({ mode: "grid" })}</div>
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-base font-extrabold text-slate-800">{tx.bill} ({cart.length} item)</h2>
        {cart.length > 0 && <button onClick={() => { setCart([]); setPaidInput(""); setPaidEdited(false); }} className="text-xs font-bold text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50 cursor-pointer">{tx.clearAll}</button>}
      </div>
      {!cart.length && <p className={box + " text-center text-sm text-slate-500 py-5"}>{tx.emptyCart}</p>}
      {cart.map(c => {
        const it = item(c.id);
        if (!it) return null;
        const step = it.unit === "kg" || it.unit === "litre" ? 0.5 : 1;
        return (
          <div key={c.id} className={box + " space-y-2"}>
            <div className="flex justify-between items-center text-sm font-bold text-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden">{renderIcon(it, "text-lg")}</span>
                {it.name_hindi}
              </span>
              <button aria-label="Hatao" onClick={() => { setCart(cart.filter(x => x.id !== c.id)); setPaidEdited(false); }} className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer">✕</button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => edit(c.id, "qty", Math.max(step, round(+c.qty - step)))} className={btn + " w-12 bg-slate-100 text-slate-800"}>−</button>
              <input aria-label="Quantity" inputMode="decimal" className={field + " text-center font-bold"} value={c.qty} onChange={e => edit(c.id, "qty", e.target.value)} />
              <button onClick={() => edit(c.id, "qty", Math.min(it.stock, round(+c.qty + step)))} className={green + " w-12"}>+</button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">₹ <input inputMode="decimal" className={field + " !w-24 !min-h-[40px]"} value={c.price} onChange={e => edit(c.id, "price", e.target.value)} /> /{it.unit}</label>
              <b className="text-base font-extrabold text-emerald-700 tabular-nums">{rs((+c.qty || 0) * (+c.price || 0))}</b>
            </div>
          </div>
        );
      })}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 text-white rounded-2xl p-4 shadow-lg shadow-emerald-700/20 flex justify-between items-center">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-emerald-100 font-bold">{tx.grandTotal}</div>
          <div className="text-xs text-emerald-200">{cart.length} items</div>
        </div>
        <span className="text-3xl font-extrabold tabular-nums">{rs(total)}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["Cash", "UPI", "Udhaar"].map(p => (
          <button key={p} onClick={() => { setPay(p); setPaidEdited(false); setPaidInput(p === "Udhaar" ? "0" : (total > 0 ? String(total) : "")); }} className={btn + " text-sm " + (pay === p ? " bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20" : " bg-white border-2 border-slate-200 text-slate-700")}>
            {p === "UPI" && qrIcon}{p}
          </button>
        ))}
      </div>

      {cart.length > 0 && (pay === "Cash" || pay === "UPI") && (
        <div className={box + " space-y-2 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40"}>
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-extrabold text-slate-700">{tx.paidNow} ({pay}) ₹</label>
            {paidEdited && effectiveUdhaar > 0 && (
              <button onClick={() => { setPaidInput(String(total)); setPaidEdited(false); }} className="text-[11px] font-bold text-emerald-700 underline cursor-pointer">Full {rs(total)}</button>
            )}
          </div>
          <input
            aria-label="Paid Amount"
            inputMode="decimal"
            className={field + " text-lg font-extrabold text-emerald-800"}
            placeholder={String(total)}
            value={paidInput}
            onChange={e => {
              const val = e.target.value.replace(/[^0-9.]/g, "");
              setPaidInput(val);
              setPaidEdited(true);
            }}
          />
          {effectiveUdhaar > 0 ? (
            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-orange-800">📒 {tx.autoUdhaar}</span>
              <span className="text-base font-extrabold text-orange-600 tabular-nums">{rs(effectiveUdhaar)}</span>
            </div>
          ) : (
            <div className="text-xs font-bold text-emerald-700 flex items-center justify-between px-1">
              <span>{tx.fullPaid}</span>
              <span>Udhaar: ₹0</span>
            </div>
          )}
        </div>
      )}

      {pay === "UPI" && (
        <div className={box + " flex items-center gap-3"}>
          {qr && <button aria-label="QR bada karo" onClick={() => setBigQr(true)} className="shrink-0 rounded-xl border border-slate-200 p-1 cursor-pointer"><img src={qr} alt="Dukaan ka UPI QR" className="w-24 h-24 object-contain rounded-lg" /></button>}
          <div className="flex-1 space-y-2">
            <div className="font-bold text-sm text-slate-800">{qr ? `Scan karke ${rs(effectivePaid)} do` : "Apna UPI QR ek baar lagao"}</div>
            <label className={btn + " !min-h-[40px] text-xs flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"}>
              {qr ? "QR Badlo" : "📷 QR Photo Chuno"}
              <input type="file" accept="image/*" className="hidden" onChange={uploadQr} />
            </label>
          </div>
        </div>
      )}
      <div className={box + " space-y-2"}>
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {tx.custDetails} {effectiveUdhaar > 0 && <span className="text-orange-600">(Udhaar ke liye zaroori)</span>}
        </div>
        <input className={field} placeholder={tx.custName} value={cust.name} onChange={e => setCust({ ...cust, name: e.target.value })} />
        <input className={field} placeholder={tx.custMobile} inputMode="numeric" value={cust.mobile}
          onChange={e => {
            const mobile = e.target.value.replace(/\D/g, "").slice(0, 10);
            const known = mobile.length === 10 ? db.customers.find(x => x.mobile === mobile) : null;
            setCust({ mobile, name: known ? known.name : cust.name });
          }} />
      </div>
      <button onClick={() => save(false)} className={green + " w-full"}>💾 {tx.saveBill}</button>
      <button onClick={() => save(true)} className={orange + " w-full"}>📲 {tx.waBill}</button>
    </>,

    restock: () => {
      const it = item(refill.id);
      return <>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-800">📥 {tx.restockBtn}</h2>
          <button onClick={() => go("items")} className={chip + " bg-slate-200 text-slate-700"}>← {tx.navItems}</button>
        </div>
        <button onClick={() => open("new")} className={orange + " w-full"}>{tx.addItem}</button>
        <div className={box + " space-y-3"}>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Item Chuno
            <select aria-label="Item chuno" className={field + " mt-1"} value={refill.id || ""} onChange={e => pick(e.target.value)}>
              <option value="">Purana item chuno</option>
              {db.items.map(i => <option key={i.id} value={i.id}>{i.icon} {i.name_hindi} (stock: {i.stock} {i.unit})</option>)}
            </select>
          </label>
          {it && <div className="space-y-3 pt-1 border-t border-slate-100">
            {[["qty", `Kitna naya maal aaya (${it.unit})`], ["cost", "Kharid price (₹)"], ["price", "Bechne ka price (₹)"]].map(([key, label]) => (
              <label key={key} className="block text-xs font-bold text-slate-700">{label}
                <input className={field + " mt-1"} inputMode="decimal" placeholder="0" value={refill[key]} onChange={e => setRefill({ ...refill, [key]: e.target.value })} />
              </label>
            ))}
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm font-extrabold text-emerald-800">
              Naya stock: {round(it.stock + (+refill.qty || 0))} {it.unit}
            </div>
            <button onClick={restock} className={green + " w-full"}>Stock Update Karo</button>
          </div>}
        </div>
      </>;
    },

    customers: () => {
      const c = db.customers.find(x => x.id === openId);
      if (c) {
        const custPayments = (db.udhaarPayments || []).filter(p => p.customerId === c.id);
        return <>
          <button onClick={() => setOpenId(null)} className={btn + " !min-h-[40px] text-xs bg-white border border-slate-200 text-slate-700"}>← {tx.back}</button>
          <div className={box + " border-l-4 border-l-orange-500"}>
            <div className="text-lg font-extrabold text-slate-900">{c.name}</div>
            <div className="text-xs text-slate-500">{c.mobile || "Mobile nahi"}</div>
            <div className="text-xl font-extrabold text-orange-600 mt-1 tabular-nums">Udhaar: {rs(c.totalUdhaar)}</div>
            {visitInfo(c)}
          </div>
          {c.totalUdhaar > 0 && c.mobile && <button onClick={() => remind(c)} className={orange + " w-full"}>🔔 {tx.remindDueBtn}</button>}
          {c.totalUdhaar > 0 && <button onClick={() => open("jama", { customer: c })} className={green + " w-full"}>✅ {tx.jamaBtn}</button>}

          <div className={box + " space-y-2"}>
            <div className="flex items-center justify-between">
              <b className="text-sm text-slate-800">📒 {tx.jamaHistory}</b>
              <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">{custPayments.length}</span>
            </div>
            {!custPayments.length ? (
              <div className="text-xs text-slate-500 py-1">{tx.noJamaHistory}</div>
            ) : custPayments.map(p => (
              <div key={p.id} className="flex items-center justify-between gap-2 bg-emerald-50/60 border border-emerald-100 rounded-xl p-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-emerald-800">+{rs(p.amount)} <span className="font-semibold text-slate-600">({p.mode || "Cash"})</span></div>
                  <div className="text-[11px] text-slate-500">{nice(p.date)} • Bal: {rs(p.balanceAfter)}{p.note ? ` • ${p.note}` : ""}</div>
                </div>
                {p.customerMobile && (
                  <button onClick={() => sendJamaReceipt(p)} className="min-h-[32px] px-2.5 rounded-lg bg-white border border-emerald-200 text-[11px] font-bold text-emerald-700 shrink-0 cursor-pointer">
                    📲 {tx.sendReceipt}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="text-xs font-bold text-slate-500 pt-1">Customer Bills</div>
          {db.sales.filter(s => s.customerId === c.id).map(s => <div key={s.id}>{SaleRow({ s, detail: true })}</div>)}
        </>;
      }
      const found = db.customers.filter(x => (x.name + x.mobile).toLowerCase().includes(query.toLowerCase()));
      found.sort((a, b) => sortBy === "kharid" ? monthBuy(b.id) - monthBuy(a.id) : daysAgo(b.lastVisit) - daysAgo(a.lastVisit));
      return <>
        <div className={box + " space-y-2 border-orange-200 bg-gradient-to-br from-white to-orange-50/50"}>
          <b className="text-sm text-slate-800 block">🔔 {tx.reminders} {every} din</b>
          <div className="grid grid-cols-5 gap-1.5">
            {[3, 7, 15, 30].map(n => <button key={n} onClick={() => changeFreq(String(n))} className={chip + (every === n ? " bg-orange-500 text-white shadow-sm" : " bg-slate-100 text-slate-700")}>{n}d</button>)}
            <input aria-label="Apne din likho" inputMode="numeric" placeholder="Din" className="w-full min-h-[40px] rounded-xl border-2 border-slate-200 bg-white px-1 text-center text-xs font-bold" value={freq} onChange={e => changeFreq(e.target.value.replace(/\D/g, ""))} />
          </div>
          {!due.length && <div className="text-xs text-slate-500">{tx.noRemind}</div>}
          {due.map(d => (
            <div key={d.id} className="flex items-center justify-between gap-2 bg-white rounded-xl p-2 border border-orange-100">
              <b className="text-xs text-slate-800">{d.name}: <span className="text-orange-600">{rs(d.totalUdhaar)}</span></b>
              <button onClick={() => remind(d)} className={green + " !min-h-[36px] text-xs px-2.5"}>{tx.remindBtn}</button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[["kharid", tx.sortHigh], ["gayab", tx.sortAway]].map(([k, label]) => (
            <button key={k} onClick={() => setSortBy(k)} className={chip + " !min-h-[44px] text-xs " + (sortBy === k ? " bg-emerald-600 text-white shadow-sm" : " bg-white border border-slate-200 text-slate-700")}>
              {label}
            </button>
          ))}
        </div>
        <input className={field} placeholder={`🔍 ${tx.searchCust}`} value={query} onChange={e => setQuery(e.target.value)} />
        {!found.length && <p className={box + " text-center text-sm text-slate-500 py-6"}>Koi customer nahi mila. Bill me naam ya mobile daalo, yahan aa jayega.</p>}
        {found.map(x => (
          <button key={x.id} onClick={() => setOpenId(x.id)} className={box + " w-full text-left hover:border-emerald-300 transition-colors cursor-pointer"}>
            <div className="flex justify-between items-center text-sm font-bold text-slate-900">
              <span>{x.name}</span>
              <span className="text-emerald-700 tabular-nums">Total {rs(x.totalPurchase)}</span>
            </div>
            <div className="text-xs text-slate-500 mt-0.5">{x.mobile || "Mobile nahi"} • {x.visitCount} baar aaye, aakhri: {nice(x.lastVisit)}</div>
            {visitInfo(x)}
            <div className="mt-2 inline-block text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">Udhaar: {rs(x.totalUdhaar)}</div>
          </button>
        ))}
      </>;
    },

    offers: () => {
      const inactive = db.customers.filter(c => daysAgo(c.lastVisit) >= offerDays).sort((a, b) => daysAgo(b.lastVisit) - daysAgo(a.lastVisit));
      const sendOffer = c => {
        if (!c.mobile) return setToast("Is customer ka mobile number nahi hai");
        const msg = tx.waOffer(c.name, shopLabel, offerMsg);
        window.open(`https://wa.me/91${c.mobile}?text=${encodeURIComponent(msg)}`, "_blank");
        setDb({ ...db, customers: db.customers.map(x => x.id === c.id ? { ...x, lastOfferDate: new Date().toISOString() } : x) });
        setToast(`${c.name} ko offer bheja gaya`);
      };
      return <>
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl p-4 shadow-md">
          <div className="text-base font-extrabold">🎁 {tx.offersTitle}</div>
          <div className="text-xs text-orange-50 mt-0.5">{tx.offersSub}</div>
        </div>
        <div className={box + " space-y-2.5"}>
          <div className="text-xs font-bold text-slate-500">Kitne din se nahi aaye?</div>
          <div className="grid grid-cols-4 gap-1.5">
            {[7, 15, 30, 60].map(d => (
              <button key={d} onClick={() => setOfferDays(d)} className={chip + (offerDays === d ? " bg-orange-500 text-white" : " bg-slate-100 text-slate-700")}>{d}+ din</button>
            ))}
          </div>
          <div className="text-xs font-bold text-slate-500 pt-1">Offer Templates</div>
          <div className="space-y-1.5">
            {OFFER_TEMPLATES.map((tpl, i) => (
              <button key={i} onClick={() => setOfferMsg(tpl)} className={"w-full text-left text-xs p-2.5 rounded-xl border transition-colors cursor-pointer " + (offerMsg === tpl ? "bg-orange-50 border-orange-400 text-orange-900 font-bold" : "bg-slate-50 border-slate-200 text-slate-600")}>
                {tpl}
              </button>
            ))}
          </div>
          <textarea rows={3} className="w-full rounded-xl border-2 border-slate-200 focus:border-orange-400 focus:outline-none p-2.5 text-sm" value={offerMsg} onChange={e => setOfferMsg(e.target.value)} />
        </div>
        <div className="flex items-center justify-between">
          <b className="text-sm text-slate-800">Inactive Customers</b>
          <span className="text-xs font-bold bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full">{inactive.length}</span>
        </div>
        {!inactive.length ? (
          <p className={box + " text-center text-sm text-slate-500 py-6"}>{tx.noInactive}</p>
        ) : inactive.map(c => (
          <div key={c.id} className={box + " flex items-center justify-between gap-2"}>
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 truncate">{c.name}</div>
              <div className="text-xs text-rose-600 font-semibold">{daysAgo(c.lastVisit)} din se nahi aaye</div>
              <div className="text-[11px] text-slate-500">Total: {rs(c.totalPurchase)}{c.lastOfferDate ? ` • Offer: ${nice(c.lastOfferDate)}` : ""}</div>
            </div>
            <button onClick={() => sendOffer(c)} className={green + " !min-h-[40px] text-xs px-3 shrink-0"}>📲 {tx.sendOffer}</button>
          </div>
        ))}
      </>;
    },

    report: () => {
      const [rangeFrom, rangeTo] = getDateRange(repRange, repFrom, repTo);
      const rangeLabel = rangeFrom === rangeTo ? nice(rangeFrom) : `${nice(rangeFrom)} – ${nice(rangeTo)}`;
      const rangeSales = db.sales.filter(s => { const d = day(s.date); return d >= rangeFrom && d <= rangeTo; });
      const matchesType = s => repType === "all" ? true : repType === "udhaar" ? getSaleUdhaar(s) > 0 : getSalePaid(s) > 0;
      const reportSales = rangeSales.filter(matchesType);
      const rangeDead = db.deadStock.filter(d => { const dd = day(d.date); return dd >= rangeFrom && dd <= rangeTo; });
      const rangeDeadLoss = sum(rangeDead, d => d.loss);

      const udhaarTotal = sum(rangeSales, s => getSaleUdhaar(s));
      const udhaarCount = rangeSales.filter(s => getSaleUdhaar(s) > 0).length;
      const paidTotal = sum(rangeSales, s => getSalePaid(s));
      const paidCount = rangeSales.filter(s => getSalePaid(s) > 0).length;

      const itemStatsMap = {};
      reportSales.forEach(s => {
        s.items.forEach(l => {
          if (!itemStatsMap[l.item_id]) itemStatsMap[l.item_id] = { id: l.item_id, name: l.name, unit: l.unit, qty: 0, rev: 0, profit: 0, bills: 0 };
          itemStatsMap[l.item_id].qty = round(itemStatsMap[l.item_id].qty + l.quantity);
          itemStatsMap[l.item_id].rev = round(itemStatsMap[l.item_id].rev + l.total);
          itemStatsMap[l.item_id].profit = round(itemStatsMap[l.item_id].profit + (l.total - (l.cost || 0) * l.quantity));
          itemStatsMap[l.item_id].bills += 1;
        });
      });
      const soldItemIds = new Set(Object.keys(itemStatsMap).map(Number));
      const topList = Object.values(itemStatsMap).sort((a, b) => b.qty - a.qty);
      const lowList = [...topList].sort((a, b) => a.qty - b.qty);
      const zeroList = db.items.filter(i => !soldItemIds.has(i.id));

      const custStatsMap = {};
      reportSales.forEach(s => {
        if (!s.customerId) return;
        const cObj = db.customers.find(c => c.id === s.customerId);
        if (!custStatsMap[s.customerId]) {
          custStatsMap[s.customerId] = { id: s.customerId, name: cObj?.name || s.customerName || "Customer", mobile: cObj?.mobile || s.customerMobile || "", total: 0, bills: 0, udhaar: cObj?.totalUdhaar || 0 };
        }
        custStatsMap[s.customerId].total = round(custStatsMap[s.customerId].total + s.grandTotal);
        custStatsMap[s.customerId].bills += 1;
      });
      const bestCustomers = Object.values(custStatsMap).sort((a, b) => b.total - a.total);
      const udhaarCustomers = db.customers.filter(c => c.totalUdhaar > 0).sort((a, b) => b.totalUdhaar - a.totalUdhaar);

      const topItem = topList[0] ? item(topList[0].id) : null;
      const bestCust = bestCustomers[0] || null;

      const spanDays = Math.max(1, Math.round((fromDay(rangeTo) - fromDay(rangeFrom)) / 864e5) + 1);
      const metricForSale = s => repType === "udhaar" ? getSaleUdhaar(s) : repType === "paid" ? getSalePaid(s) : s.grandTotal;
      const typeSalesAll = db.sales.filter(matchesType);
      let bars = [];
      if (spanDays === 1) {
        bars = [6, 5, 4, 3, 2, 1, 0].map(n => {
          const ds = shiftDay(rangeTo, -n);
          const dt = fromDay(ds);
          return { key: ds, label: `${dt.getDate()}/${dt.getMonth() + 1}`, v: sum(typeSalesAll.filter(s => day(s.date) === ds), metricForSale), active: ds === rangeTo };
        });
      } else if (spanDays <= 10) {
        bars = Array.from({ length: spanDays }, (_, i) => {
          const ds = shiftDay(rangeFrom, i);
          const dt = fromDay(ds);
          return { key: ds, label: `${dt.getDate()}/${dt.getMonth() + 1}`, v: sum(reportSales.filter(s => day(s.date) === ds), metricForSale), active: false };
        });
      } else {
        const step = Math.ceil(spanDays / 7);
        for (let i = 0; i < spanDays; i += step) {
          const bStart = shiftDay(rangeFrom, i);
          const bEnd = shiftDay(rangeFrom, Math.min(spanDays - 1, i + step - 1));
          const dt = fromDay(bStart);
          bars.push({ key: bStart, label: `${dt.getDate()}/${dt.getMonth() + 1}`, v: sum(reportSales.filter(s => { const sd = day(s.date); return sd >= bStart && sd <= bEnd; }), metricForSale), active: false });
        }
      }
      const maxBar = Math.max(1, ...bars.map(w => w.v));
      const maxItemQty = Math.max(1, ...(topList.map(x => x.qty)));
      const saleHeading = repType === "udhaar" ? "Udhaar Sale" : repType === "paid" ? "Cash / UPI Sale" : "Total Sale";

      const fItem = filterItemId ? item(+filterItemId) : null;
      const fItemLines = fItem ? reportSales.flatMap(s => s.items.filter(l => l.item_id === fItem.id).map(l => ({ ...l, date: s.date, customerName: s.customerName, paymentType: s.paymentType, saleId: s.id }))) : [];
      const fCust = filterCustId ? db.customers.find(c => c.id === +filterCustId) : null;
      const fCustSales = fCust ? reportSales.filter(s => s.customerId === fCust.id) : [];

      const reportSubTabs = [
        ["overview", tx.tabOverview],
        ["top", tx.tabTop],
        ["low", tx.tabLow],
        ["zero", `${tx.tabZero.replace("(0)", "")}(${zeroList.length})`],
        ["best", tx.tabBest],
        ["udhaar", `${tx.tabUdhaar} (${udhaarCustomers.length})`],
        ["filter", tx.tabFilter],
      ];

      return <>
        <div className={box + " space-y-2.5"}>
          <div className="flex items-center justify-between gap-2">
            <b className="text-sm text-slate-800">📅 {tx.dateFilter}</b>
            <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">{rangeLabel}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {DATE_PRESETS.map(([k, label]) => (
              <button key={k} onClick={() => {
                if (k === "custom" && repRange !== "custom") { setRepFrom(rangeFrom); setRepTo(rangeTo); }
                setRepRange(k);
              }} className={chip + (repRange === k ? " bg-emerald-600 text-white shadow-sm" : " bg-slate-100 text-slate-700")}>
                {label}
              </button>
            ))}
          </div>
          {repRange === "custom" && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="block text-[11px] font-bold text-slate-500">Se (Start)
                <input type="date" aria-label="Start Date" className="w-full min-h-[40px] mt-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-2 text-xs font-bold" value={repFrom} onChange={e => setRepFrom(e.target.value)} />
              </label>
              <label className="block text-[11px] font-bold text-slate-500">Tak (End)
                <input type="date" aria-label="End Date" className="w-full min-h-[40px] mt-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-2 text-xs font-bold" value={repTo} onChange={e => setRepTo(e.target.value)} />
              </label>
            </div>
          )}
          <div className="pt-1.5 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-500 mb-1.5">💰 {tx.saleType}</div>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
              {SALE_FILTERS.map(([k, label]) => (
                <button key={k} onClick={() => setRepType(k)}
                  className={chip + " !min-h-[36px] " + (repType === k ? (k === "udhaar" ? " bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm" : " bg-emerald-600 text-white shadow-sm") : " text-slate-600")}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {reportSubTabs.map(([k, label]) => (
            <button key={k} onClick={() => setRepTab(k)}
              className={chip + " !min-h-[38px] " + (repTab === k ? (k === "zero" || k === "udhaar" ? "bg-orange-500 text-white shadow-sm" : "bg-slate-900 text-white shadow-sm") : "bg-white border border-slate-200 text-slate-700")}>
              {label}
            </button>
          ))}
        </div>

        {repTab === "overview" && <>
          <div className="grid grid-cols-2 gap-2.5">
            {Stat({ label: saleHeading, value: rs(sum(reportSales, metricForSale)), sub: `${reportSales.length} ${tx.billWord}`, warn: repType === "udhaar", icon: "🧾" })}
            {Stat({ label: "Total Profit", value: rs(sum(reportSales, s => s.profit)), sub: rangeLabel, icon: "📈" })}
            {Stat({ label: "Udhaar Sale", value: rs(udhaarTotal), sub: `${udhaarCount} ${tx.billWord}`, warn: true, icon: "📒" })}
            {Stat({ label: "Cash / UPI Sale", value: rs(paidTotal), sub: `${paidCount} ${tx.billWord}`, icon: "💵" })}
          </div>
          {Stat({ label: tx.tabTop, value: topItem ? `${topItem.icon} ${topItem.name_hindi} (${topList[0].qty} ${topItem.unit})` : "—", icon: "🏆" })}
          {Stat({ label: tx.tabBest, value: bestCust ? `⭐ ${bestCust.name} (${rs(bestCust.total)})` : "—", icon: "👑" })}
          {Stat({ label: tx.tabZero, value: `${zeroList.length} items`, warn: zeroList.length > 0, icon: "🧊" })}
          {Stat({ label: "Dead Stock Loss", value: rs(rangeDeadLoss), sub: rangeLabel, warn: true, icon: "🗑️" })}
          <div className={box}>
            <b className="text-xs text-slate-800">{rangeLabel} ({saleHeading}, ₹)</b>
            <div className="flex items-end gap-1.5 h-40 pt-3 border-b border-slate-100">
              {bars.map(w => (
                <div key={w.key} className="flex-1 h-full flex flex-col justify-end text-center text-[10px]">
                  <span className="truncate font-bold text-slate-600 mb-1 tabular-nums">{Math.round(w.v)}</span>
                  <div className={"rounded-t-lg " + (w.active ? "bg-gradient-to-t from-orange-600 to-amber-400" : repType === "udhaar" ? "bg-gradient-to-t from-orange-500 to-amber-300" : "bg-gradient-to-t from-emerald-600 to-teal-400")}
                    style={{ height: `${w.v / maxBar * 70}%`, minHeight: 4 }} />
                  <span className={"mt-1 " + (w.active ? "font-extrabold text-orange-600" : "text-slate-500")}>{w.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-sm font-extrabold text-slate-800">{saleHeading} Bills</h2>
            <span className="text-xs font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">{reportSales.length}</span>
          </div>
          {reportSales.length
            ? reportSales.map(s => <div key={s.id}>{SaleRow({ s, detail: true })}</div>)
            : <p className={box + " text-center text-sm text-slate-500 py-5"}>Is filter me koi sale nahi mili.</p>}
        </>}

        {repTab === "top" && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500">🏆 {tx.tabTop} ({rangeLabel})</div>
            {!topList.length ? <p className={box + " text-center text-sm text-slate-500 py-5"}>Is date range me koi item nahi bika.</p> :
              topList.map((r, idx) => {
                const it = item(r.id);
                return (
                  <div key={r.id} className={box + " space-y-1.5"}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-extrabold w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">#{idx + 1}</span>
                        <span className="font-bold text-sm truncate">{it?.icon || "📦"} {r.name}</span>
                      </div>
                      <b className="text-sm text-emerald-700 tabular-nums shrink-0">{r.qty} {r.unit}</b>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${(r.qty / maxItemQty) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                      <span>Sale: {rs(r.rev)}</span>
                      <span>Profit: {rs(r.profit)}</span>
                      <span>{r.bills} {tx.billsWord}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {repTab === "low" && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500">📉 {tx.tabLow} ({rangeLabel})</div>
            {!lowList.length ? <p className={box + " text-center text-sm text-slate-500 py-5"}>Is date range me koi item nahi bika.</p> :
              lowList.map((r, idx) => {
                const it = item(r.id);
                return (
                  <div key={r.id} className={box + " flex items-center justify-between gap-2"}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-extrabold w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">{idx + 1}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">{it?.icon || "📦"} {r.name}</div>
                        <div className="text-[11px] text-slate-500">Sale: {rs(r.rev)} • Stock: {it?.stock ?? 0} {r.unit}</div>
                      </div>
                    </div>
                    <b className="text-sm text-amber-700 tabular-nums shrink-0">{r.qty} {r.unit}</b>
                  </div>
                );
              })}
          </div>
        )}

        {repTab === "zero" && (
          <div className="space-y-2">
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3">
              <div className="text-sm font-extrabold text-orange-800">🧊 {tx.tabZero} — {rangeLabel}</div>
              <div className="text-xs text-orange-700 mt-0.5">
                {zeroList.length} {tx.zeroSummaryPrefix} <b>{rs(sum(zeroList, i => i.stock * i.costPrice))}</b>
              </div>
            </div>
            {!zeroList.length ? <p className={box + " text-center text-sm text-emerald-700 font-bold py-6"}>{tx.zeroEmpty}</p> :
              zeroList.map(i => (
                <div key={i.id} className={box + " flex items-center justify-between gap-2 border-l-4 border-l-rose-400"}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">{renderIcon(i, "text-2xl")}</div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">{i.name_hindi}</div>
                      <div className="text-[11px] text-slate-500">Stock: {i.stock} {i.unit} • Cost: {rs(i.costPrice)}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-rose-600">0 Sale</div>
                    <div className="text-[11px] text-slate-500">{rs(i.stock * i.costPrice)}</div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {repTab === "best" && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500">👑 {tx.tabBest} ({rangeLabel})</div>
            {!bestCustomers.length ? <p className={box + " text-center text-sm text-slate-500 py-5"}>Is date range me koi named customer sale nahi hai.</p> :
              bestCustomers.map((c, idx) => (
                <div key={c.id} className={box + " flex items-center justify-between gap-2"}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-extrabold w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">#{idx + 1}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-500">{c.bills} {tx.billsWord} • {c.mobile || "Mobile nahi"}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-emerald-700 tabular-nums">{rs(c.total)}</div>
                    {c.udhaar > 0 && <div className="text-[10px] font-bold text-orange-600">Udhaar: {rs(c.udhaar)}</div>}
                  </div>
                </div>
              ))}
          </div>
        )}

        {repTab === "udhaar" && (
          <div className="space-y-2">
            <div className="bg-orange-500 text-white rounded-2xl p-3.5 flex justify-between items-center">
              <span className="font-bold text-sm">Total Pending Udhaar</span>
              <span className="text-xl font-extrabold tabular-nums">{rs(sum(udhaarCustomers, c => c.totalUdhaar))}</span>
            </div>
            {!udhaarCustomers.length ? <p className={box + " text-center text-sm text-emerald-700 font-bold py-6"}>Kisi par koi udhaar baaki nahi hai 🎉</p> :
              udhaarCustomers.map(c => (
                <div key={c.id} className={box + " flex items-center justify-between gap-2"}>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">{c.name}</div>
                    <div className="text-[11px] text-slate-500">{c.mobile || "No mobile"} • {daysAgo(c.lastVisit)} din pehle</div>
                    <div className="text-sm font-extrabold text-orange-600 tabular-nums">{rs(c.totalUdhaar)}</div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    {c.mobile && <button onClick={() => remind(c)} className={orange + " !min-h-[34px] text-[11px] px-2.5"}>WhatsApp</button>}
                    <button onClick={() => open("jama", { customer: c })} className={green + " !min-h-[34px] text-[11px] px-2.5"}>Jama Karo</button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {repTab === "filter" && (
          <div className="space-y-3">
            <div className={box + " space-y-2"}>
              <b className="text-sm text-slate-800">🔍 Particular Item Sale</b>
              <select className={field} value={filterItemId} onChange={e => setFilterItemId(e.target.value)}>
                <option value="">Item chuno...</option>
                {db.items.map(i => <option key={i.id} value={i.id}>{i.icon} {i.name_hindi} ({i.name})</option>)}
              </select>
              {fItem && (
                <div className="pt-2 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-emerald-50 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Qty Biki</div>
                      <div className="text-sm font-extrabold text-emerald-800">{round(sum(fItemLines, l => l.quantity))} {fItem.unit}</div>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Total Sale</div>
                      <div className="text-sm font-extrabold text-emerald-800">{rs(sum(fItemLines, l => l.total))}</div>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Profit</div>
                      <div className="text-sm font-extrabold text-amber-800">{rs(sum(fItemLines, l => l.total - (l.cost || 0) * l.quantity))}</div>
                    </div>
                  </div>
                  {fItemLines.length ? fItemLines.map((l, i) => (
                    <div key={`${l.saleId}-${i}`} className="text-xs bg-slate-50 rounded-xl p-2 flex justify-between">
                      <span><b>{nice(l.date)}</b> • {l.customerName || tx.walkIn} ({l.paymentType})</span>
                      <span className="font-bold">{l.quantity} {l.unit} = {rs(l.total)}</span>
                    </div>
                  )) : <div className="text-xs text-slate-500 text-center py-2">Is range me {fItem.name_hindi} ki koi sale nahi.</div>}
                </div>
              )}
            </div>

            <div className={box + " space-y-2"}>
              <b className="text-sm text-slate-800">👤 Particular Customer Purchase</b>
              <select className={field} value={filterCustId} onChange={e => setFilterCustId(e.target.value)}>
                <option value="">Customer chuno...</option>
                {db.customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.mobile ? `(${c.mobile})` : ""}</option>)}
              </select>
              {fCust && (
                <div className="pt-2 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-emerald-50 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Kharid</div>
                      <div className="text-sm font-extrabold text-emerald-800">{rs(sum(fCustSales, s => s.grandTotal))}</div>
                    </div>
                    <div className="bg-slate-100 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Bills</div>
                      <div className="text-sm font-extrabold text-slate-800">{fCustSales.length}</div>
                    </div>
                    <div className="bg-orange-50 rounded-xl p-2 text-center">
                      <div className="text-[10px] text-slate-500 font-bold">Udhaar</div>
                      <div className="text-sm font-extrabold text-orange-700">{rs(fCust.totalUdhaar)}</div>
                    </div>
                  </div>
                  {fCustSales.length ? fCustSales.map(s => <div key={s.id}>{SaleRow({ s, detail: true })}</div>)
                    : <div className="text-xs text-slate-500 text-center py-2">Is range me {fCust.name} ka koi bill nahi.</div>}
                </div>
              )}
            </div>
          </div>
        )}
      </>;
    },

    dead: () => <>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-800">🗑️ {tx.deadStockBtn}</h2>
        <button onClick={() => go("items")} className={chip + " bg-slate-200 text-slate-700"}>← {tx.navItems}</button>
      </div>
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl p-4 shadow-md text-base font-extrabold">Is Mahine Dead Stock Loss: {rs(deadLoss)}</div>
      {!db.deadStock.length && <p className={box + " text-center text-sm text-slate-500 py-6"}>Koi kharab maal nahi. Items me "Scrap" se jodo.</p>}
      {db.deadStock.map(d => (
        <div key={d.id} className={box + " flex justify-between items-center"}>
          <div>
            <b className="text-slate-800 text-sm">{item(d.itemId)?.icon} {item(d.itemId)?.name_hindi || "Deleted Item"}</b>
            <div className="text-xs text-slate-500 mt-0.5">{d.quantity} {item(d.itemId)?.unit || ""} • {d.reason} • {nice(d.date)}</div>
          </div>
          <b className="text-rose-600 font-extrabold tabular-nums">{rs(d.loss)}</b>
        </div>
      ))}
    </>,

    admin: () => {
      if (!isAdmin) return null;
      const addUser = () => {
        const id = newAcc.id.trim().toLowerCase();
        const pass = newAcc.pass.trim();
        const shopName = newAcc.shopName.trim() || id;
        if (!id || !pass) return setToast("User ID aur Password daalo");
        if (accounts.some(a => a.id.toLowerCase() === id)) return setToast("Ye User ID pehle se hai");
        setAccounts([...accounts, { id, pass, shopName, phone: newAcc.phone.replace(/\D/g, "").slice(0, 10), role: "user", plan: "trial", trialStart: new Date().toISOString(), paidUntil: null, active: true }]);
        setNewAcc({ id: "", pass: "", shopName: "", phone: "" });
        setToast(`User "${id}" ban gaya (7 Din Free Trial) ✅`);
      };
      const updateAcc = async (id, patch) => {
        if (isCloudEnabled && supabase) {
          const dbPatch = {};
          if ("plan" in patch) dbPatch.plan = patch.plan;
          if ("trialStart" in patch) dbPatch.trial_start = patch.trialStart;
          if ("paidUntil" in patch) dbPatch.paid_until = patch.paidUntil;
          if ("active" in patch) dbPatch.active = patch.active;
          const { error } = await supabase.from("profiles").update(dbPatch).eq("id", id);
          if (error) return setToast("Update fail: " + error.message);
          await refreshCloudProfiles();
          return setToast("Cloud user plan update ho gaya ✅");
        }
        setAccounts(accounts.map(a => a.id === id ? { ...a, ...patch } : a));
      };
      const visibleAccounts = isCloudEnabled ? cloudProfilesList : accounts;
      const shareCreds = a => {
        const text = `Namaste ${a.shopName} ji!\nAapka Apni Dukaan Login:\nUser ID: ${a.id}\nPassword: ${a.pass}\nPlan: 7 Din Free Trial, fir ₹499/month.\nSupport: ${shop.supportPhone}`;
        const url = a.phone ? `https://wa.me/91${a.phone}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, "_blank");
      };
      return <>
        <div className="bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-base font-extrabold">🛠️ Admin &amp; Support Panel</div>
            <div className="text-xs text-slate-300">Shop Users, Trial &amp; ₹499 Plan Manage Karein</div>
          </div>
          <button onClick={() => go("home")} className="text-xs font-bold bg-white/15 px-3 py-1.5 rounded-xl cursor-pointer">{tx.close}</button>
        </div>
        <div className={box + " space-y-2"}>
          <b className="text-sm text-slate-800">+ Naya Dukandar Account Banayein</b>
          <input className={field} placeholder="Shop Name" value={newAcc.shopName} onChange={e => setNewAcc({ ...newAcc, shopName: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <input className={field} placeholder={isCloudEnabled ? "Email Address (e.g. shop@gmail.com)" : "User ID"} value={newAcc.id} onChange={e => setNewAcc({ ...newAcc, id: e.target.value })} />
            <input className={field} placeholder="Password" value={newAcc.pass} onChange={e => setNewAcc({ ...newAcc, pass: e.target.value })} />
          </div>
          <input className={field} inputMode="numeric" placeholder="WhatsApp Mobile (optional)" value={newAcc.phone} onChange={e => setNewAcc({ ...newAcc, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
          <button onClick={addUser} className={green + " w-full"}>Create User (7 Din Free)</button>
        </div>
        <div className="space-y-2">
          {visibleAccounts.map(a => {
            const st = getSubStatus(a);
            return (
              <div key={a.id} className={box + " space-y-2"}>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{a.shopName} <span className="text-xs text-slate-400">({a.id})</span></div>
                    <div className="text-xs text-slate-500">Pass: <b>{a.pass}</b> {a.phone ? `• ${a.phone}` : ""}</div>
                  </div>
                  <span className={"text-[11px] font-bold px-2 py-0.5 rounded-full " + (st.ok ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700")}>{st.label}</span>
                </div>
                {a.role !== "admin" && (
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => updateAcc(a.id, { plan: "trial", trialStart: new Date().toISOString(), active: true })} className={chip + " !min-h-[34px] bg-slate-100 text-slate-700"}>+7d Trial</button>
                    <button onClick={() => updateAcc(a.id, { plan: "paid", paidUntil: addDaysIso(30), active: true })} className={chip + " !min-h-[34px] bg-emerald-100 text-emerald-800"}>₹499 (+30d)</button>
                    <button onClick={() => updateAcc(a.id, { active: !a.active })} className={chip + " !min-h-[34px] " + (a.active ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800")}>{a.active ? "Block" : "Unblock"}</button>
                    <button onClick={() => shareCreds(a)} className={chip + " !min-h-[34px] bg-sky-100 text-sky-800"}>📲 Send ID/Pass</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="text-[11px] text-slate-500 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <b>Note:</b> Har shop account ka data alag isolated hai. Multi-device cloud sync ke liye Step 3 me Supabase/Firebase connect hoga.
        </div>
      </>;
    },
  };

  if (cloudLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-700 to-teal-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 w-full max-w-[340px] text-center space-y-2 shadow-2xl">
          <div className="text-4xl animate-bounce">🏪</div>
          <div className="text-base font-extrabold text-slate-900">Apni Dukaan</div>
          <div className="text-xs text-slate-500">Cloud data load ho raha hai...</div>
        </div>
      </div>
    );
  }

  if (currentAccount && !subStatus.ok && !showLogin) {
    const waSupport = `https://wa.me/91${shop.supportPhone || "9876543210"}?text=${encodeURIComponent(`Namaste, mera Apni Dukaan trial khatam ho gaya hai. User ID: ${currentAccount.id}. ₹499 plan activate karwana hai.`)}`;
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-emerald-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 w-full max-w-[390px] space-y-4 shadow-2xl text-center">
          <div className="text-5xl">🔒</div>
          <h1 className="text-2xl font-extrabold text-slate-900">7 Din Free Trial Khatam</h1>
          <p className="text-sm text-slate-600">Apni Dukaan jari rakhne ke liye <b>₹499 / month</b> Pro plan activate karein.</p>
          <a href={waSupport} target="_blank" rel="noreferrer" className={orange + " w-full flex items-center justify-center"}>📲 WhatsApp par Activate Karein (₹499)</a>
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <input className={field + " text-center uppercase"} placeholder="Activation Code" value={activationCode} onChange={e => setActivationCode(e.target.value)} />
            <button onClick={activateProCode} className={green + " w-full"}>Activate Plan</button>
          </div>
          <button onClick={() => setShowLogin(true)} className="text-xs font-bold text-slate-500 underline cursor-pointer">Doosre Account se Login</button>
          {toast && <div role="status" className="bg-slate-900 text-white rounded-xl p-2 text-xs font-bold">{toast}</div>}
        </div>
      </div>
    );
  }

  if (showLogin || !currentAccount) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-700 to-teal-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 w-full max-w-[390px] space-y-3 shadow-2xl">
          <div className="text-center">
            <div className="text-4xl">🏪</div>
            <h1 className="text-xl font-extrabold text-slate-900 mt-1">Apni Dukaan</h1>
            <p className="text-xs text-slate-500">7 Din Free Trial • Uske baad ₹499/month</p>
          </div>
          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setLoginForm({ ...loginForm, mode: "login" })} className={chip + (loginForm.mode === "login" ? " bg-emerald-600 text-white" : " text-slate-600")}>Login</button>
            <button onClick={() => setLoginForm({ ...loginForm, mode: "register" })} className={chip + (loginForm.mode === "register" ? " bg-orange-500 text-white" : " text-slate-600")}>New Free Trial</button>
          </div>
          {loginForm.mode === "register" && (
            <input className={field} placeholder="Aapki Dukaan ka Naam" value={loginForm.shopName} onChange={e => setLoginForm({ ...loginForm, shopName: e.target.value })} />
          )}
          <input className={field} placeholder={isCloudEnabled ? "Email Address (e.g. dukan@gmail.com)" : "User ID"} value={loginForm.id} onChange={e => setLoginForm({ ...loginForm, id: e.target.value })} />
          <input type="password" className={field} placeholder="Password" value={loginForm.pass} onChange={e => setLoginForm({ ...loginForm, pass: e.target.value })} />
          <button onClick={handleLogin} className={green + " w-full"}>{loginForm.mode === "register" ? "7 Din Free Start Karein" : "Login Karein"}</button>
          <div className="bg-slate-50 rounded-xl p-2.5 text-[11px] text-slate-600 space-y-0.5">
            <div><b>Demo Shop:</b> ID <code>demo</code> / Pass <code>1234</code></div>
          </div>
          {currentAccount && <button onClick={() => setShowLogin(false)} className="w-full text-xs font-bold text-slate-500 cursor-pointer">← Wapas App me Jayein</button>}
          {toast && <div role="status" className="bg-slate-900 text-white rounded-xl p-2 text-center text-xs font-bold">{toast}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-slate-100 to-orange-50/40">
      <div className="max-w-[430px] mx-auto min-h-screen bg-slate-50/90 text-slate-900 pb-24 shadow-2xl border-x border-slate-200/70">
        <header className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white p-3.5 border-b-4 border-orange-400 shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold tracking-tight truncate">{shop.name}</h1>
              <div className="text-[11px] text-emerald-100 truncate">{shop.subtitle}{shop.phone ? ` • ${shop.phone}` : ""}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isAdmin && (
                <button onClick={() => go("admin")} className="min-h-[34px] px-2 rounded-xl bg-slate-900/80 text-white text-[11px] font-bold cursor-pointer">Admin</button>
              )}
              <button onClick={() => open("setup")} aria-label="Shop Setup aur Backup"
                className="min-h-[34px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] font-bold backdrop-blur-sm cursor-pointer">
                ⚙️ {tx.setup}
              </button>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold bg-black/20 px-2 py-0.5 rounded-full text-emerald-50">
                {subStatus.mode === "paid" ? `⭐ ${subStatus.label}` : subStatus.mode === "admin" ? "🛠️ Admin" : `⏳ ${subStatus.label} / ₹499`}
              </span>
                            {!isOnline ? (
                <span className="text-[10px] font-bold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full">
                  Offline Mode
                </span>
              ) : isCloudEnabled && (
                <span className={"text-[10px] font-bold px-2 py-0.5 rounded-full " + (syncState === "syncing" ? "bg-sky-300 text-slate-900" : syncState === "error" ? "bg-rose-400 text-white" : "bg-emerald-900/50 text-emerald-100")}>
                  {syncState === "syncing" ? "🔄 Syncing" : syncState === "error" ? "⚠️ Sync Retry" : "☁️ Cloud Synced"}
                </span>
              )}
              {installPrompt && (
                <button onClick={triggerInstall} className="text-[10px] font-extrabold bg-white text-emerald-800 px-2 py-0.5 rounded-full shadow-sm cursor-pointer">
                  📲 Install App
                </button>
              )}
              <span className="text-[10px] font-semibold text-emerald-100">
                {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
            <div className="flex bg-black/15 rounded-lg p-0.5">
              {LANG_OPTIONS.map(([k, label]) => (
                <button key={k} onClick={() => setLang(k)} className={"px-1.5 py-0.5 rounded-md text-[10px] font-bold cursor-pointer " + (lang === k ? "bg-white text-emerald-800" : "text-emerald-100")}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="p-3.5 space-y-3">{views[tab]()}</main>

        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] grid grid-cols-6 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-10 px-1 py-1">
          {[["home","🏠",tx.navHome],["items","📦",tx.navItems],["sale","🛒",tx.navSale],["customers","👥",tx.navCustomers],["offers","🎁",tx.navOffers],["report","📊",tx.navReport]].map(([k, icon, label]) => (
            <button key={k} onClick={() => go(k)} className={"min-h-[56px] rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer " + (tab === k ? "bg-emerald-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-100")}>
              <div className="text-lg relative leading-none">
                {icon}
                {k === "customers" && due.length > 0 && <sup className="bg-rose-600 text-white text-[9px] rounded-full px-1 py-0.5 ml-0.5 font-extrabold">{due.length}</sup>}
                {k === "items" && low > 0 && <sup className="bg-amber-500 text-white text-[9px] rounded-full px-1 py-0.5 ml-0.5 font-extrabold">{low}</sup>}
              </div>
              <span className="truncate max-w-full px-0.5">{label}</span>
            </button>
          ))}
        </nav>

        {toast && <div role="status" className="fixed bottom-20 inset-x-4 max-w-[396px] mx-auto bg-slate-900/95 text-white rounded-2xl px-4 py-3 text-center text-sm font-bold shadow-xl z-30">{toast}</div>}

        {bigQr && (
          <div className="fixed inset-0 z-40 bg-white flex flex-col items-center justify-center gap-4 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{shop.name}</div>
            <div className="text-4xl font-extrabold text-emerald-700 tabular-nums">{rs(effectivePaid)}</div>
            <img src={qr} alt="Dukaan ka UPI QR" className="w-full max-w-[380px] max-h-[60vh] object-contain rounded-2xl border border-slate-200 p-2 shadow-sm" />
            <button onClick={() => setBigQr(false)} className={green + " w-full max-w-[380px]"}>{tx.close}</button>
          </div>
        )}

        {modal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] flex items-end justify-center z-20">
            <div className="bg-white w-full max-w-[430px] rounded-t-3xl p-4 pb-8 space-y-2.5 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto" />
              <h2 className="text-base font-extrabold text-slate-900">
                {modal.type === "setup" ? "⚙️ Setup, Subscription & Backup"
                  : modal.type === "new" ? "➕ Naya Item Jodo"
                  : modal.type === "edit" ? `✏️ ${modal.item.name_hindi} Edit Karo`
                  : modal.type === "cancelSale" ? `⚠️ ${tx.cancelBillTitle}`
                  : modal.type === "jama" ? `${modal.customer.name} ne kitne diye?`
                  : `${modal.item.name_hindi}: ${modal.type === "scrap" ? "Scrap me kitna?" : "Kitna maal aaya?"}`}
              </h2>

              {modal.type === "cancelSale" ? <>
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1">
                  <div className="text-sm font-extrabold text-rose-800">{modal.sale.customerName || tx.walkIn} • {rs(modal.sale.grandTotal)} ({modal.sale.paymentType})</div>
                  <div className="text-xs text-rose-700">{tx.cancelBillDesc}</div>
                </div>
                <button onClick={() => cancelSale(modal.sale)} className={btn + " w-full bg-rose-600 text-white shadow-md"}>{tx.confirmCancel}</button>
              </> : modal.type === "setup" ? <>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-emerald-900">User: {currentAccount.id} • {subStatus.label}</div>
                    <div className="text-[11px] text-emerald-700">Plan: 7 Din Free, fir ₹499/month</div>
                  </div>
                  <button onClick={handleCloudLogout} className="text-xs font-bold bg-white border border-emerald-300 px-2.5 py-1.5 rounded-xl text-emerald-800 cursor-pointer">{isCloudEnabled ? "Logout" : "Switch / Login"}</button>
                </div>
                <label className="block text-[11px] font-bold text-slate-500">Dukaan ka Naam (Header)
                  <input className={field + " mt-1"} value={form.shopName || ""} onChange={e => setForm({ ...form, shopName: e.target.value })} />
                </label>
                <label className="block text-[11px] font-bold text-slate-500">Address / Bill Name
                  <input className={field + " mt-1"} value={form.shopSubtitle || ""} onChange={e => setForm({ ...form, shopSubtitle: e.target.value })} />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-[11px] font-bold text-slate-500">Owner Mobile
                    <input className={field + " mt-1"} inputMode="numeric" value={form.shopPhone || ""} onChange={e => setForm({ ...form, shopPhone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
                  </label>
                  <label className="block text-[11px] font-bold text-slate-500">Low Stock Alert ≤
                    <input className={field + " mt-1"} inputMode="numeric" value={form.lowThreshold || ""} onChange={e => setForm({ ...form, lowThreshold: e.target.value.replace(/\D/g, "") })} />
                  </label>
                </div>
                <label className="block text-[11px] font-bold text-slate-500">Support WhatsApp Number
                  <input className={field + " mt-1"} inputMode="numeric" value={form.supportPhone || ""} onChange={e => setForm({ ...form, supportPhone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
                </label>
                <button onClick={submit} className={green + " w-full"}>💾 Settings Save Karo</button>
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">₹499 Plan Activation</div>
                  <div className="flex gap-2">
                    <input className={field + " uppercase"} placeholder="Activation Code" value={activationCode} onChange={e => setActivationCode(e.target.value)} />
                    <button onClick={activateProCode} className={orange + " shrink-0"}>Apply</button>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Data Backup &amp; Restore (JSON)</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={exportBackup} className={btn + " !min-h-[42px] text-xs bg-emerald-50 border border-emerald-200 text-emerald-800"}>⬇️ Backup Download</button>
                    <label className={btn + " !min-h-[42px] text-xs bg-orange-50 border border-orange-200 text-orange-800 flex items-center justify-center cursor-pointer"}>
                      ⬆️ Restore File
                      <input type="file" accept="application/json,.json" className="hidden" onChange={importBackup} />
                    </label>
                  </div>
                </div>
                {isAdmin && (
                  <button onClick={() => { setModal(null); go("admin"); }} className={btn + " w-full bg-slate-900 text-white text-xs"}>🛠️ Open {tx.adminPanel} (Manage Users)</button>
                )}
              </> : (modal.type === "new" || modal.type === "edit") ? <>
                <input className={field} placeholder="Item ka naam (e.g. Paneer, Atta, Soap)" value={form.name || ""}
                  onChange={e => {
                    const name = e.target.value;
                    setForm({ ...form, name, icon: form.autoIcon ? suggestIcon(name) : form.icon });
                  }} />
                {modal.type === "edit" && (
                  <input className={field} placeholder="English Name (optional)" value={form.engName || ""}
                    onChange={e => setForm({ ...form, engName: e.target.value })} />
                )}
                <div className="grid grid-cols-2 gap-2">
                  {input("price", "Bechne ka price (₹)", true)}
                  {input("cost", "Kharid price (₹)", true)}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {input("stock", "Stock kitna hai", true)}
                  <select aria-label="Unit (UOM)" className={field} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                    {UOM_OPTIONS.map(u => <option key={u} value={u}>{u === "custom" ? "Custom UOM..." : u}</option>)}
                  </select>
                </div>
                {form.unit === "custom" && input("customUnit", "Custom UOM likho (e.g. bora, tray, peti)")}
                <select aria-label="Category" className={field} value={form.category || "Other"} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {BASE_CATEGORIES.map(c => <option key={c} value={c}>Category: {c}</option>)}
                </select>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {form.image ? <img src={form.image} alt="Item" className="w-full h-full object-cover" /> : <span className="text-3xl">{form.icon || "📦"}</span>}
                    </div>
                    <div className="flex-1">
                      <div className="text-[11px] font-bold text-slate-500">Auto Icon (naam se) ya custom</div>
                      <input className={field + " !min-h-[38px] mt-1 text-sm"} placeholder="Emoji icon" value={form.icon || ""}
                        onChange={e => setForm({ ...form, icon: e.target.value, autoIcon: false })} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={chip + " flex items-center justify-center bg-emerald-100 text-emerald-800 cursor-pointer"}>
                      📷 Camera Photo
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={uploadItemPhoto} />
                    </label>
                    <label className={chip + " flex items-center justify-center bg-sky-100 text-sky-800 cursor-pointer"}>
                      🖼️ Gallery Photo
                      <input type="file" accept="image/*" className="hidden" onChange={uploadItemPhoto} />
                    </label>
                  </div>
                  {form.image && <button onClick={() => setForm({ ...form, image: "" })} className="text-[11px] font-bold text-rose-600 cursor-pointer">Photo Hatao</button>}
                </div>
                <button onClick={submit} className={green + " w-full"}>{tx.save}</button>
                {modal.type === "edit" && (
                  !form.confirmDelete ? (
                    <button onClick={() => setForm({ ...form, confirmDelete: true })} className={btn + " w-full bg-rose-50 border border-rose-200 text-rose-600 text-xs"}>🗑️ {tx.deleteItem}</button>
                  ) : (
                    <button onClick={() => deleteItemConfirmed(modal.item)} className={btn + " w-full bg-rose-600 text-white text-xs"}>⚠️ {tx.deleteItemConfirm}</button>
                  )
                )}
              </> : modal.type === "jama" ? <>
                {input("qty", `Rupaye (Max ${rs(modal.customer.totalUdhaar)})`, true)}
                <div className="grid grid-cols-2 gap-2">
                  {["Cash", "UPI"].map(m => (
                    <button key={m} onClick={() => setForm({ ...form, mode: m })} className={chip + " !min-h-[42px] " + ((form.mode || "Cash") === m ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700")}>{m}</button>
                  ))}
                </div>
                {input("note", tx.noteOpt, false)}
                <button onClick={submit} className={green + " w-full"}>{tx.save}</button>
              </> : <>
                {input("qty", `Quantity (${modal.item.unit})`, true)}
                {modal.type === "scrap" && <div className="grid grid-cols-3 gap-2">
                  {["Expired","Kharab","Toot Gaya"].map(x => <button key={x} onClick={() => setForm({ ...form, reason: x })} className={chip + " !min-h-[42px] " + (form.reason === x ? " bg-orange-500 text-white" : " bg-slate-100 text-slate-700")}>{x}</button>)}
                </div>}
                <button onClick={submit} className={green + " w-full"}>{tx.save}</button>
              </>}
              <button onClick={() => setModal(null)} className={btn + " w-full bg-slate-100 text-slate-700"}>{tx.cancel}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}