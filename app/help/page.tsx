import { WorkflowDemo } from "@/components/workflow-demo";
import { getSeoCatalogData } from "@/lib/catalog-seo";
import { social } from "@/lib/search-metadata";
import Image from "next/image";
import Link from "next/link";
import { FileImage, HelpCircle, KeyRound, Play, ShieldCheck } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { PolicyLinks } from "@/components/policy-links";

const faqs = [
  ["Is this a subscription?", "No. Paid mockups are purchased individually with a one-time payment. Your purchase covers the selected scene, not the whole library."],
  ["Can I use a purchased scene with another design?", "Yes. Open the purchased scene, replace your artwork, adjust its placement, and generate again. Each generation provides an MP4 video and five matching still images."],
  ["Can I use the exported results in my shop?", "Yes. Exported videos and images may be used for commercial product listings, advertising, and client presentations under the Terms of Service. The original mockup itself may not be redistributed."],
  ["What do I need before I start?", "Choose a mockup and prepare your artwork as a PNG or JPG. Generation runs in your browser; there is no app to install."],
  ["How do I create a paid mockup?", "Complete checkout, then use Create video online from your verified purchase. Keep your Creem receipt in case you need help accessing your purchase."],
  ["My artwork looks cropped. What should I do?", "Use the artwork placement controls to move and resize your design. The recommended image size is shown beside the upload area."],
  ["Where are my finished files?", "After creation, use Download video. The five still images appear beside or below the video preview and can be saved separately."],
  ["Does LeeMockups upload my artwork?", "Your selected artwork stays in your browser while you preview and create your video. It is not uploaded to LeeMockups."],
  ["The creator does not load. What should I send to support?", "Include the mockup name, your browser, the error message or a screenshot, and your order number if it is a paid mockup. Please do not send private artwork unless you choose to."],
];

export const metadata = {
  title: { absolute: "LeeMockups Help with Uploads, Purchases and Downloads" },
  description: "Find answers about artwork files, browser support, saved purchases and downloading your finished mockup.",
  ...social("LeeMockups Help with Uploads, Purchases and Downloads", "Find answers about artwork files, browser support, saved purchases and downloading your finished mockup.", "/help/"),
  alternates: { canonical: "/help/" },
};

export default async function HelpPage() {
  const { products } = await getSeoCatalogData();
  const freeSamples = products.filter((product) => product.isFree).slice(0, 3);
  return <main className="help-page">
  <SiteNav current="help" />
  <header className="help-hero shell"><span className="help-mark"><HelpCircle/></span><div><p>LEEMOCKUPS HELP CENTER</p><h1>Start with confidence.</h1><span>From choosing a mockup to your first finished video.</span></div></header>
  <section className="quick-start shell" id="how"><div className="section-heading"><span>FIRST TIME HERE?</span><h2>Your first mockup, step by step.</h2></div><div className="quick-grid">
    <article><b>1</b><Play/><h3>Choose a mockup</h3><p><Link href="/mockups/">Browse the library</Link> and choose a free or paid design.</p></article>
    <article><b>2</b><FileImage/><h3>Add your artwork</h3><p>Open the online creator and select a PNG or JPG. Move and resize your design in the placement area.</p></article>
    <article><b>3</b><Play/><h3>Create your video</h3><p>Check the preview, then create your MP4 video and five still images in the browser.</p></article>
    <article><b>4</b><ShieldCheck/><h3>Save your files</h3><p>Download your finished video and stills for your product listings.</p></article>
  </div></section>
    <section className="workflow-section shell" id="demo"><div className="workflow-heading"><div><span className="section-tag">WATCH THE REAL WORKFLOW</span><h2>From your artwork<br />to a moving mockup.</h2></div><div><p>Follow the complete walkthrough, then try it with your own design. No Photoshop or 3D software to install.</p><a className="text-link" href="https://www.youtube.com/watch?v=sFGsWJYoUrc" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div></div><WorkflowDemo /><div className="free-try-heading" id="try-free"><h3>Try before you buy.</h3><p>These scenes are free to use. Add a PNG or JPG, adjust the design, and export your video and still images. No payment required.</p></div><div className="free-try-grid">{freeSamples.map((product) => <a className="free-try-card" key={product.sku} href={`/composer/?sku=${encodeURIComponent(product.sku)}`}><img src={`https://downloads.leemockups.com/${product.thumbnailPath}?v=${encodeURIComponent(product.assetVersion || "1")}`} alt={product.name} loading="lazy" /><div><span>FREE MOCKUP</span><h4>{product.name}</h4><strong>Try this scene →</strong></div></a>)}</div><p className="workflow-note">Generation time depends on your device and browser. Use a free scene to check the workflow on your computer.</p></section>
  <section className="faq shell"><div className="section-heading"><span>QUICK ANSWERS</span><h2>Common questions.</h2></div><div className="faq-list">{faqs.map(([q,a],i)=><details key={q} open={i===0}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>
  <section className="support shell"><KeyRound/><div><h2>Need access to a website purchase?</h2><p>If you changed browsers or cleared your browser data, <Link href="/order-download/">verify your Creem website order</Link> using your order number and checkout email. This is for purchases made on leemockups.com, not marketplace orders.</p></div></section>
  <section className="support shell"><HelpCircle/><div><h2>Still stuck?</h2><p>Take a screenshot of what you see and email <a href="mailto:support@leemockups.com">support@leemockups.com</a> with the mockup name and your order details if applicable.</p></div></section>
  <footer className="shell"><div className="brand"><Image src="/leemockups-symbol.png" width={34} height={34} alt=""/><span>LeeMockups</span></div><PolicyLinks /><span>© 2026 LeeMockups</span></footer>
</main> }
