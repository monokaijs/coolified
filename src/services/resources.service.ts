import { coolifyApi } from './api.service';
import { 
  Resource,
  Application,
  Database,
  Service,
  EnvironmentVariable,
  CreateEnvironmentVariableRequest,
  Deployment,
  CoolifyApiResponse 
} from '@/types/coolify';

class ResourcesService {
  // Get all resources
  async getResources(): Promise<CoolifyApiResponse<Resource[]>> {
    return coolifyApi.get('/resources');
  }

  // Applications
  async getApplications(): Promise<CoolifyApiResponse<Application[]>> {
    return coolifyApi.get('/applications');
  }

  async getApplication(uuid: string): Promise<CoolifyApiResponse<Application>> {
    return coolifyApi.get(`/applications/${uuid}`);
  }

  async deleteApplication(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/applications/${uuid}`);
  }

  async updateApplication(uuid: string, data: Partial<Application>): Promise<CoolifyApiResponse<Application>> {
    return coolifyApi.patch(`/applications/${uuid}`, data);
  }

  async startApplication(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/applications/${uuid}/start`);
  }

  async stopApplication(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/applications/${uuid}/stop`);
  }

  async restartApplication(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/applications/${uuid}/restart`);
  }

  async getApplicationLogs(uuid: string): Promise<CoolifyApiResponse<string>> {
    return coolifyApi.get(`/applications/${uuid}/logs`);
  }

  // Databases
  async getDatabases(): Promise<CoolifyApiResponse<Database[]>> {
    return coolifyApi.get('/databases');
  }

  async getDatabase(uuid: string): Promise<CoolifyApiResponse<Database>> {
    return coolifyApi.get(`/databases/${uuid}`);
  }

  async deleteDatabase(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/databases/${uuid}`);
  }

  async updateDatabase(uuid: string, data: Partial<Database>): Promise<CoolifyApiResponse<Database>> {
    return coolifyApi.patch(`/databases/${uuid}`, data);
  }

  async startDatabase(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/databases/${uuid}/start`);
  }

  async stopDatabase(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/databases/${uuid}/stop`);
  }

  async restartDatabase(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/databases/${uuid}/restart`);
  }

  // Services
  async getServices(): Promise<CoolifyApiResponse<Service[]>> {
    return coolifyApi.get('/services');
  }

  async getService(uuid: string): Promise<CoolifyApiResponse<Service>> {
    return coolifyApi.get(`/services/${uuid}`);
  }

  async deleteService(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/services/${uuid}`);
  }

  async updateService(uuid: string, data: Partial<Service>): Promise<CoolifyApiResponse<Service>> {
    return coolifyApi.patch(`/services/${uuid}`, data);
  }

  async startService(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/services/${uuid}/start`);
  }

  async stopService(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/services/${uuid}/stop`);
  }

  async restartService(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.get(`/services/${uuid}/restart`);
  }

  // Environment Variables (for applications and services)
  async getApplicationEnvs(uuid: string): Promise<CoolifyApiResponse<EnvironmentVariable[]>> {
    return coolifyApi.get(`/applications/${uuid}/envs`);
  }

  async createApplicationEnv(uuid: string, data: CreateEnvironmentVariableRequest): Promise<CoolifyApiResponse<EnvironmentVariable>> {
    return coolifyApi.post(`/applications/${uuid}/envs`, data);
  }

  async updateApplicationEnv(uuid: string, data: EnvironmentVariable): Promise<CoolifyApiResponse<EnvironmentVariable>> {
    return coolifyApi.patch(`/applications/${uuid}/envs`, data);
  }

  async updateApplicationEnvsBulk(uuid: string, data: EnvironmentVariable[]): Promise<CoolifyApiResponse<EnvironmentVariable[]>> {
    return coolifyApi.patch(`/applications/${uuid}/envs/bulk`, data);
  }

  async deleteApplicationEnv(uuid: string, key: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/applications/${uuid}/envs/${key}`);
  }

  async getServiceEnvs(uuid: string): Promise<CoolifyApiResponse<EnvironmentVariable[]>> {
    return coolifyApi.get(`/services/${uuid}/envs`);
  }

  async createServiceEnv(uuid: string, data: CreateEnvironmentVariableRequest): Promise<CoolifyApiResponse<EnvironmentVariable>> {
    return coolifyApi.post(`/services/${uuid}/envs`, data);
  }

  async updateServiceEnv(uuid: string, data: EnvironmentVariable): Promise<CoolifyApiResponse<EnvironmentVariable>> {
    return coolifyApi.patch(`/services/${uuid}/envs`, data);
  }

  async updateServiceEnvsBulk(uuid: string, data: EnvironmentVariable[]): Promise<CoolifyApiResponse<EnvironmentVariable[]>> {
    return coolifyApi.patch(`/services/${uuid}/envs/bulk`, data);
  }

  async deleteServiceEnv(uuid: string, key: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/services/${uuid}/envs/${key}`);
  }

  // Deployments
  async getDeployments(): Promise<CoolifyApiResponse<Deployment[]>> {
    return coolifyApi.get('/deployments');
  }

  async getDeployment(uuid: string): Promise<CoolifyApiResponse<Deployment>> {
    return coolifyApi.get(`/deployments/${uuid}`);
  }

  async getApplicationDeployments(uuid: string): Promise<CoolifyApiResponse<Deployment[]>> {
    return coolifyApi.get(`/applications/${uuid}/deployments`);
  }

  async deployApplication(uuid: string): Promise<CoolifyApiResponse<Deployment>> {
    return coolifyApi.get(`/deploy/${uuid}`);
  }

  // Project-specific resource endpoints
  async getProjectEnvironmentResources(projectUuid: string, environmentName: string): Promise<CoolifyApiResponse<any>> {
    return coolifyApi.get(`/projects/${projectUuid}/${environmentName}`);
  }

  async getProjectApplications(projectUuid: string, environmentName: string): Promise<CoolifyApiResponse<Application[]>> {
    return coolifyApi.get(`/projects/${projectUuid}/${environmentName}/applications`);
  }

  async getProjectDatabases(projectUuid: string, environmentName: string): Promise<CoolifyApiResponse<Database[]>> {
    return coolifyApi.get(`/projects/${projectUuid}/${environmentName}/databases`);
  }

  async getProjectServices(projectUuid: string, environmentName: string): Promise<CoolifyApiResponse<Service[]>> {
    return coolifyApi.get(`/projects/${projectUuid}/${environmentName}/services`);
  }
}

export const resourcesService = new ResourcesService();
