import type { ReactNode } from "react";
import { publicAsset } from "@/lib/assets";

const photos = [
  {
    sku: "112.06.007.07",
    name: "gear",
    src: "/stock-images/dana-112-06-007-07-front.webp",
    alt: "Шестерня Dana Spicer 112.06.007.07 — фото из каталога ACA",
    width: 1536,
    height: 1152,
  },
  {
    sku: "211.24.625.03",
    name: "tie",
    src: "/stock-images/dana-211-24-625-03.webp",
    alt: "Рулевая тяга Dana Spicer 211.24.625.03 в заводской упаковке",
    width: 1152,
    height: 1536,
  },
  {
    sku: "212.06.624.31",
    name: "shaft",
    src: "/stock-images/dana-212-06-624-31-shaft.webp",
    mobileSrc: "/stock-images/dana-212-06-624-31-joint.webp",
    alt: "Длинный вал с двойным шарниром Dana Spicer 212.06.624.31",
    width: 1152,
    height: 1536,
  },
] as const;

export default function DanaSpicerHero({ children }: { children: ReactNode }) {
  return (
    <section
      className="aca-landing-visual aca-dana-assortment"
      data-aca-landing-visual="dana-assortment"
      aria-label="Ассортимент Dana Spicer"
    >
      <div className="aca-landing-visual__copy">{children}</div>
      <figure className="aca-dana-assortment__photos">
        {photos.map(photo => (
          <span
            className={`aca-dana-assortment__photo aca-dana-assortment__photo--${photo.name}`}
            data-dana-hero-sku={photo.sku}
            key={photo.sku}
          >
            <picture>
              {"mobileSrc" in photo && (
                <source
                  media="(max-width: 767px)"
                  srcSet={publicAsset(photo.mobileSrc)}
                />
              )}
              <img
                src={publicAsset(photo.src)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="eager"
                decoding="async"
                fetchPriority={photo.name === "gear" ? "high" : "auto"}
              />
            </picture>
          </span>
        ))}
        <figcaption>Детали мостов и трансмиссий · фото из каталога ACA</figcaption>
      </figure>
    </section>
  );
}
