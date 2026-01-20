import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { apiClient } from '@/api/apiClient';
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, Menu, X, Phone, Mail, MapPin, 
  Facebook, Instagram, Twitter, Linkedin,
  ChevronRight, Home, Building, Users, MessageSquare, Scale, BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import WhatsAppButton from '@/components/WhatsAppButton';
import AIAssistant from '@/components/AIAssistant';
import AgentAIAssistant from '@/components/AgentAIAssistant';
import { ComparisonProvider, useComparison } from '@/components/ComparisonContext';

function LayoutContent({ children, currentPageName }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAgent, setIsAgent] = useState(false);
  const [agentId, setAgentId] = useState(null);
  const navigate = useNavigate();
  const { selectedProperties } = useComparison();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const getUser = async () => {
      // First check if there's a token before making API call
      const token = localStorage.getItem('authToken');
      if (!token) {
        // No token, user is not logged in
        return;
      }
      
      try {
        const user = await apiClient.auth.me();
        if (isMounted && user) {
          setCurrentUser(user);
          
          try {
            const agents = await apiClient.entities.Agent.filter({ email: user.email });
            if (isMounted && agents && agents.length > 0) {
              setIsAgent(true);
              setAgentId(agents[0].id);
            }
          } catch (agentErr) {
            console.log('Could not fetch agent info');
          }
        }
      } catch (e) {
        // User not logged in or token expired
        if (isMounted) {
          console.log('User not authenticated or token expired');
          // Clear invalid token
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
        }
      }
    };
    
    getUser();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const navLinks = [
    { name: 'Home', page: 'Home', icon: Home },
    { name: 'Properties', page: 'Properties', icon: Building },
    { name: 'Agents', page: 'Agents', icon: Users },
    { name: 'Locations', page: 'Locations', icon: MapPin },
    { name: 'About', page: 'About', icon: Users },
    { name: 'Contact', page: 'Contact', icon: MessageSquare },
    { name: 'Compare', page: 'Compare/Properties', icon: Scale, badge: selectedProperties.length }
  ];

  const isHome = currentPageName === 'Home';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="hidden lg:block bg-[#1a365d] text-white py-2">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-6">
            <a href="tel:+923001234567" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
              <Phone className="w-4 h-4" />
              +92 300 1234567
            </a>
            <a href="mailto:info@olympicestate.com" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
              <Mail className="w-4 h-4" />
              info@olympicestate.com
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              DHA Phase 6, Karachi
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-white shadow-lg' 
          : 'bg-transparent'
      }`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Building2 className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg sm:text-xl font-bold text-[#1a365d]">
                  The Olympic Estate
                </h1>
                <p className="text-xs text-gray-500">
                  Premium Properties in DHA
                </p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-lg font-bold text-[#1a365d]">
                  Olympic Estate
                </h1>
              </div>
            </Link>

            {/* Desktop Navigation - Centered */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-8 flex-1 justify-center">
              {navLinks.map(link => (
                <Link
                  key={link.page}
                  to={createPageUrl(link.page)}
                  className={`font-medium text-sm xl:text-base transition-colors hover:text-amber-500 relative ${
                    (currentPageName === 'Compare Properties' && link.name === 'Compare') || currentPageName === link.page
                      ? 'text-amber-500' 
                      : scrolled || !isHome ? 'text-gray-700' : 'text-white'
                  }`}
                >
                  <span className="hidden xl:inline">{link.name}</span>
                  <span className="xl:hidden">
                    {link.name === 'Properties' ? 'Props' : 
                     link.name === 'Compare' ? 'Comp' : 
                     link.name.substring(0, 3)}
                  </span>
                  {link.badge > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-4 w-4 xl:h-5 xl:px-1.5 bg-amber-500 text-white text-[10px] xl:text-xs flex items-center justify-center">
                      {link.badge}
                    </Badge>
                  )}
                </Link>
              ))}
              {currentUser?.role === 'admin' && (
                <Link
                  to={createPageUrl('AdminDashboard')}
                  className={`font-medium text-sm xl:text-base transition-colors hover:text-amber-500 ${
                    currentPageName?.startsWith('Admin') 
                      ? 'text-amber-500' 
                      : scrolled || !isHome ? 'text-gray-700' : 'text-white'
                  }`}
                >
                  <span className="hidden xl:inline">Admin</span>
                  <span className="xl:hidden">Adm</span>
                </Link>
              )}
              {isAgent && (
                <>
                  <Link
                    to={createPageUrl('AgentDashboard')}
                    className={`font-medium text-sm xl:text-base transition-colors hover:text-amber-500 ${
                      currentPageName === 'AgentDashboard' 
                        ? 'text-amber-500' 
                        : scrolled || !isHome ? 'text-gray-700' : 'text-white'
                    }`}
                  >
                    <span className="hidden xl:inline">Dashboard</span>
                    <span className="xl:hidden">Dash</span>
                  </Link>
                  <Link
                    to={createPageUrl('AgentCRM')}
                    className={`font-medium text-sm xl:text-base transition-colors hover:text-amber-500 ${
                      currentPageName === 'AgentCRM' 
                        ? 'text-amber-500' 
                        : scrolled || !isHome ? 'text-gray-700' : 'text-white'
                    }`}
                  >
                    <span className="hidden xl:inline">CRM</span>
                    <span className="xl:hidden">CRM</span>
                  </Link>
                </>
              )}
            </nav>

            {/* Right Side Actions */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {currentUser ? (
                <Button 
                  onClick={() => apiClient.auth.logout(createPageUrl('Home'))}
                  variant="outline"
                  className="rounded-full px-3 xl:px-6 text-sm xl:text-base h-8 xl:h-10"
                >
                  <span className="hidden xl:inline">Logout</span>
                  <span className="xl:hidden">Out</span>
                </Button>
              ) : (
                <div className="flex gap-1 xl:gap-2">
                  <Button 
                    onClick={() => apiClient.auth.redirectToLogin(window.location.pathname)}
                    variant="outline"
                    className="rounded-full px-3 xl:px-6 text-sm xl:text-base h-8 xl:h-10"
                  >
                    <span className="hidden xl:inline">Login</span>
                    <span className="xl:hidden">In</span>
                  </Button>
                  <Button 
                    onClick={() => navigate(createPageUrl('Register'))}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-full px-3 xl:px-6 text-sm xl:text-base h-8 xl:h-10 shadow-lg shadow-amber-500/30"
                  >
                    <span className="hidden xl:inline">Register</span>
                    <span className="xl:hidden">Reg</span>
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" className={scrolled || !isHome ? 'text-gray-700' : 'text-white'}>
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-80 p-0 max-w-[100vw]">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <span className="font-bold text-[#1a365d]">The Olympic Estate</span>
                    </div>
                  </div>
                  <nav className="flex-1 p-4">
                    {navLinks.map(link => (
                      <Link
                        key={link.page}
                        to={createPageUrl(link.page)}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl mb-1 transition-colors ${
                          currentPageName === link.page
                            ? 'bg-amber-50 text-amber-600' 
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <link.icon className="w-5 h-5" />
                          {link.name}
                        </div>
                        {link.badge > 0 && (
                          <Badge className="bg-amber-500 text-white h-5 px-2 text-xs">
                            {link.badge}
                          </Badge>
                        )}
                      </Link>
                    ))}
                    {currentUser?.role === 'admin' && (
                      <Link
                        to={createPageUrl('AdminDashboard')}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-colors ${
                          currentPageName?.startsWith('Admin') 
                            ? 'bg-amber-50 text-amber-600' 
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Building2 className="w-5 h-5" />
                        Admin Panel
                      </Link>
                    )}
                    {isAgent && (
                      <>
                        <Link
                          to={createPageUrl('AgentDashboard')}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-colors ${
                            currentPageName === 'AgentDashboard' 
                              ? 'bg-amber-50 text-amber-600' 
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <BarChart3 className="w-5 h-5" />
                          Dashboard
                        </Link>
                        <Link
                          to={createPageUrl('AgentCRM')}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-colors ${
                            currentPageName === 'AgentCRM' 
                              ? 'bg-amber-50 text-amber-600' 
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <Users className="w-5 h-5" />
                          CRM
                        </Link>
                      </>
                    )}
                  </nav>
                  <div className="p-4 border-t space-y-2">
                    {currentUser ? (
                      <Button 
                        onClick={() => { apiClient.auth.logout(createPageUrl('Home')); setMobileOpen(false); }}
                        variant="outline"
                        className="w-full rounded-xl h-12"
                      >
                        Logout
                      </Button>
                    ) : (
                      <>
                        <Button 
                          onClick={() => { apiClient.auth.redirectToLogin(window.location.pathname); setMobileOpen(false); }}
                          variant="outline"
                          className="w-full rounded-xl h-12"
                        >
                          Login
                        </Button>
                        <Button 
                          onClick={() => { navigate(createPageUrl('Register')); setMobileOpen(false); }}
                          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl h-12"
                        >
                          Register
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* WhatsApp Floating Button */}
      <WhatsAppButton />

      {/* AI Assistant */}
      {isAgent ? <AgentAIAssistant /> : <AIAssistant />}

      {/* Footer */}
      <footer className="bg-[#1a365d] text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
            {/* About */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
                  <Building2 className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">The Olympic Estate</h3>
                  <p className="text-gray-400 text-sm">Premium Properties</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Your trusted partner for premium real estate in DHA Karachi. 
                We specialize in helping you find your dream property in the most prestigious areas.
              </p>
              <div className="flex gap-3 mt-6">
                {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-amber-500 transition-colors">
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-lg mb-6">Quick Links</h4>
              <ul className="space-y-3">
                {navLinks.map(link => (
                  <li key={link.page}>
                    <Link 
                      to={createPageUrl(link.page)}
                      className="text-gray-400 hover:text-amber-400 transition-colors flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Areas */}
            <div>
              <h4 className="font-semibold text-lg mb-6">Popular Areas</h4>
              <ul className="space-y-3">
                {['DHA Phase 5', 'DHA Phase 6', 'DHA Phase 7', 'DHA Phase 8', 'Creek Vista', 'Emaar Crescent Bay'].map(area => (
                  <li key={area}>
                    <Link 
                      to={createPageUrl(`Properties?location=${encodeURIComponent(area)}`)}
                      className="text-gray-400 hover:text-amber-400 transition-colors flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4" />
                      {area}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-lg mb-6">Contact Us</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-400 mt-0.5" />
                  <span className="text-gray-400">DHA Phase 6, Khayaban-e-Shahbaz, Karachi</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-amber-400" />
                  <a href="tel:+923001234567" className="text-gray-400 hover:text-amber-400">+92 300 1234567</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-amber-400" />
                  <a href="mailto:info@olympicestate.com" className="text-gray-400 hover:text-amber-400">info@olympicestate.com</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-gray-400 text-sm">
            <p>© {new Date().getFullYear()} The Olympic Estate. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <ComparisonProvider>
      <LayoutContent children={children} currentPageName={currentPageName} />
    </ComparisonProvider>
  );
}