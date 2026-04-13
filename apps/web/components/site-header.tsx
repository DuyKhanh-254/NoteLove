import Link from "next/link";
import { HeartIcon, SettingsIcon } from "./icons";

type SiteHeaderProps = {
  activeSection: "wall" | "calendar" | "love-days";
  variant?: "default" | "wall";
};

const navItems = [
  { id: "wall", label: "Wall", href: "/app" },
  { id: "calendar", label: "Calendar", href: "/app/calendar" },
  { id: "love-days", label: "Love Days", href: "/app/love-days" }
] as const;

export function SiteHeader({ activeSection, variant = "default" }: SiteHeaderProps) {
  return (
    <header className={`site-header site-header--${variant}`}>
      <div className="site-header__inner">
        <Link className="site-header__brand" href="/">
          {variant === "default" ? <span className="site-header__brand-copy">K&amp;A</span> : null}
          <span className="site-header__brand-mark">Memory Wall</span>
        </Link>
        <nav aria-label="Primary navigation" className="site-header__nav">
          {navItems.map((item) => (
            <Link
              className={`site-header__link ${
                activeSection === item.id ? "site-header__link--active" : ""
              }`}
              href={item.href}
              key={item.id}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__actions">
          <button aria-label="Favorites placeholder" className="site-header__icon-button" type="button">
            <HeartIcon />
          </button>
          <button aria-label="Settings placeholder" className="site-header__icon-button" type="button">
            <SettingsIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
