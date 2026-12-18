import { media } from "@/config/media";
import { content } from "@/config/content";
import { ScrollCinematic } from "@/components/home/ScrollCinematic";
import { HeroIntro } from "@/components/home/HeroIntro";
import { Manifesto } from "@/components/home/Manifesto";
import { ProductVideoShowcase } from "@/components/home/ProductVideoShowcase";
import { JacketCampaign } from "@/components/home/JacketCampaign";
import { CollectionTeaser } from "@/components/home/CollectionTeaser";

export default function Home() {
  return (
    <>
      {/* opening: the studio film scrubs with the scroll under the hero lettering */}
      <ScrollCinematic
        id="film"
        src={media.scroll.src}
        srcMobile={media.scroll.srcMobile}
        preview={media.scroll.preview}
        poster={media.scroll.poster}
        aspect={media.scroll.aspect}
        length={media.scroll.length}
        backdrop={media.scroll.backdrop}
        chapters={content.scroll.chapters}
        intro={<HeroIntro />}
        label="Presentación de la colección"
      />
      <Manifesto />
      <ProductVideoShowcase />
      <JacketCampaign />
      <CollectionTeaser />
    </>
  );
}
