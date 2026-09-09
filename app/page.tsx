import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="home">
      <Image className="homeImage" src="/images/trouve-hero-v2.png" alt="Woman wearing a sculptural oxblood vintage dress in a sunlit courtyard" fill priority sizes="100vw" />
      <div className="veil" />
      <header className="header">
        <nav className="nav navLeft" aria-label="Shop navigation">
          <Link href="/shop">New arrivals</Link><Link href="/shop">Shop</Link><a href="#">Collections</a>
        </nav>
        <a className="logo" href="#" aria-label="Trouvé home">TROUVÉ</a>
        <nav className="nav navRight" aria-label="Information navigation">
          <a href="#">About</a><a href="#">Search</a><a href="#">Bag (0)</a>
        </nav>
      </header>
      <nav className="mobileNav" aria-label="Mobile navigation"><Link href="/shop">Shop</Link><a href="#">About</a><a href="#">Bag (0)</a></nav>
      <footer className="homeFooter"><span>Luxury vintage, thoughtfully found</span><span>Los Angeles · Est. 2026</span></footer>
    </main>
  );
}
