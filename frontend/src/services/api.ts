import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Transfer {
  id: number;
  asset_id: string;
  from_owner: string;
  to_owner: string;
  location: string;
  consensus_timestamp: string;
  raw_message: string;
  transaction_id: string;
  created_at: string;
}

export interface AssetSummary {
  asset_id: string;
  last_transfer: string;
  current_owner: string;
  current_location: string;
  transfer_count: number;
}

export interface CreateTransferRequest {
  assetId: string;
  from: string;
  to: string;
  location: string;
}

export const apiService = {
  // Get all assets with summary
  getAssets: async (): Promise<AssetSummary[]> => {
    const response = await api.get('/assets');
    return response.data.assets;
  },

  // Get transfer history for a specific asset
  getAssetHistory: async (assetId: string): Promise<Transfer[]> => {
    const response = await api.get(`/assets/${assetId}/history`);
    return response.data.transfers;
  },

  // Get all transfers with optional filters
  getTransfers: async (filters?: {
    assetId?: string;
    fromDate?: string;
    toDate?: string;
    location?: string;
    limit?: number;
  }): Promise<Transfer[]> => {
    const params = new URLSearchParams();
    if (filters?.assetId) params.append('assetId', filters.assetId);
    if (filters?.fromDate) params.append('fromDate', filters.fromDate);
    if (filters?.toDate) params.append('toDate', filters.toDate);
    if (filters?.location) params.append('location', filters.location);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/transfers?${params.toString()}`);
    return response.data.transfers;
  },

  // Create a new transfer
  createTransfer: async (transferData: CreateTransferRequest): Promise<Transfer> => {
    const response = await api.post('/transfer', transferData);
    return response.data.transfer;
  },
};

export default api;
