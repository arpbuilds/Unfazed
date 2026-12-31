import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Profile" },
  { to: "/schedule", label: "Schedule" },
  { to: "/clients", label: "Clients" },
  { to: "/notes", label: "Notes" },
  { to: "/payments", label: "Payments" },
  { to: "/messages", label: "Messages" },
  { to: "/analytics", label: "Analytics" },
];

const Layout = ({ children }) => {
  const { therapist, logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  const navLinkClass = (isActive) =>
    `px-3 py-1.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? "bg-[#EBF1EE] text-[#1E3A34]"
        : "text-[#5C6660] hover:text-[#1E2421] hover:bg-[#F7F7F4]"
    }`;

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1E2421] flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E5E7E2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <span className="w-8 h-8 rounded-xl bg-[#1E3A34] text-white flex items-center justify-center font-serif text-base font-semibold tracking-tight group-hover:bg-[#3F6A5A] transition-colors">
              U
            </span>
            <span className="font-serif text-xl font-semibold text-[#1E3A34] tracking-tight">
              Unfazed
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navLinkClass(isActive)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {therapist?.slug && (
              <a
                href={`/${therapist.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E3A34] text-sm font-medium transition-colors"
              >
                Public Page
                <svg
                  className="w-3.5 h-3.5 text-[#5C6660]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 rounded-xl border border-[#E5E7E2] bg-white hover:bg-[#FDECEC] hover:border-[#F5CECE] hover:text-[#9E2A2B] text-[#5C6660] text-sm font-medium transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E5E7E2] bg-white text-[#1E2421] hover:bg-[#F7F7F4] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Collapsible Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#1E2421]/30 backdrop-blur-[1px]"
            onClick={closeMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[82vw] bg-white border-r border-[#E5E7E2] flex flex-col justify-between p-5 shadow-xl">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E7E2]">
                <Link
                  to="/dashboard"
                  onClick={closeMobile}
                  className="flex items-center gap-2.5"
                >
                  <span className="w-8 h-8 rounded-xl bg-[#1E3A34] text-white flex items-center justify-center font-serif text-base font-semibold">
                    U
                  </span>
                  <span className="font-serif text-xl font-semibold text-[#1E3A34]">
                    Unfazed
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={closeMobile}
                  aria-label="Close menu"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5C6660] hover:bg-[#F7F7F4] cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {therapist?.name && (
                <div className="mb-4 px-3 py-2.5 rounded-xl bg-[#F7F7F4] border border-[#E5E7E2]">
                  <p className="text-sm font-semibold text-[#1E2421] truncate">
                    {therapist.name}
                  </p>
                  <p className="text-xs text-[#5C6660] truncate">
                    {therapist.email}
                  </p>
                </div>
              )}

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMobile}
                      className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#EBF1EE] text-[#1E3A34]"
                          : "text-[#5C6660] hover:text-[#1E2421] hover:bg-[#F7F7F4]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 mt-4 border-t border-[#E5E7E2] flex flex-col gap-2">
              {therapist?.slug && (
                <a
                  href={`/${therapist.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobile}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E3A34] text-sm font-medium transition-colors"
                >
                  Public Page
                  <svg
                    className="w-3.5 h-3.5 text-[#5C6660]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  logout();
                }}
                className="w-full px-4 py-2 rounded-xl border border-[#E5E7E2] bg-white hover:bg-[#FDECEC] hover:border-[#F5CECE] hover:text-[#9E2A2B] text-[#5C6660] text-sm font-medium transition-colors cursor-pointer"
              >
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Page Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
