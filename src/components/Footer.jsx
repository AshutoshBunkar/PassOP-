import React from "react";

const Footer = () => {
  return (
    <footer className="earth w-full">
      <div className="flex flex-col items-center justify-center py-6 gap-2 text-sm">
        
        <div className="brand text-2xl">
          <span className="accent">&lt;</span>
          <span>Pass</span>
          <span className="accent">OP/&gt;</span>
        </div>

        
        <p className="muted">Simple • Secure • Demo</p>

        
        <div className="flex items-center">
          <span><a href="https://github.com/AshutoshBunkar">Built by Ashutosh</a></span>
        </div>

        
        <p className="muted text-xs">
          © {new Date().getFullYear()} All rights reserved
        </p>
      </div>
    </footer>
  );
};

export default Footer;
