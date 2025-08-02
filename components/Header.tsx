import React from 'react';
import { SatelliteIcon, LockIcon } from './icons/Icon';

const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-0 right-0 bg-[#0d0d0d]/80 backdrop-blur-sm border-b border-[#00FF41]/20 h-16 z-50 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center space-x-3">
        <SatelliteIcon className="w-8 h-8 text-[#00FF41]" />
        <h1 className="text-xl md:text-2xl font-bold font-orbitron text-gray-100 tracking-wider">
          ALGERIA INTEL AGENT
        </h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 border border-gray-700 rounded-full px-3 py-1 text-sm">
          <LockIcon className="w-4 h-4 text-[#00CFFF]" />
          <span className="font-orbitron text-gray-300">AGENT 002</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
