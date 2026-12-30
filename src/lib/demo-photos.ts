/**
 * Stand-in photos for the sample catalogue, from Unsplash (free licence, https://unsplash.com/license).
 * They show only until the owner uploads a photo for the product in the admin panel.
 */
const photos: Record<string, string> = {
  "rupsha-note-15": "photo-1588872657578-7efd1f1555ed",
  "jonaki-9-ultra": "photo-1598900945589-dbd8084ed2af",
  "jonaki-lite": "photo-1722834228772-01d16b9bf83b", "jonaki-8": "photo-1505468726633-0069fc52f4b9",
  "shapla-pad-11": "photo-1658158247927-c8ad96f47a18", "shapla-pad-pro-13": "photo-1740591318085-092777c9c9ea",
  "projapoti-watch-3": "photo-1569411032431-07598b0012c2", "tuntuni-buds": "photo-1755182529034-189a6051faae",
  "tuntuni-studio": "photo-1628329567705-f8f7150c3cff", "padma-one-24": "photo-1527443224154-c4a3942d3acf",
  "shuto-65w-charger": "photo-1770417999483-e5a313b33468",
};
/**
 * Pictures the owner supplied, used before the Unsplash ones: public/samples/<slug>--<colour>.webp, on white.
 * The product's first colour comes first. Choosing a colour that has a picture shows it.
 */
const supplied: Record<string, string[]> = {
  "meghna-book-14": ["rupali-silver"],
  "meghna-book-pro-16": ["kajol-black", "rupali-silver"],
  "rupsha-note-15": ["rupali-silver"],
  "meghna-book-13-2024": ["rupali-silver"],
  "jonaki-9": ["indigo", "golapi"],
  "jonaki-9-ultra": ["shorisha", "kajol-black", "rupali-silver"],
  "jonaki-lite": ["kochu-green", "indigo"],
  "jonaki-8": ["kajol-black"],
  "shapla-pad-11": ["golapi"],
  "shapla-pad-pro-13": ["kajol-black"],
  "projapoti-watch-3": ["golapi", "kajol-black", "rupali-silver"],
  "tuntuni-buds": ["rupali-silver", "kajol-black"],
  "tuntuni-studio": ["kajol-black"],
  "padma-one-24": ["indigo", "rupali-silver"],
  "padma-mini": ["rupali-silver"],
};
/** One photo for each kind of gadget, for banners and categories without a picture. */
const kinds: Record<string, string> = { laptop: "rupsha-note-15", phone: "jonaki-lite", tablet: "shapla-pad-11", watch: "projapoti-watch-3", audio: "tuntuni-studio", desktop: "padma-one-24", accessory: "shuto-65w-charger" };

const url = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=1200&h=1000`;
export const withPhotos = (slug: string, images: string[]) => (images.length ? images : supplied[slug] ? supplied[slug].map((c) => `/samples/${slug}--${c}.webp`) : photos[slug] ? [url(photos[slug])] : []);
export const kindPhoto = (art: string) => url(photos[kinds[art] ?? kinds.accessory]);
/** The owner's own round pictures for the category row (public/categories, 132 px, so keep them small on screen). */
export const categoryPhoto = (art: string) => (["laptop", "phone", "tablet", "watch", "audio", "desktop", "accessory"].includes(art) ? `/categories/${art}.png` : sized(kindPhoto(art), 264, 264));
/** Studio shots on white: blended into the frame colour so no white box shows. */
export const isStudioShot = (src: string) => src.startsWith("/samples/");
/** Where the picture of this colour is in the list, or -1. */
export const colourShot = (images: string[], colour: string) => images.findIndex((x) => isStudioShot(x) && x.endsWith(`--${colour.toLowerCase().replace(/[^a-z]+/g, "-")}.webp`));
export const isDemoPhoto = (src: string) => src.startsWith("https://images.unsplash.com/");
/** The same photo at the size it is shown, so small cards do not download large files. */
export const sized = (src: string, w: number, h = Math.round((w * 5) / 6)) => (isDemoPhoto(src) ? src.replace(/w=\d+&h=\d+/, `w=${w}&h=${h}`) : src);

/** The same studio picture with its white background removed (public/cutouts), or null for any other picture. */
export const cutout = (src: string | null | undefined) => (src && isStudioShot(src) ? src.replace("/samples/", "/cutouts/") : null);
/** The colour a product brings to the page. White text reads on every one of them. */
const stages: Record<string, string> = {
  "meghna-book-14": "#0a3bc4", "meghna-book-pro-16": "#26354a", "rupsha-note-15": "#40566e", "meghna-book-13-2024": "#8a5e00",
  "jonaki-9": "#345cb4", "jonaki-9-ultra": "#b23c06", "jonaki-lite": "#0b6a5e", "jonaki-8": "#2b3152",
  "shapla-pad-11": "#c41f62", "shapla-pad-pro-13": "#3a2fae", "projapoti-watch-3": "#6d4527", "tuntuni-buds": "#00739f",
  "tuntuni-studio": "#5553b0", "padma-one-24": "#4564bd", "padma-mini": "#59636f", "shuto-65w-charger": "#0b4f8a",
};
export const stageColor = (slug: string, hex: string) => stages[slug] ?? `color-mix(in oklab, ${hex} 45%, #031533)`;
