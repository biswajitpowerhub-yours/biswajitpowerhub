import Image from "next/image";
import type { PublicAd } from "@/features/catalogue/public";

export function AdBanner({ ad, priority = false }: { ad: PublicAd; priority?: boolean }) {
  const mobile = ad.mobileUrl ?? ad.desktopUrl;
  const desktop = ad.desktopUrl ?? ad.mobileUrl;
  if (!mobile && !desktop) return null;

  const image = (
    <div className="relative aspect-[2/1] overflow-hidden rounded-2xl border border-border bg-white sm:aspect-[4/1]">
      {mobile ? (
        <Image
          src={mobile}
          alt={ad.title}
          fill
          priority={priority}
          sizes="100vw"
          className={desktop && desktop !== mobile ? "object-cover sm:hidden" : "object-cover"}
        />
      ) : null}
      {desktop && desktop !== mobile ? (
        <Image
          src={desktop}
          alt=""
          fill
          sizes="100vw"
          className="hidden object-cover sm:block"
        />
      ) : null}
    </div>
  );

  if (!ad.href) return image;
  const external = ad.href.startsWith("http");
  return (
    <a href={ad.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {image}
    </a>
  );
}
