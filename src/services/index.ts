// Export all services
export { coolifyApi } from './api.service';
export { authService } from './auth.service';
export { projectsService } from './projects.service';
export { serversService } from './servers.service';
export { privateKeysService } from './private-keys.service';
export { resourcesService } from './resources.service';

// Re-export types for convenience
export type {
  CoolifyConfig,
  CoolifyApiResponse,
  CoolifyApiError,
  Project,
  Server,
  PrivateKey,
  Application,
  Database,
  Service,
  Resource,
  Team,
  TeamMember,
  Environment,
  EnvironmentVariable,
  Deployment,
  CreateProjectRequest,
  UpdateProjectRequest,
  CreateServerRequest,
  UpdateServerRequest,
  CreatePrivateKeyRequest,
  UpdatePrivateKeyRequest,
  CreateEnvironmentVariableRequest,
  ResourceType,
  ResourceStatus,
  DeploymentStatus,
} from '@/types/coolify';
