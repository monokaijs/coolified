import { coolifyApi } from './api.service';
import { Team, TeamMember, CoolifyApiResponse } from '@/types/coolify';

class AuthService {
  // Test API connection and validate token
  async validateConnection(): Promise<CoolifyApiResponse<string>> {
    return coolifyApi.healthCheck();
  }

  // Get API version
  async getVersion(): Promise<CoolifyApiResponse<string>> {
    return coolifyApi.getVersion();
  }

  // Get current team information
  async getCurrentTeam(): Promise<CoolifyApiResponse<Team>> {
    return coolifyApi.get('/teams/current');
  }

  // Get current team members
  async getCurrentTeamMembers(): Promise<CoolifyApiResponse<TeamMember[]>> {
    return coolifyApi.get('/teams/current/members');
  }

  // Get all teams (if user has access to multiple teams)
  async getTeams(): Promise<CoolifyApiResponse<Team[]>> {
    return coolifyApi.get('/teams');
  }

  // Get team by ID
  async getTeam(teamId: number): Promise<CoolifyApiResponse<Team>> {
    return coolifyApi.get(`/teams/${teamId}`);
  }

  // Get team members by team ID
  async getTeamMembers(teamId: number): Promise<CoolifyApiResponse<TeamMember[]>> {
    return coolifyApi.get(`/teams/${teamId}/members`);
  }
}

export const authService = new AuthService();
