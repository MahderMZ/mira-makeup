import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const Footer = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-gray-50 dark:bg-gray-950 pt-16 pb-8 text-gray-700 dark:text-gray-300 transition-colors duration-300 border-t border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
        
        {/* Brand */}
        <div className="space-y-4">
          <Link to="/" className="text-3xl font-display font-semibold tracking-wide text-gray-900 dark:text-white">
            Mira <span className="text-primary-500">Makeup</span>
          </Link>
          <p className="text-sm leading-relaxed mt-4">
            Enhancing your natural beauty with premium makeup services for weddings, parties, and editorial shoots.
          </p>
          <div className="flex justify-center md:justify-start space-x-4 mt-6">
            <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-primary-500 font-bold transition-colors transform hover:scale-110">IG</a>
            <a href={settings.facebook} target="_blank" rel="noreferrer" className="hover:text-primary-500 font-bold transition-colors transform hover:scale-110">FB</a>
            <a href={settings.twitter} target="_blank" rel="noreferrer" className="hover:text-primary-500 font-bold transition-colors transform hover:scale-110">TW</a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link to="/about" className="hover:text-primary-500 transition-colors">About Us</Link></li>
            <li><Link to="/services" className="hover:text-primary-500 transition-colors">Services</Link></li>
            <li><Link to="/gallery" className="hover:text-primary-500 transition-colors">Gallery</Link></li>
            <li><Link to="/booking" className="hover:text-primary-500 transition-colors">Book Appointment</Link></li>
            <li><Link to="/contact" className="hover:text-primary-500 transition-colors">Contact</Link></li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Services</h4>
          <ul className="space-y-2 text-sm font-medium">
            <li className="hover:text-primary-500 cursor-pointer transition-colors">Bridal Makeup</li>
            <li className="hover:text-primary-500 cursor-pointer transition-colors">Party Makeup</li>
            <li className="hover:text-primary-500 cursor-pointer transition-colors">Editorial & Photoshoot</li>
            <li className="hover:text-primary-500 cursor-pointer transition-colors">Makeup Classes</li>
            <li className="hover:text-primary-500 cursor-pointer transition-colors">Skincare Consultation</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Get In Touch</h4>
          <div className="flex items-center justify-center md:justify-start space-x-3 text-sm">
            <MapPin className="text-primary-500 w-5 h-5 shrink-0" />
            <span className="text-left">{settings.address}</span>
          </div>
          <div className="flex items-center justify-center md:justify-start space-x-3 text-sm">
            <Phone className="text-primary-500 w-5 h-5 shrink-0" />
            <span>{settings.phone}</span>
          </div>
          <div className="flex items-center justify-center md:justify-start space-x-3 text-sm">
            <Mail className="text-primary-500 w-5 h-5 shrink-0" />
            <span>{settings.email}</span>
          </div>
        </div>

      </div>
      
      <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 dark:text-gray-400">
        <p>&copy; {new Date().getFullYear()} Mira Makeup Studio. All rights reserved.</p>
        <Link to="/admin-login" className="mt-4 md:mt-0 hover:text-primary-500 transition-colors">Admin Login</Link>
      </div>
    </footer>
  );
};

export default Footer;
