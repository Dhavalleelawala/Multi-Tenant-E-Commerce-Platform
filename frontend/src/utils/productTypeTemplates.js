/**
 * Product-type templates drive vendor forms and customer option pickers.
 * Keys in optionKeys become selectable choices; specFields are fixed info.
 */
export const PRODUCT_TYPES = [
  { id: "generic", label: "General product" },
  { id: "mobile", label: "Mobile / Smartphone" },
  { id: "laptop", label: "Laptop" },
  { id: "tablet", label: "Tablet" },
  { id: "fashion", label: "Fashion / Apparel" },
  { id: "appliance", label: "Home appliance" },
  { id: "electronics", label: "Electronics / Accessories" },
];

const templates = {
  generic: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Black, Blue, Silver" },
      { key: "size", label: "Size", placeholder: "S, M, L, XL" },
    ],
    specFields: [
      { key: "Material", placeholder: "e.g. Cotton" },
      { key: "Weight", placeholder: "e.g. 200 g" },
      { key: "Warranty", placeholder: "e.g. 1 year" },
    ],
  },
  mobile: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Black, Blue, Gold" },
      { key: "storage", label: "Storage", placeholder: "128GB, 256GB, 512GB" },
      { key: "ram", label: "RAM", placeholder: "6GB, 8GB, 12GB" },
    ],
    specFields: [
      { key: "Processor / Chipset", placeholder: "e.g. Snapdragon 8 Gen 3" },
      { key: "Display", placeholder: "e.g. 6.7 inch AMOLED, 120Hz" },
      { key: "Battery", placeholder: "e.g. 5000 mAh" },
      { key: "Camera", placeholder: "e.g. 50MP + 12MP" },
      { key: "OS", placeholder: "e.g. Android 15" },
      { key: "Network", placeholder: "e.g. 5G" },
      { key: "Warranty", placeholder: "e.g. 1 year" },
    ],
  },
  laptop: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Silver, Space Grey" },
      { key: "storage", label: "SSD Storage", placeholder: "512GB, 1TB" },
      { key: "ram", label: "RAM", placeholder: "16GB, 32GB" },
    ],
    specFields: [
      { key: "Processor / Chipset", placeholder: "e.g. Intel Core Ultra 7 / Apple M3" },
      { key: "Graphics", placeholder: "e.g. Integrated / RTX 4050" },
      { key: "Display", placeholder: "e.g. 14 inch 2.8K OLED" },
      { key: "Battery", placeholder: "e.g. Up to 18 hours" },
      { key: "OS", placeholder: "e.g. Windows 11 / macOS" },
      { key: "Ports", placeholder: "e.g. 2x USB-C, HDMI" },
      { key: "Warranty", placeholder: "e.g. 1 year" },
    ],
  },
  tablet: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Silver, Space Black" },
      { key: "storage", label: "Storage", placeholder: "128GB, 256GB, 512GB" },
      { key: "connectivity", label: "Connectivity", placeholder: "Wi-Fi, Wi-Fi + Cellular" },
    ],
    specFields: [
      { key: "Processor / Chipset", placeholder: "e.g. Apple A17 Pro / Snapdragon" },
      { key: "Display", placeholder: "e.g. 11 inch Liquid Retina" },
      { key: "RAM", placeholder: "e.g. 8GB" },
      { key: "Battery", placeholder: "e.g. Up to 10 hours" },
      { key: "OS", placeholder: "e.g. iPadOS / Android" },
      { key: "Warranty", placeholder: "e.g. 1 year" },
    ],
  },
  fashion: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Black, Navy, Olive" },
      { key: "size", label: "Size", placeholder: "S, M, L, XL, XXL" },
    ],
    specFields: [
      { key: "Material", placeholder: "e.g. 100% Cotton" },
      { key: "Fit", placeholder: "e.g. Regular / Slim" },
      { key: "Care", placeholder: "e.g. Machine wash" },
      { key: "Country of Origin", placeholder: "e.g. India" },
    ],
  },
  appliance: {
    optionKeys: [
      { key: "color", label: "Color / Finish", placeholder: "White, Silver" },
      { key: "capacity", label: "Capacity", placeholder: "7kg, 8kg, 1.5 Ton" },
    ],
    specFields: [
      { key: "Power", placeholder: "e.g. 220-240V" },
      { key: "Energy Rating", placeholder: "e.g. 5 Star" },
      { key: "Dimensions", placeholder: "e.g. 60 x 55 x 85 cm" },
      { key: "Warranty", placeholder: "e.g. 2 years" },
    ],
  },
  electronics: {
    optionKeys: [
      { key: "color", label: "Color", placeholder: "Black, White" },
      { key: "size", label: "Size / Variant", placeholder: "Standard, Pro" },
    ],
    specFields: [
      { key: "Connectivity", placeholder: "e.g. Bluetooth 5.3, USB-C" },
      { key: "Battery", placeholder: "e.g. 30 hours" },
      { key: "Compatibility", placeholder: "e.g. Android, iOS, Windows" },
      { key: "Warranty", placeholder: "e.g. 1 year" },
    ],
  },
};

export function getProductTypeTemplate(typeId = "generic") {
  return templates[typeId] || templates.generic;
}

/** Parse "a, b, c" into clean unique values */
export function parseOptionValues(raw) {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((v, i, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === i);
}

/** Cartesian product of option groups → variant skeleton rows */
export function buildVariantCombos(optionGroups = []) {
  const groups = optionGroups.filter((g) => g.values?.length);
  if (!groups.length) return [{ stock: 0 }];

  return groups.reduce(
    (acc, group) => {
      const next = [];
      for (const row of acc) {
        for (const value of group.values) {
          next.push({ ...row, [group.key]: value, stock: row.stock ?? 0 });
        }
      }
      return next;
    },
    [{}]
  );
}

export function findMatchingVariant(variants = [], selected = {}) {
  if (!variants.length) return null;
  const keys = Object.keys(selected).filter((k) => selected[k]);
  if (!keys.length) return variants[0];

  return (
    variants.find((v) => keys.every((k) => String(v[k] || "") === String(selected[k]))) ||
    null
  );
}
