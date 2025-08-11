import React from 'react';
import './Home.css'; // You can create Footer.css separately if needed

const Footer = () => {
  return (
    <Footer className="footer">
      <p>© {new Date().getFullYear()} SkillSphere E-Learning. All rights reserved.</p>
    </Footer>
  );
};

export default Footer;
