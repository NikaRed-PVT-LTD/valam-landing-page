import { BlogPreview } from "@/components/sections/BlogPreview";
import { Compare } from "@/components/sections/Compare";
import { DataMap } from "@/components/sections/DataMap";
import { DownloadCta } from "@/components/sections/DownloadCta";
import { Faq } from "@/components/sections/Faq";
import { FeatureSplit } from "@/components/sections/FeatureSplit";
import { Hero } from "@/components/sections/Hero";
import { Plus } from "@/components/sections/Plus";
import { Showcase } from "@/components/sections/Showcase";

// Nine sections, alternating light and tint, ending on the download box.
// The video lives on /how-it-works (the hero's "Watch how it works" goes there).
export default function Home() {
  return (
    <>
      <Hero />
      <Compare />
      <FeatureSplit limit={4} />
      <Showcase />
      <DataMap />
      <Plus />
      <BlogPreview />
      <Faq limit={5} />
      <DownloadCta />
    </>
  );
}
