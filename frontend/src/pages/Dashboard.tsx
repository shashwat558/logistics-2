import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService, AssetSummary } from '../services/api';

const Dashboard: React.FC = () => {
  const [assets, setAssets] = useState<AssetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAssets();
      setAssets(data);
    } catch (err) {
      setError('Failed to fetch assets');
      console.error('Error fetching assets:', err);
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
          onClick={fetchAssets}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Asset Tracking Dashboard</h1>
        <Link
          to="/transfer"
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
        >
          Create Transfer
        </Link>
      </div>

      {assets.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No assets tracked yet</div>
          <Link
            to="/transfer"
            className="mt-4 inline-block bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 transition-colors"
          >
            Create First Transfer
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div key={asset.asset_id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Asset {asset.asset_id}
                </h3>
                <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                  {asset.transfer_count} transfers
                </span>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Current Owner</label>
                  <p className="text-sm text-gray-900">{asset.current_owner}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Current Location</label>
                  <p className="text-sm text-gray-900">{asset.current_location}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Transfer</label>
                  <p className="text-sm text-gray-900">{formatDate(asset.last_transfer)}</p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <Link
                  to={`/assets/${asset.asset_id}/history`}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  View Transfer History →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
