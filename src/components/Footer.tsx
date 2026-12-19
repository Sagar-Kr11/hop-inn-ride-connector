import { Link } from "react-router-dom";

const cityNames = [
  "INDORE", "BHOPAL", "PUNE", "NAGPUR", "JAIPUR", "SURAT", "AHMEDABAD", "LUCKNOW",
];

const socialLinks = {
  email: "hello@hopinn.in",
};

const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      {/* City Marquee */}
      <div className="overflow-hidden border-b border-background/10 py-4">
        <div className="marquee-track flex whitespace-nowrap">
          {[...Array(4)].map((_, setIndex) =>
            cityNames.map((city, i) => (
              <span
                key={`${setIndex}-${i}`}
                className="mx-4 text-sm font-bold tracking-widest uppercase flex items-center gap-4"
              >
                {city}
                <span className="text-primary">•</span>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container px-4 py-16">
        <div className="grid md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-black tracking-tight mb-4">HOP-INN</h3>
            <p className="text-background/80 text-sm italic leading-relaxed max-w-xs">
              Shared auto transit for Indian cities. Pool-first, cost-split, eco-efficient urban mobility built for the streets.
            </p>
          </div>

          {/* Navigate */}
          <div>
            <h4 className="text-sm font-bold tracking-widest text-primary mb-6">NAVIGATE</h4>
            <nav aria-label="Footer navigation" className="space-y-4">
              <Link to="/" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                Home
              </Link>
              <Link to="/booking" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                Book a Ride
              </Link>
              <Link to="/auth?tab=driver&intent=register&next=/driver" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                Driver Registration
              </Link>
              <Link to="/driver" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                Driver Dashboard
              </Link>
              <Link to="/events" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                Events
              </Link>
              <Link to="/about" className="block text-sm text-background/80 hover:text-background transition-colors tracking-wide uppercase">
                About
              </Link>
            </nav>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-sm font-bold tracking-widest text-primary mb-6">CONNECT</h4>
            <a
              href={`mailto:${socialLinks.email}`}
              className="block text-sm text-background/80 hover:text-background transition-colors mb-6"
            >
              {socialLinks.email}
            </a>
            <a href="https://hop-inn-ride-buddy.lovable.app/" className="block break-words text-sm text-background/80 hover:text-background underline underline-offset-4">
              hop-inn-ride-buddy.lovable.app
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-background/10">
        <div className="container px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-background/80 tracking-wide">© HOP-INN 2026</p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
            <Link to="/privacy" className="text-xs text-background/80 hover:text-background transition-colors tracking-wide uppercase">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-xs text-background/80 hover:text-background transition-colors tracking-wide uppercase">
              Terms of Service
            </Link>
            <Link to="/safety" className="text-xs text-background/80 hover:text-background transition-colors tracking-wide uppercase">
              Safety
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
