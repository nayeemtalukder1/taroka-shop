/**
 * Stand-in photos for the sample catalogue, from Unsplash (free licence, https://unsplash.com/license).
 * They show only until the owner uploads a photo for the product in the admin panel.
 */
const photos: Record<string, string> = {
  "meghna-book-14": "photo-1655226569940-b0ed83f6e268", "meghna-book-pro-16": "photo-1785245566050-8aaa947c74b8",
  "rupsha-note-15": "photo-1588872657578-7efd1f1555ed", "meghna-book-13-2024": "photo-1640551497504-ec05b9e50b50",
  "jonaki-9": "photo-1784407097298-759eb54e8aeb", "jonaki-9-ultra": "photo-1598900945589-dbd8084ed2af",
  "jonaki-lite": "photo-1722834228772-01d16b9bf83b", "jonaki-8": "photo-1505468726633-0069fc52f4b9",
  "shapla-pad-11": "photo-1658158247927-c8ad96f47a18", "shapla-pad-pro-13": "photo-1740591318085-092777c9c9ea",
  "projapoti-watch-3": "photo-1569411032431-07598b0012c2", "tuntuni-buds": "photo-1755182529034-189a6051faae",
  "tuntuni-studio": "photo-1628329567705-f8f7150c3cff", "padma-one-24": "photo-1527443224154-c4a3942d3acf",
  "padma-mini": "photo-1758857087633-938527980d5e", "shuto-65w-charger": "photo-1770417999483-e5a313b33468",
};
/** One photo for each kind of gadget, for banners and categories without a picture. */
const kinds: Record<string, string> = { laptop: "rupsha-note-15", phone: "jonaki-lite", tablet: "shapla-pad-11", watch: "projapoti-watch-3", audio: "tuntuni-studio", desktop: "padma-one-24", accessory: "shuto-65w-charger" };

const url = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=1200&h=1000`;
export const withPhotos = (slug: string, images: string[]) => (images.length || !photos[slug] ? images : [url(photos[slug])]);
export const kindPhoto = (art: string) => url(photos[kinds[art] ?? kinds.accessory]);
/** The owner's own round pictures for the category row (public/categories, 132 px, so keep them small on screen). */
export const categoryPhoto = (art: string) => (["laptop", "phone", "tablet", "watch", "audio", "accessory"].includes(art) ? `/categories/${art}.png` : sized(kindPhoto(art), 264, 264));
export const isDemoPhoto = (src: string) => src.startsWith("https://images.unsplash.com/");
/** The same photo at the size it is shown, so small cards do not download large files. */
export const sized = (src: string, w: number, h = Math.round((w * 5) / 6)) => (isDemoPhoto(src) ? src.replace(/w=\d+&h=\d+/, `w=${w}&h=${h}`) : src);
