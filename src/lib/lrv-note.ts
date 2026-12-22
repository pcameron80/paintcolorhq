// How every machine-read surface (Product JSON-LD, API responses) describes the
// stored LRV. colors.lrv has no source column, so a given row may be the
// manufacturer's published figure or a value calculated from the hex, and no
// surface can say which. Pure module: safe to import from routes and tests.

export const LRV_PROPERTY_NAME = "Estimated LRV";

export const LRV_NOTE =
  "Estimated light reflectance value. It may be calculated from the color's digital (hex) value " +
  "rather than taken from the manufacturer's published LRV, so confirm with the brand's own chip.";

/** The Product schema's additionalProperty entry for a color's LRV. */
export function lrvSchemaProperty(lrv: number) {
  return { "@type": "PropertyValue", name: LRV_PROPERTY_NAME, value: lrv.toFixed(1), description: LRV_NOTE };
}
