import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, LogIn, Menu, X } from 'lucide-react';
import { scrollToSection } from '../../utils/scrollToSection';
import MobileMenu from './MobileMenu';

const Navbar = ({ scrolled, activeSection }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const menuItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'nosotros', label: 'Quiénes Somos' },
    { id: 'productos', label: 'Productos' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'contacto', label: 'Contacto' },
  ];

  const handleMenuClick = (id) => { scrollToSection(id); setIsMenuOpen(false); };
  const handleLoginClick = () => { setIsMenuOpen(false); navigate('/login'); };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'bg-slate-900/95 backdrop-blur-lg border-b border-blue-500/20' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-gradient-tech">TECNOLOGÍA M&J</span>
          </div>
          <div className="hidden lg:flex items-center space-x-6">
            {menuItems.map((item) => (
              <button key={item.id} onClick={() => scrollToSection(item.id)} className={`relative group text-sm xl:text-base transition ${activeSection === item.id ? 'text-blue-400 font-semibold' : 'text-white'}`}>
                {item.label}
                <span className={`absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full ${activeSection === item.id ? 'w-full' : ''}`}></span>
              </button>
            ))}
            <button onClick={() => navigate('/login')} className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 px-4 xl:px-6 py-2 rounded-full hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105 whitespace-nowrap">
              <LogIn className="w-4 h-4" />
              <span className="text-sm xl:text-base">Acceder</span>
            </button>
          </div>
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2 hover:bg-blue-500/10 rounded-lg transition">{isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
        </div>
      </div>
      {isMenuOpen && <MobileMenu menuItems={menuItems} onItemClick={handleMenuClick} onLoginClick={handleLoginClick} />}
    </nav>
  );
};

export default Navbar;
