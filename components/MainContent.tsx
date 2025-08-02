
import React, { useState, useCallback } from 'react';
import { ALGERIAN_WILAYAS } from '../constants';
import type { Company } from '../types';
import { CompanyStatus } from '../types';
import { streamCompanyData } from '../services/geminiService';
import ActivityMonitor from './ActivityMonitor';
import { cleanCompanyName, isValidAlgerianPhoneNumber } from '../utils/textUtils';
import { WebsiteIcon, EmailIcon, PhoneIcon } from './icons/Icon';

const WelcomeInfo = () => (
    <div className="bg-[#111111]/80 p-6 rounded-lg border border-gray-800/60 text-center">
      <h2 className="font-orbitron text-xl text-gray-200 mb-4">Welcome to Algeria Intel Agent</h2>
      <p className="max-w-3xl mx-auto text-sm text-gray-400 mb-6">
        This tool is an AI-powered deep-web researcher designed to find and verify information about companies in Algeria. Specify an industry and a wilaya, and the agent will begin an intelligence sweep, prioritizing reliable sources like Google Maps and official business directories to deliver accurate, actionable data.
      </p>
      
      <div className="max-w-3xl mx-auto border-t border-gray-700/50 pt-6">
        <h3 className="font-orbitron text-lg text-yellow-400 mb-3">API Usage & Deployment Notice</h3>
        <p className="text-xs text-gray-500 mb-2">
          This publicly deployed version of the application operates on a shared, rate-limited API key. For this reason, you may occasionally experience access issues or delays during periods of high traffic.
        </p>
        <p className="text-xs text-gray-500">
          For unlimited, private, and reliable use, it is highly recommended to deploy your own instance of this application. By doing so, you can configure your personal API key and have exclusive access to the intelligence agent's full capabilities.
        </p>
      </div>
    </div>
  );

