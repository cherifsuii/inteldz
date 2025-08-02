
import React, { useEffect, useRef } from 'react';

interface ActivityMonitorProps {
  logs: string[];
}

const ActivityMonitor: React.FC<ActivityMonitorProps> = ({ logs }) => {
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const renderLog = (log: string, index: number) => {
    let colorClass = 'text-gray-400';
    if (log.startsWith('[SUCCESS]')) colorClass = 'text-[#00FF41]';
    if (log.startsWith('[ERROR]')) colorClass = 'text-[#FF0033]';
    if (log.startsWith('[ENTITY DETECTED]')) colorClass = 'text-[#00CFFF]';
    if (log.startsWith('[SYSTEM]')) colorClass = 'text-yellow-400';

    return (
      <div key={index} className="flex">
        <span className="text-gray-600 mr-2">{`>_`}</span>
        <p className={`${colorClass} whitespace-pre-wrap break-words`}>{log}</p>
      </div>
    )
  }

  return (
    <div className="bg-black border border-gray-800/60 rounded-lg h-full flex flex-col">
      <div className="bg-gray-900/50 p-2 border-b border-gray-800/60">
        <h3 className="font-orbitron text-center text-[#00FF41] text-sm">ACTIVITY MONITOR</h3>
      </div>
      <div className="p-4 overflow-y-auto flex-1 text-xs font-mono">
        {logs.map(renderLog)}
        <div ref={endOfLogsRef} />
      </div>
    </div>
  );
};

export default ActivityMonitor;
