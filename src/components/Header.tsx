import { Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import logoAsset from "@/assets/hop-inn-logo.png.asset.json";
import { useState } from "react";
const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { to: "/", label: "Home" },
    { to: "/driver", label: "Dashboard" },
    { to: "/auth?tab=driver&intent=register&next=/driver", label: "Driver Registration" },
    { to: "/events", label: "Events" },
    { to: "/about", label: "About" },
    { to: "/safety", label: "Safety" },
  ];
  return <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logoAsset.url} alt="Hop-Inn logo" className="h-10 w-10 rounded-full object-cover" />
          <span className="text-xl font-bold text-foreground">Hop-Inn</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="text-sm font-medium text-foreground hover:underline underline-offset-4 transition-colors">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="min-h-11 min-w-11">
            <Link to="/auth" aria-label="Account">
              <User aria-hidden="true" className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden min-h-11 min-w-11" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}>
            <Menu aria-hidden="true" className="h-5 w-5" />
          </Button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="lg:hidden border-t border-border bg-card px-4 py-2">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setMenuOpen(false)} className="block py-3 text-sm font-medium text-foreground hover:underline underline-offset-4">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>;
};
export default Header;