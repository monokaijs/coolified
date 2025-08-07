import { coolifyApi } from './api.service';
import { 
  Project, 
  CreateProjectRequest, 
  UpdateProjectRequest, 
  Environment,
  CoolifyApiResponse 
} from '@/types/coolify';

class ProjectsService {
  // Get all projects
  async getProjects(): Promise<CoolifyApiResponse<Project[]>> {
    return coolifyApi.get('/projects');
  }

  // Get project by UUID
  async getProject(uuid: string): Promise<CoolifyApiResponse<Project>> {
    return coolifyApi.get(`/projects/${uuid}`);
  }

  // Create new project
  async createProject(data: CreateProjectRequest): Promise<CoolifyApiResponse<Project>> {
    return coolifyApi.post('/projects', data);
  }

  // Update project
  async updateProject(uuid: string, data: UpdateProjectRequest): Promise<CoolifyApiResponse<Project>> {
    return coolifyApi.patch(`/projects/${uuid}`, data);
  }

  // Delete project
  async deleteProject(uuid: string): Promise<CoolifyApiResponse<void>> {
    return coolifyApi.delete(`/projects/${uuid}`);
  }

  // Note: Environments are included in the project detail response
  // Use getProject(uuid) to get project with environments
}

export const projectsService = new ProjectsService();
