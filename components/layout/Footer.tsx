import Link from "next/link";
import { FiFacebook, FiInstagram, FiTwitter } from "react-icons/fi";
import { CopyrightYear } from "./copyright-year";
const columns = [
  {
    title: "Shop",
    links: [
      { href: "/books", label: "All books" },
      { href: "/categories", label: "Categories" },
      { href: "/new-arrivals", label: "New arrivals" },
      { href: "/bestsellers", label: "Bestsellers" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/blog", label: "Journal" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/faq", label: "FAQ" },
    ],
  },
];

const socials = [
  { href: "https://instagram.com", label: "Instagram", icon: FiInstagram },
  { href: "https://twitter.com", label: "Twitter", icon: FiTwitter },
  { href: "https://facebook.com", label: "Facebook", icon: FiFacebook },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container-luxe py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="font-serif text-3xl text-gold-gradient">
              Readify
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Carefully chosen books, delivered to your door and wrapped like
              gifts.
            </p>
            <div className="mt-6 flex max-w-sm gap-2">
              <input
                type="email"
                placeholder="Your email"
                aria-label="Email address"
                className="input-luxe"
              />
              <button type="button" className="btn-gold shrink-0">
                Subscribe
              </button>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="font-serif text-lg">{column.title}</h4>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-gold"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <hr className="divider-gold my-10" />

        <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
          <p>
            © <CopyrightYear /> Readify. All rights reserved.
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="rounded-md p-2 transition-colors hover:text-gold"
              >
                <Icon className="size-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
