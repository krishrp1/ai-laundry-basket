import type { ServiceKey } from "@/config/pricing";

/** One photograph per service, shared by the home page's list and the services page. */
export const servicePhotos: Record<ServiceKey, { src: string; alt: string }> = {
  wash_fold: { src: "/images/wash-fold.webp", alt: "Stacks of crisply folded white linen." },
  wash_iron: { src: "/images/wash-iron.webp", alt: "Pressed shirt collars on wooden hangers." },
  steam_iron: { src: "/images/steam-iron.webp", alt: "A steam iron standing upright on an ironing board." },
  dry_cleaning: { src: "/images/dry-cleaning.webp", alt: "Jackets and shirts hanging on a rail." },
};
