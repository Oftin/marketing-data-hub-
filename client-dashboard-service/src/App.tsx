import React, { useState, useEffect } from "react";

interface AggregatedLeadData {
  campaignId: string;
  totalLeads: number;
  qualifiedLeads: number;
  lastUpdated: string;
}

interface SummaryData {
  totalLeads: number;
  qualifiedLeads: number;
  conversionRate: string;
}

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-8.62" />
    <path d="M22 4L12 14.01l-3-3" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);

const App: React.FC = () => {
  const [data, setData] = useState<AggregatedLeadData[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:3000/api/aggregated-leads");
      if (!response.ok) {
        throw new Error(`Server error: ${response.statusText}`);
      }
      const result = await response.json();
      setData(result);

      const totalLeads = result.reduce((acc: number, item: AggregatedLeadData) => acc + item.totalLeads, 0);
      const qualifiedLeads = result.reduce((acc: number, item: AggregatedLeadData) => acc + item.qualifiedLeads, 0);
      const conversionRate = totalLeads > 0 ? ((qualifiedLeads / totalLeads) * 100).toFixed(2) : "0.00";

      setSummary({ totalLeads, qualifiedLeads, conversionRate });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const LoadingSkeleton = () => (
    <div className="animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-700 h-32 rounded-xl"></div>
        <div className="bg-gray-700 h-32 rounded-xl"></div>
        <div className="bg-gray-700 h-32 rounded-xl"></div>
      </div>
      <div className="h-12 bg-gray-700 rounded-lg mb-4"></div>
      <div className="h-12 bg-gray-800 rounded-lg mb-2"></div>
      <div className="h-12 bg-gray-700 rounded-lg mb-2"></div>
      <div className="h-12 bg-gray-800 rounded-lg mb-2"></div>
    </div>
  );

  if (loading) {
    return (
      <div className="bg-gray-900 min-h-screen p-8 text-white font-sans">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-center text-teal-400">Analytic Dashboard</h1>
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
        <div className="text-red-400 font-semibold text-center bg-gray-800 p-6 rounded-xl shadow-lg border border-red-500">
          <p className="text-xl">An error occurred while loading data:</p>
          <p className="mt-2 text-sm text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 min-h-screen p-8 font-sans text-white">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500 animate-fade-in">Analytic Dashboard</h1>
          <p className="mt-4 text-gray-400 text-lg">An overview of key marketing campaign metrics.</p>
        </header>

        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 transform transition-transform duration-300 hover:scale-105">
              <div className="flex items-center space-x-4 mb-2 text-teal-400">
                <UsersIcon />
                <h2 className="text-xl font-semibold">Total Leads</h2>
              </div>
              <p className="text-4xl font-bold text-gray-50">{summary.totalLeads}</p>
              <p className="text-sm text-gray-400">From all campaigns</p>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 transform transition-transform duration-300 hover:scale-105">
              <div className="flex items-center space-x-4 mb-2 text-green-400">
                <CheckIcon />
                <h2 className="text-xl font-semibold">Qualified Leads</h2>
              </div>
              <p className="text-4xl font-bold text-gray-50">{summary.qualifiedLeads}</p>
              <p className="text-sm text-gray-400">Potential customers with a qualification</p>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 transform transition-transform duration-300 hover:scale-105">
              <div className="flex items-center space-x-4 mb-2 text-blue-400">
                <TrendingUpIcon />
                <h2 className="text-xl font-semibold">Conversion Rate</h2>
              </div>
              <p className="text-4xl font-bold text-gray-50">{summary.conversionRate}%</p>
              <p className="text-sm text-gray-400">Percentage of qualified leads</p>
            </div>
          </div>
        )}

        {data.length === 0 ? (
          <div className="text-center text-gray-500 text-lg p-12 bg-gray-800 rounded-xl border border-gray-700">No data to display.</div>
        ) : (
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold mb-6 text-gray-50">Campaign Details</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full rounded-lg">
                <thead className="bg-gray-700 border-b border-gray-600">
                  <tr>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-300 uppercase">Campaign ID</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-300 uppercase">Total Leads</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-300 uppercase">Qualified Leads</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-300 uppercase">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {data.map((item, index) => (
                    <tr key={index} className="transition-colors duration-200 ease-in-out hover:bg-gray-700">
                      <td className="py-4 px-6 text-sm text-gray-300">{item.campaignId}</td>
                      <td className="py-4 px-6 text-sm text-gray-300">{item.totalLeads}</td>
                      <td className="py-4 px-6 text-sm text-gray-300">{item.qualifiedLeads}</td>
                      <td className="py-4 px-6 text-sm text-gray-300">{new Date(item.lastUpdated).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
