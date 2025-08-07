import { coolifyApi } from './api.service';
import {
  PrivateKey,
  CreatePrivateKeyRequest,
  UpdatePrivateKeyRequest,
  CoolifyApiResponse
} from '@/types/coolify';

class PrivateKeysService {
  // Get all private keys
  async getPrivateKeys(): Promise<CoolifyApiResponse<PrivateKey[]>> {
    return coolifyApi.get('/security/keys');
  }

  // Get private key by UUID
  async getPrivateKey(uuid: string): Promise<CoolifyApiResponse<PrivateKey>> {
    return coolifyApi.get(`/security/keys/${uuid}`);
  }

  // Create new private key
  async createPrivateKey(data: CreatePrivateKeyRequest): Promise<CoolifyApiResponse<PrivateKey>> {
    return coolifyApi.post('/security/keys', data);
  }

  // Update private key
  async updatePrivateKey(uuid: string, data: UpdatePrivateKeyRequest): Promise<CoolifyApiResponse<PrivateKey>> {
    return coolifyApi.patch(`/security/keys/${uuid}`, data);
  }

  // Delete private key
  async deletePrivateKey(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/security/keys/${uuid}`);
  }
}

export const privateKeysService = new PrivateKeysService();
