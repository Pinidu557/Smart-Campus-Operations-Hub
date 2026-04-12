import React from "react";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3>Smart Campus Operations Hub</h3>
            <p>Unified platform for facility bookings, maintenance tickets, and campus resource management.</p>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/about">About Us</a></li>
              <li><a href="/contact">Contact Us</a></li>
              <li><a href="/login">Login</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Services</h4>
            <ul>
              <li><a href="#">Facilities & Assets</a></li>
              <li><a href="#">Booking Management</a></li>
              <li><a href="#">Maintenance Tickets</a></li>
              <li><a href="#">Notifications</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact</h4>
            <ul>
              <li>support@smartcampus.edu</li>
              <li>+1 (555) 123-4567</li>
              <li>University Campus</li>
            </ul>
          </div>
        </div>
        
        
      </div>
    </footer>
  );
};

export default Footer;
