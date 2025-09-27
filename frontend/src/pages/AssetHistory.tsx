import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiService, Transfer } from '../services/api';

const AssetHistory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchAssetHistory(id);
    }
  }, [id]);

  const fetchAssetHistory = async (assetId: string) => {
    try {
      setLoading(true);
      const data = await apiService.getAssetHistory(assetId);
      setTransfers(data);
    } catch (err) {
      setError('Failed to fetch asset history');
      console.error('Error fetching asset history:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">{error}</div>
        <button
          onClick={() => id && fetchAssetHistory(id)}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          to="/"
          className="text-primary-600 hover:text-primary-700"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          Transfer History - Asset {id}
        </h1>
      </div>

      {transfers.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No transfer history found</div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Transfer Timeline</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {transfers.map((transfer, index) => (
              <div key={transfer.id} className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">
                        {transfers.length - index}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {transfer.from_owner}
                        </span>
                        <span className="text-gray-400">→</span>
                        <span className="text-sm font-medium text-gray-900">
                          {transfer.to_owner}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(transfer.consensus_timestamp)}
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>
                          <span className="font-medium">Location:</span> {transfer.location}
                        </span>
                        <span>
                          <span className="font-medium">Transaction:</span> 
                          <code className="ml-1 bg-gray-100 px-2 py-1 rounded text-xs">
                            {transfer.transaction_id.substring(0, 8)}...
                          </code>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetHistory;
