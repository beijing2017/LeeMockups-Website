import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { getSeoCatalogData } from "@/lib/catalog-seo";
import { getMockupCategories } from "@/lib/mockup-categories";

type SiteNavProps = { current?: "help" | "mockups" | "free-mockups" | "order-download" | "guides" };

export async function SiteNav({ current }: SiteNavProps) {
  const { products } = await getSeoCatalogData();
  const categories = getMockupCategories(products);
  return <nav className="nav shell">
          <Link className="brand" href="/"><Image src="/leemockups-symbol.png" width={38} height={38} alt="" /><span>LeeMockups</span></Link>
    <div className="nav-links">
      <Link href="/free-mockups/" aria-current={current === "free-mockups" ? "page" : undefined}>Free Mockups</Link>
      <div className="nav-library">
        <div className="nav-library-menu">
          <button className="nav-library-trigger" type="button" aria-haspopup="true">Video Mockups <ChevronDown size={14} aria-hidden="true" /></button>
          <div className="nav-library-options">
            <Link href="/mockups/">All</Link>
            {categories.map(({ slug, label }) => <Link href={`/mockups/${slug}/`} key={slug}>{label}</Link>)}
          </div>
        </div>
      </div>
      <Link href="/composer/">Mockup Generator</Link>
      <Link href="/#how">How it works</Link>
      <Link href="/#features">Features</Link>
      <Link href="/guides/" aria-current={current === "guides" ? "page" : undefined}>Guides</Link>
      <Link href="/help/" aria-current={current === "help" ? "page" : undefined}>Help</Link>
    </div>
  </nav>;
}


