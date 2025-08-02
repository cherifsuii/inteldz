import React from 'react';
import { HomeIcon, SearchIcon } from './icons/Icon';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const NavLink: React.FC<{ icon: React.ReactNode; text: string; isCollapsed: boolean; active?: boolean }> = ({ icon, text, isCollapsed, active }) => (
  <a href="#" className={`flex items-center space-x-3 p-3 rounded-md transition-all duration-200 ${active ? 'bg-[#00FF41]/10 text-[#00FF41]' : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'}`}>
    {icon}
    {!isCollapsed && <span className="font-semibold">{text}</span>}
  </a>
);

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const widthClass = isCollapsed ? 'w-20' : 'w-64';

  return (
    <aside className={`bg-[#111111] border-r border-gray-800/50 pt-20 flex flex-col transition-all duration-300 ${widthClass}`}>
      <nav className="p-4 space-y-2">
        <NavLink icon={<HomeIcon className="w-6 h-6" />} text="Dashboard" isCollapsed={isCollapsed} />
        <NavLink icon={<SearchIcon className="w-6 h-6" />} text="New Investigation" isCollapsed={isCollapsed} active />
      </nav>
    </aside>
  );
};

export default Sidebar;
