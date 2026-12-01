import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "./newsletter-form";

const COLUMNS = [
  {
    heading: "INFORMATION",
    links: [
      { label: "SHIPPING POLICY", href: "/shipping-policy" },
      { label: "TERMS OF SERVICE", href: "/terms-of-service" },
    ],
  },
  {
    heading: "CONTACT",
    links: [
      { label: "CUSTOMERSUPPORT@SOULJIER.COM", href: "mailto:customersupport@souljier.com" },
    ],
  },
  {
    heading: "FOLLOW",
    links: [
      { label: "INSTAGRAM", href: "https://www.instagram.com/souljierr/" },
      { label: "TIKTOK", href: "https://www.tiktok.com/@souljierr?lang=en-GB" },
      { label: "X", href: "https://x.com/souljierr" },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="bg-white text-primary font-primary px-6 md:px-8 pt-10 md:pt-12 pb-6">
      <div className="flex flex-col md:flex-row md:justify-between gap-10">
        <NewsletterForm />

        <div className="grid grid-cols-2 md:flex gap-8 md:gap-16 lg:gap-24">
          {COLUMNS.map(({ heading, links }) => (
            <div key={heading}>
              <p className="text-[8px] md:text-[10px] tracking-widest text-primary/50 mb-2">
                {heading}
              </p>
              <ul className="flex flex-col gap-1">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="text-[9px] md:text-xs tracking-wide hover:text-secondary transition-colors break-all"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 mt-12 md:mt-16 text-[8px] md:text-[10px] tracking-widest">
        <Image src="/assets/LOGO26.png" width={28} height={36} alt="Souljier" className="w-5 md:w-7 h-auto" />
        <p className="text-center">NIGERIA EXCLUSIVELY VIA STREETSOUK.COM</p>
        <p>© 2026 SOULJIER</p>
      </div>
    </footer>
  );
};

export default Footer;
