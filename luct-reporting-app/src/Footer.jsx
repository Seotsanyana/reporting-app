// src/components/Footer.js
import React from 'react';
import './Footer.css'; // We'll create this CSS file

const Footer = () => {
    return (
        <div className="wave-footer-container">
            <svg
                className="wave-footer-svg"
                viewBox="0 0 1920 400"
                preserveAspectRatio="none"
                style={{ width: '100vw', height: '400px', display: 'block' }}
            >
                <defs>
                    <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="50%" stopColor="#1d4ed8" />
                        <stop offset="100%" stopColor="#1e40af" />
                    </linearGradient>
                </defs>

                <path
                    d="M0,179L80,163C160,147,320,115,480,115C640,115,800,147,960,152.3C1120,158,1280,136,1440,136.3C1600,136,1760,158,1840,157.7L1920,136.3L1920,400L0,400Z"
                    fill="url(#waveGradient)"
                    fillOpacity="0.9"
                />
                <path
                    d="M0,208L80,202.7C160,197,320,187,480,186.7C640,187,800,197,960,213.3C1120,229,1280,251,1440,234.7C1600,219,1760,165,1840,165.3L1920,250.7L1920,400L0,400Z"
                    fill="url(#waveGradient)"
                    fillOpacity="0.7"
                />
                <path
                    d="M0,144L80,160C160,176,320,208,480,218.7C640,229,800,219,960,202.7C1120,187,1280,165,1440,165.3C1600,165,1760,187,1840,202.7L1920,240L1920,400L0,400Z"
                    fill="url(#waveGradient)"
                />

                <foreignObject x="0" y="0" width="1920" height="400">
                    <div xmlns="http://www.w3.org/1999/xhtml" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'white', textAlign: 'center', padding: '20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '1200px', width: '100%' }}>
                            <div>
                                <h2 style={{ fontWeight: 'bold', fontSize: '24px', margin: '0 0 10px 0', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                                    LUCT REPORTING APP
                                </h2>
                                <p style={{ fontSize: '16px', margin: '0', opacity: '0.9' }}>
                                    Professional reporting system for faculty and students
                                </p>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'center', gap: '80px', flexWrap: 'wrap' }}>
                                <div>
                                    <h3 style={{ fontWeight: '600', fontSize: '18px', margin: '0 0 15px 0' }}>CONTACT</h3>
                                    <p style={{ fontSize: '14px', margin: '5px 0' }}>Email: management@luct.com</p>
                                    <p style={{ fontSize: '14px', margin: '5px 0' }}>Phone: (555) 123-4678</p>
                                </div>

                                <div>
                                    <h3 style={{ fontWeight: '600', fontSize: '18px', margin: '0 0 15px 0' }}>HOURS</h3>
                                    <p style={{ fontSize: '14px', margin: '5px 0' }}>Mon-Fri: 7am-9pm</p>
                                    <p style={{ fontSize: '14px', margin: '5px 0' }}>Sat-Sun: 8am-10pm</p>
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.3)', paddingTop: '20px', width: '100%' }}>
                                <p style={{ fontSize: '13px', margin: '0', opacity: '0.8' }}>
                                    © 2025 LUCT reporting app. All rights reserved.
                                </p>
                            </div>
                        </div>
                    </div>
                </foreignObject>
            </svg>
        </div>
    );
};

export default Footer;