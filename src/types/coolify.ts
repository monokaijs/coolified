// Coolify API Types
export interface CoolifyApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// For simple responses that return data directly
export type CoolifyApiDirectResponse<T> = T;

// Authentication Types
export interface AuthToken {
  token: string;
  permissions: string[];
  team_id: number;
  created_at: string;
}

export interface LoginRequest {
  server_url: string;
  api_token: string;
}

// Team Types
export interface Team {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

// Project Types
export interface Project {
  id: number;
  uuid: string;
  name: string;
  description?: string;
  environments: Environment[];
  team_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
}

// Environment Types
export interface Environment {
  id: number;
  name: string;
  project_id: number;
  uuid: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

// Server Types
export interface Server {
  uuid: string;
  name: string;
  description?: string;
  ip: string;
  port: number;
  user: string;
  private_key_uuid?: string;
  is_build_server: boolean;
  is_localhost: boolean;
  is_reachable: boolean;
  is_usable: boolean;
  team_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreateServerRequest {
  name: string;
  description?: string;
  ip: string;
  port?: number;
  user: string;
  private_key_uuid?: string;
  is_build_server?: boolean;
}

export interface UpdateServerRequest {
  name?: string;
  description?: string;
  ip?: string;
  port?: number;
  user?: string;
  private_key_uuid?: string;
  is_build_server?: boolean;
}

// Private Key Types
export interface PrivateKey {
  uuid: string;
  name: string;
  description?: string;
  private_key: string;
  is_git_related: boolean;
  team_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePrivateKeyRequest {
  name: string;
  description?: string;
  private_key: string;
  is_git_related?: boolean;
}

export interface UpdatePrivateKeyRequest {
  name?: string;
  description?: string;
  private_key?: string;
  is_git_related?: boolean;
}

// Application Types
export interface Application {
  uuid: string;
  name: string;
  description?: string;
  git_repository?: string;
  git_branch?: string;
  build_pack: string;
  ports_exposes?: string;
  ports_mappings?: string;
  base_directory?: string;
  publish_directory?: string;
  health_check_enabled: boolean;
  health_check_path?: string;
  health_check_port?: string;
  health_check_host?: string;
  health_check_method?: string;
  health_check_return_code?: number;
  health_check_scheme?: string;
  limits_memory?: string;
  limits_memory_swap?: string;
  limits_memory_swappiness?: number;
  limits_memory_reservation?: string;
  limits_cpus?: string;
  limits_cpuset?: string;
  limits_cpu_shares?: number;
  status: string;
  environment_name: string;
  project_uuid: string;
  created_at: string;
  updated_at: string;
}

// Database Types
export interface Database {
  uuid: string;
  name: string;
  description?: string;
  image: string;
  status: string;
  database_name?: string;
  database_user?: string;
  database_password?: string;
  root_password?: string;
  version: string;
  ports_mappings?: string;
  is_public: boolean;
  public_port?: number;
  environment_name: string;
  project_uuid: string;
  created_at: string;
  updated_at: string;
}

// Service Types
export interface Service {
  uuid: string;
  name: string;
  description?: string;
  docker_compose_raw?: string;
  environment_name: string;
  project_uuid: string;
  created_at: string;
  updated_at: string;
}

// Environment Variable Types
export interface EnvironmentVariable {
  key: string;
  value: string;
  is_preview: boolean;
  is_build_time: boolean;
  is_literal: boolean;
}

export interface CreateEnvironmentVariableRequest {
  key: string;
  value: string;
  is_preview?: boolean;
  is_build_time?: boolean;
  is_literal?: boolean;
}

// Resource Types
export type ResourceType = 'application' | 'database' | 'service';

export interface Resource {
  uuid: string;
  name: string;
  type: ResourceType;
  status: string;
  environment_name: string;
  project_uuid: string;
  created_at: string;
  updated_at: string;
}

// Deployment Types
export interface Deployment {
  uuid: string;
  resource_uuid: string;
  resource_type: ResourceType;
  status: string;
  is_webhook: boolean;
  is_api: boolean;
  created_at: string;
  updated_at: string;
}

// API Error Types
export interface CoolifyApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Pagination Types
export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// Status Types
export type ResourceStatus = 'starting' | 'running' | 'stopped' | 'error' | 'exited' | 'restarting';
export type DeploymentStatus = 'queued' | 'in_progress' | 'finished' | 'failed' | 'cancelled';

// App Configuration Types
export interface CoolifyConfig {
  server_url: string;
  api_token: string;
  team_id?: number;
}
