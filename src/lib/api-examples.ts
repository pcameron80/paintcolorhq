// The copy-paste examples on /api. Kept as strings here so they can be run as
// written before a change ships.

export const EXAMPLE_CURL = `# 1. Look up the color
curl "https://www.paintcolorhq.com/api/color-search?q=agreeable+gray&limit=1"

# 2. Use its hex to find the closest color in other brands
curl "https://www.paintcolorhq.com/api/color-match?hex=d1cbc1&brands=behr,benjamin-moore&perBrand=1"`;

export const EXAMPLE_JS = `const API = "https://www.paintcolorhq.com/api";

async function get(path, params) {
  const res = await fetch(\`\${API}/\${path}?\${new URLSearchParams(params)}\`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

const { results } = await get("color-search", { q: "agreeable gray", limit: 1 });
if (results.length === 0) throw new Error("Color not found");

const { byBrand } = await get("color-match", {
  hex: results[0].hex,
  brands: "behr,benjamin-moore",
  perBrand: 1,
});

for (const { brandName, matches } of byBrand) {
  console.log(brandName, matches[0].name, matches[0].colorNumber);
}`;

export const EXAMPLE_PYTHON = `import requests

API = "https://www.paintcolorhq.com/api"

def get(path, **params):
    res = requests.get(f"{API}/{path}", params=params, timeout=10)
    res.raise_for_status()
    return res.json()

results = get("color-search", q="agreeable gray", limit=1)["results"]
if not results:
    raise SystemExit("Color not found")

data = get("color-match", hex=results[0]["hex"], brands="behr,benjamin-moore", perBrand=1)

for brand in data["byBrand"]:
    match = brand["matches"][0]
    print(brand["brandName"], match["name"], match["colorNumber"])`;

export const EXAMPLE_OUTPUT = `Behr Tranquil Gray DC-007
Benjamin Moore Wish AF-680`;
