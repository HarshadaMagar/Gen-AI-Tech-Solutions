import { useState } from "react";
import BrandLogo from "../common/BrandLogo.jsx";

function SearchIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function Navbar({
  cartCount = 0,
  user,
  onCartClick,
  onLoginClick,
  onLogout,
  onSearchChange,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleDropdown = (name) => {
    setOpenDropdown((current) => (current === name ? "" : name));
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenDropdown("");
  };

  const navClass = isMenuOpen
    ? "absolute inset-x-0 top-full block border-b border-brand-border bg-brand-page px-4 pb-5 shadow-xl lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
    : "hidden lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none";

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-page/95 text-brand-text shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          aria-label="Gen AI Tech Solutions home"
          className="shrink-0 rounded-xl"
          href="#home"
          onClick={closeMenu}
        >
          <BrandLogo />
        </a>

        <nav aria-label="Main navigation" className={navClass} id="main-menu">
          <ul className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-1">
            <li>
              <a
                aria-current="page"
                className="block rounded-full bg-brand-gold/20 px-4 py-2 text-sm font-bold text-brand-highlight transition hover:bg-brand-gold/30"
                href="#home"
                onClick={closeMenu}
              >
                Home
              </a>
            </li>
            <li>
              <a
                className="block rounded-full px-4 py-2 text-sm font-semibold text-brand-text transition hover:bg-brand-section hover:text-brand-highlight"
                href="#courses"
                onClick={closeMenu}
              >
                Courses
              </a>
            </li>
            <li className="relative">
              <button
                aria-expanded={openDropdown === "materials"}
                className="flex w-full items-center gap-1 rounded-full px-4 py-2 text-left text-sm font-semibold text-brand-text transition hover:bg-brand-section hover:text-brand-highlight lg:w-auto"
                onClick={() => toggleDropdown("materials")}
                type="button"
              >
                Study Materials <span aria-hidden="true">⌄</span>
              </button>
              {openDropdown === "materials" && (
                <div
                  className="static mt-1 rounded-2xl border border-brand-border bg-white p-2 shadow-xl lg:absolute lg:left-0 lg:top-full lg:mt-2 lg:w-56"
                  role="menu"
                >
                  <a
                    className="block rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-section hover:text-brand-highlight"
                    href="#study-materials"
                    onClick={closeMenu}
                    role="menuitem"
                  >
                    PDF Books
                  </a>
                  <a
                    className="block rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-section hover:text-brand-highlight"
                    href="#full-stack-ai-engineering-roadmap"
                    onClick={closeMenu}
                    role="menuitem"
                  >
                    Full Stack AI Roadmap
                  </a>
                </div>
              )}
            </li>
            <li>
              <a
                className="block rounded-full px-4 py-2 text-sm font-semibold text-brand-text transition hover:bg-brand-section hover:text-brand-highlight"
                href="#why-learn"
                onClick={closeMenu}
              >
                Projects
              </a>
            </li>
            <li className="relative">
              <button
                aria-expanded={openDropdown === "resources"}
                className="flex w-full items-center gap-1 rounded-full px-4 py-2 text-left text-sm font-semibold text-brand-text transition hover:bg-brand-section hover:text-brand-highlight lg:w-auto"
                onClick={() => toggleDropdown("resources")}
                type="button"
              >
                Resources <span aria-hidden="true">⌄</span>
              </button>
              {openDropdown === "resources" && (
                <div
                  className="static mt-1 rounded-2xl border border-brand-border bg-white p-2 shadow-xl lg:absolute lg:left-0 lg:top-full lg:mt-2 lg:w-56"
                  role="menu"
                >
                  <a
                    className="block rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-section hover:text-brand-highlight"
                    href="#study-materials"
                    onClick={closeMenu}
                    role="menuitem"
                  >
                    PDF Notes
                  </a>
                  <a
                    className="block rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-section hover:text-brand-highlight"
                    href="#why-learn"
                    onClick={closeMenu}
                    role="menuitem"
                  >
                    Why Learn With Us
                  </a>
                </div>
              )}
            </li>
            <li>
              <a
                className="block rounded-full px-4 py-2 text-sm font-semibold text-brand-text transition hover:bg-brand-section hover:text-brand-highlight"
                href="#about"
                onClick={closeMenu}
              >
                About Us
              </a>
            </li>
            {isMenuOpen && (
              <li className="mt-3 lg:hidden">
                <button
                  className="w-full rounded-full bg-brand-gold px-4 py-2.5 text-sm font-semibold text-brand-gold-text transition hover:bg-brand-gold-hover"
                  onClick={() => {
                    closeMenu();
                    user ? onLogout?.() : onLoginClick?.();
                  }}
                  type="button"
                >
                  ♙ <span className="ml-1">{user ? "Sign out" : "Login / Sign Up"}</span>
                </button>
              </li>
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isSearchOpen && (
            <input
              aria-label="Search study materials"
              autoFocus
              className="fixed left-4 top-[84px] z-[60] w-[calc(100vw-2rem)] rounded-full border border-brand-border bg-white px-4 py-3 text-sm text-brand-text shadow-xl outline-none placeholder:text-brand-muted focus:border-brand-highlight sm:left-auto sm:right-4 sm:w-72"
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder="Search PDF notes"
              role="searchbox"
              type="search"
            />
          )}
          <button
            aria-expanded={isSearchOpen}
            aria-label={isSearchOpen ? "Close search" : "Search"}
            className="grid h-10 w-10 place-items-center rounded-full text-brand-highlight transition hover:bg-brand-section"
            onClick={() => {
              const nextIsOpen = !isSearchOpen;
              setIsSearchOpen(nextIsOpen);
              if (!nextIsOpen) onSearchChange?.("");
            }}
            type="button"
          >
            <span className="h-5 w-5">
              <SearchIcon />
            </span>
          </button>
          <button
            aria-label={`Cart, ${cartCount} items`}
            className="relative grid h-10 w-10 place-items-center rounded-full text-lg text-brand-dark transition hover:bg-brand-section"
            onClick={onCartClick}
            type="button"
          >
            <span aria-hidden="true">🛒</span>
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full border border-brand-border bg-white px-1 text-[10px] font-bold text-brand-dark">
                {cartCount}
              </span>
            )}
          </button>
          <button
            className="hidden rounded-full border border-brand-gold px-4 py-2.5 text-sm font-semibold text-brand-highlight transition hover:bg-brand-gold hover:text-brand-gold-text sm:inline-flex"
            onClick={user ? onLogout : onLoginClick}
            type="button"
          >
            <span aria-hidden="true" className="mr-1.5">♙</span>
            {user ? "Sign out" : "Login / Sign Up"}
          </button>
          <button
            aria-controls="main-menu"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-xl text-2xl text-brand-dark transition hover:bg-brand-section lg:hidden"
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
            type="button"
          >
            <span aria-hidden="true">{isMenuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
