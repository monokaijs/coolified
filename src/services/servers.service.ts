import { coolifyApi } from './api.service';
import { 
  Server, 
  CreateServerRequest, 
  UpdateServerRequest,
  Resource,
  CoolifyApiResponse 
} from '@/types/coolify';

class ServersService {
  // Get all servers
  async getServers(): Promise<CoolifyApiResponse<Server[]>> {
    return coolifyApi.get('/servers');
  }

  // Get server by UUID
  async getServer(uuid: string): Promise<CoolifyApiResponse<Server>> {
    return coolifyApi.get(`/servers/${uuid}`);
  }

  // Create new server
  async createServer(data: CreateServerRequest): Promise<CoolifyApiResponse<Server>> {
    return coolifyApi.post('/servers', data);
  }

  // Update server
  async updateServer(uuid: string, data: UpdateServerRequest): Promise<CoolifyApiResponse<Server>> {
    return coolifyApi.patch(`/servers/${uuid}`, data);
  }

  // Delete server
  async deleteServer(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/servers/${uuid}`);
  }

  // Validate server connection
  async validateServer(uuid: string): Promise<CoolifyApiResponse<{ is_reachable: boolean; is_usable: boolean }>> {
    return coolifyApi.get(`/servers/${uuid}/validate`);
  }

  // Get resources on a server
  async getServerResources(uuid: string): Promise<CoolifyApiResponse<Resource[]>> {
    return coolifyApi.get(`/servers/${uuid}/resources`);
  }

  // Get domains on a server
  async getServerDomains(uuid: string): Promise<CoolifyApiResponse<string[]>> {
    return coolifyApi.get(`/servers/${uuid}/domains`);
  }
}

export const serversService = new ServersService();
