import { Link, useLocation } from 'react-router';
import { Home, Calendar, Settings, Building2, Menu, X, Grid3x3 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

export const Navbar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: t('navbar.spaces'), icon: Building2 },
    { path: '/reservations', label: t('navbar.reservations'), icon: Calendar },
    { path: '/admin', label: t('navbar.admin'), icon: Grid3x3 },
  ];

  return (
    <div className="navbar bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between w-full">
          {/* Logo - Left Side */}
          <div className="flex-1">
            <Link
              to="/"
              className="flex items-center gap-3 px-2 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500 p-2 rounded-lg flex-shrink-0 shadow-sm">
                <Building2 className="text-white" size={20} />
              </div>
              <div className="text-lg sm:text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500 bg-clip-text text-transparent">
                CoWork
              </div>
            </Link>
          </div>
          
          {/* Desktop Menu - Right Side */}
          <div className="hidden md:flex flex-none items-center gap-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all font-medium ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-gray-900 hover:text-gray-700'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-white' : 'text-gray-900'} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <LanguageSwitcher />
          </div>

          {/* Mobile Menu Button - Right Side */}
          <div className="md:hidden flex-none flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="btn btn-ghost btn-sm p-2 text-gray-900 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X size={24} className="text-gray-900" />
              ) : (
                <Menu size={24} className="text-gray-900" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon size={20} className={active ? 'text-white' : 'text-gray-900'} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