const MainContent: React.FC = () => {
  const [keyword, setKeyword] = useState('civil engineering');
  const [city, setCity] = useState('Oran');
  const [progress, setProgress] = useState(0);
  const [localLogs, setLocalLogs] = useState<string[]>(['[SYSTEM] Initialized. Awaiting new sweep command.']);
  const [error, setError] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setCompanies([]);
    setProgress(0);
    setLocalLogs(currentLogs => ['[SYSTEM] Initiating intelligence sweep...', `[TARGET] Keyword: ${keyword}, Wilaya: ${city}`]);

    try {
      const stream = streamCompanyData(keyword, city);
      let newCompanies: Company[] = [];
      let currentProgress = 0;

      const progressInterval = setInterval(() => {
        currentProgress = Math.min(currentProgress + 1, 99);
        setProgress(currentProgress);
      }, 500);

      for await (const update of stream) {
        if (typeof update === 'string') {
          setLocalLogs(currentLogs => [...currentLogs, update]);
        } else {
          const validatedCompany: Company = {
            ...update,
            phone: isValidAlgerianPhoneNumber(update.phone) ? update.phone : undefined,
            phoneVerified: isValidAlgerianPhoneNumber(update.phone) ? update.phoneVerified : undefined,
          };
          newCompanies = [...newCompanies, validatedCompany];
          setCompanies([...newCompanies]);
          setLocalLogs(currentLogs => [...currentLogs, `[ENTITY DETECTED] ${validatedCompany.companyName} in ${validatedCompany.city}`]);
        }
      }
      
      clearInterval(progressInterval);
      setProgress(100);
      setLocalLogs(currentLogs => [...currentLogs, `[SUCCESS] Sweep completed. Found ${newCompanies.length} entities.`]);

    } catch (error) {
      console.error('Failed to fetch company data:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setError(errorMessage);
      setLocalLogs(currentLogs => [...currentLogs, `[ERROR] Sweep failed: ${errorMessage}`, '[SYSTEM] Aborting operation.']);
      setProgress(0);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, city]);

  const exportToCSV = () => {
    const headers = 'Company Name,Industry,Wilaya,Address,Website,Email,Phone,Source,Status';
    const rows = companies.map(c => {
        const escapeCSV = (str: string | undefined) => str ? `"${str.replace(/"/g, '""')}"` : '';
        
        const rowData = [
            escapeCSV(cleanCompanyName(c.companyName)),
            escapeCSV(c.industry),
            escapeCSV(c.city),
            escapeCSV(c.address),
            escapeCSV(c.website),
            escapeCSV(c.email),
            escapeCSV(c.phone),
            escapeCSV(c.source),
            escapeCSV(c.status),
        ];
        return rowData.join(',');
    }).join('\n');

    const bom = '\uFEFF';
    const csvContent = bom + headers + '\n' + rows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'algeria_intel_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const jsonContent = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(companies, null, 2))}`;
    const link = document.createElement('a');
    link.setAttribute('href', jsonContent);
    link.setAttribute('download', 'algeria_intel_report.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full mt-16">
      <div className="lg:col-span-2 flex flex-col space-y-4">
        {/* Search Form */}
        <div className="bg-[#111111]/80 p-4 rounded-lg border border-gray-800/60">
          <h2 className="font-orbitron text-lg text-[#00CFFF] mb-4">START NEW INTELLIGENCE SWEEP</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Keyword (e.g., 'civil engineering')"
              className="bg-gray-900 border border-gray-700 rounded-md p-2 focus:ring-2 focus:ring-[#00FF41] focus:outline-none"
            />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-md p-2 focus:ring-2 focus:ring-[#00FF41] focus:outline-none"
            >
              {ALGERIAN_WILAYAS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="md:col-span-1 bg-[#00FF41] text-black font-bold font-orbitron p-2 rounded-md hover:bg-white transition-all duration-300 shadow-[0_0_15px_rgba(0,255,65,0.5)] hover:shadow-[0_0_25px_rgba(0,255,65,0.8)] disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {isLoading ? 'SWEEPING...' : 'START SEARCH'}
            </button>
          </div>
        </div>
        
        {/* Error Display */}
        {error && (
            <div className="bg-[#FF0033]/10 p-4 rounded-lg border border-[#FF0033]/40 text-red-200">
                <h3 className="font-orbitron text-lg text-[#FF0033]">CRITICAL SYSTEM FAILURE</h3>
                <p className="mt-2 font-mono text-sm">Details: {error}</p>
                <p className="mt-3 text-sm text-gray-300">
                The intelligence network rejected the request. This is likely due to an issue with the application's environment configuration.
                </p>
                <ul className="list-disc list-inside text-sm text-gray-400 mt-2 space-y-1">
                <li>The <code className="bg-gray-700 px-1 rounded-sm">API_KEY</code> may be invalid, missing, or expired.</li>
                <li>The Google Cloud project may not have the <span className="font-semibold text-white">Gemini API</span> enabled.</li>
                <li>The Google Cloud project must have an active <span className="font-semibold text-white">billing account</span>.</li>
                </ul>
                <p className="mt-3 text-xs text-gray-500">
                Please verify the platform's API key configuration and try the operation again.
                </p>
            </div>
        )}

        {/* Progress Bar & Export */}
        {(isLoading || companies.length > 0) && !error && (
            <div className="bg-[#111111]/80 p-4 rounded-lg border border-gray-800/60">
                 <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div>
                        <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-green-600 bg-green-200">
                            {isLoading ? 'SCAN IN PROGRESS' : 'SCAN COMPLETE'}
                        </span>
                        </div>
                        <div className="text-right">
                        <span className="text-xs font-semibold inline-block text-[#00FF41]">
                            {`${Math.round(progress)}%`}
                        </span>
                        </div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-green-900/50">
                        <div style={{ width: `${progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#00FF41] transition-all duration-500"></div>
                    </div>
                </div>
                {companies.length > 0 && !isLoading && (
                    <div className="flex items-center justify-end space-x-2">
                        <button onClick={exportToCSV} className="bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold py-1 px-3 rounded">EXPORT CSV</button>
                        <button onClick={exportToJSON} className="bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold py-1 px-3 rounded">EXPORT JSON</button>
                    </div>
                )}
            </div>
        )}


        {/* Results Table */}
        <div className="flex-1 bg-[#111111]/80 rounded-lg border border-gray-800/60 overflow-hidden">
          <div className="overflow-auto h-[calc(100vh-25rem)]">
            <table className="w-full text-sm text-left text-gray-400">
              <thead className="text-xs text-gray-300 uppercase bg-gray-900/50 font-orbitron sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">Company Name</th>
                  <th scope="col" className="px-4 py-3">Industry</th>
                  <th scope="col" className="px-4 py-3">Contact Details</th>
                  <th scope="col" className="px-4 py-3">Source</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {companies.map((company, index) => (
                  <tr key={index} className="bg-transparent hover:bg-[#00FF41]/5">
                    <th scope="row" className="px-4 py-4 font-medium text-white whitespace-nowrap">{company.companyName}</th>
                    <td className="px-4 py-4 whitespace-nowrap">{company.industry}</td>
                    <td className="px-4 py-4 text-xs">
                        <div className="flex flex-col space-y-1.5">
                            <span className="font-bold text-gray-300">{company.city}</span>
                            {company.address && <span className="text-gray-400 max-w-xs truncate" title={company.address}>{company.address}</span>}
                            <div className="flex flex-col space-y-1 pt-1">
                                {company.website && (
                                    <div className="flex items-center space-x-2">
                                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center space-x-2 text-cyan-400 hover:underline">
                                            <WebsiteIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                            <span className="truncate">{company.website.replace(/^(https?:\/\/)?(www\.)?/, '')}</span>
                                        </a>
                                        <span title={company.websiteVerified ? 'Verified' : 'Unverified'}>{company.websiteVerified ? '✅' : '⚠️'}</span>
                                    </div>
                                )}
                                {company.email && (
                                     <div className="flex items-center space-x-2">
                                        <a href={`mailto:${company.email}`} className="flex min-w-0 items-center space-x-2 text-cyan-400 hover:underline">
                                            <EmailIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                            <span className="truncate">{company.email}</span>
                                        </a>
                                        <span title={company.emailVerified ? 'Verified' : 'Unverified'}>{company.emailVerified ? '✅' : '⚠️'}</span>
                                    </div>
                                )}
                                {company.phone && (
                                    <div className="flex items-center space-x-2">
                                        <span className="flex min-w-0 items-center space-x-2">
                                            <PhoneIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                            <span className="truncate">{company.phone}</span>
                                        </span>
                                        <span title={company.phoneVerified ? 'Verified' : 'Unverified'}>{company.phoneVerified ? '✅' : '⚠️'}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">{company.source}</td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                        company.status === CompanyStatus.Verified
                          ? 'bg-[#00CFFF]/20 text-[#00CFFF]'
                          : 'bg-[#FF0033]/20 text-[#FF0033]'
                      }`}>
                        {company.status === CompanyStatus.Verified ? '✓ Verified' : '⚠️ Unverified'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {companies.length === 0 && !isLoading && !error && (
                 <WelcomeInfo />
            )}
          </div>
        </div>
      </div>
      <div className="lg:col-span-1">
        <ActivityMonitor logs={localLogs} />
      </div>
    </div>
  );
};

export default MainContent;
