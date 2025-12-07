import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>EyeCheck AI</h3>
          <p>AI-powered vision screening for everyone.</p>
          <p className="disclaimer">
            Not a substitute for professional medical advice.
          </p>
        </div>
        
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/analysis">Analysis</a></li>
            <li><a href="/history">History</a></li>
            <li><a href="/guide">Guide</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Resources</h4>
          <ul>
            <li><a href="https://www.aao.org" target="_blank" rel="noopener noreferrer">American Academy of Ophthalmology</a></li>
            <li><a href="https://www.nei.nih.gov" target="_blank" rel="noopener noreferrer">National Eye Institute</a></li>
            <li><a href="/privacy">Privacy Policy</a></li>
            <li><a href="/terms">Terms of Service</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Contact</h4>
          <p>For support or feedback:</p>
          <p>support@eyecheck.ai</p>
          <div className="social-links">
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="GitHub">💻</a>
            <a href="#" aria-label="Email">📧</a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© {currentYear} EyeCheck AI. All rights reserved.</p>
        <p>Built with ❤️ for better vision health.</p>
      </div>
    </footer>
  );
};

export default Footer;