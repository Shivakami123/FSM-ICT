import React from 'react';
import { Droplet, Heart, Shield, Activity, Phone, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/hero.png';

function Home() {
  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <Droplet size={28} fill="#d32f2f" />
          <span>LifeBlood</span>
        </div>
        <ul className="nav-links">
          <li><Link to="/" className="nav-link">Home</Link></li>
          <li><a href="#about" className="nav-link">About Us</a></li>
          <li><a href="#campaigns" className="nav-link">Campaigns</a></li>
          <li><a href="#contact" className="nav-link">Contact</a></li>
        </ul>
        <div className="nav-auth">
          <Link to="/login" className="btn btn-outline">Login</Link>
          <Link to="/signup" className="btn btn-primary">Sign Up</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">Save a Life Today</span>
          <h1 className="hero-title">Your drop of blood is a <span>drop of life</span></h1>
          <p className="hero-subtitle">
            Join our community of lifesavers. A single donation can save up to three lives. 
            Register today and be the hero someone is waiting for.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary btn-large">Become a Donor</Link>
            <Link to="/login" className="btn btn-outline btn-large">Request Blood</Link>
          </div>
        </div>
        <div className="hero-image">
          <img src={heroImage} alt="Blood Donation Hero" />
        </div>
      </section>

      {/* Information Cards Section */}
      <section id="about" className="info-section">
        <h2 className="section-title">Why Donate Blood?</h2>
        <p className="section-subtitle">
          Blood is the most precious gift that anyone can give to another person. 
          Your decision to donate can save a life, or even several if your blood is separated into its components.
        </p>
        
        <div className="cards-container">
          <div className="info-card">
            <div className="card-icon">
              <Heart size={32} />
            </div>
            <h3 className="card-title">Save Lives</h3>
            <p className="card-desc">
              Every two seconds, someone needs blood. Your donation can save up to three lives in an emergency, during surgery, or for chronic illnesses.
            </p>
          </div>
          
          <div className="info-card">
            <div className="card-icon">
              <Activity size={32} />
            </div>
            <h3 className="card-title">Health Benefits</h3>
            <p className="card-desc">
              Regular blood donation is linked to lower blood pressure and a lower risk for heart attacks. It also helps reveal potential health issues.
            </p>
          </div>
          
          <div className="info-card">
            <div className="card-icon">
              <Shield size={32} />
            </div>
            <h3 className="card-title">Safe & Secure</h3>
            <p className="card-desc">
              The donation process is strictly regulated, using sterile, disposable equipment for every donor, ensuring complete safety.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <div className="footer-content">
          <div>
            <div className="footer-brand">
              <Droplet size={24} fill="#d32f2f" />
              <span>LifeBlood</span>
            </div>
            <p className="footer-desc">
              A comprehensive Blood Bank Management System dedicated to connecting donors with patients in need.
            </p>
          </div>
          
          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><a href="#about">About Us</a></li>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/signup">Signup</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="footer-title">Contact Us</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <MapPin size={16} /> 123 Health Ave, Medical City
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={16} /> +1 (555) 123-4567
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={16} /> support@lifeblood.org
              </li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} LifeBlood Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
