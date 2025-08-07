import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Environment, Project } from '@/types/coolify';
import { projectsService } from '@/services';

export interface EnvironmentsState {
  environments: Record<string, Environment[]>; // projectUuid -> environments
  currentEnvironment: Environment | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: EnvironmentsState = {
  environments: {},
  currentEnvironment: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchProjectEnvironmentsAsync = createAsyncThunk(
  'environments/fetchProjectEnvironments',
  async (projectUuid: string, { rejectWithValue }) => {
    try {
      console.log('🌍 API: Fetching project detail to get environments:', projectUuid);
      const response = await projectsService.getProject(projectUuid);
      console.log('🌍 API Response:', response);

      if (!response.data) {
        throw new Error('Failed to fetch project detail');
      }

      const project: Project = response.data;
      console.log('🌍 Project received:', project.name);
      console.log('🌍 Environments in project:', project.environments);

      return { projectUuid, environments: project.environments || [] };
    } catch (error: any) {
      console.error('🌍 API Error:', error);
      return rejectWithValue(error.message || 'Failed to fetch project environments');
    }
  }
);

// Note: Individual environment fetching is not needed since environments
// are included in the project detail response

// Note: Coolify API doesn't have explicit endpoints for listing/creating/deleting environments
// Environments are typically created automatically when resources are deployed
// We'll simulate common environment names and allow viewing existing ones

const environmentsSlice = createSlice({
  name: 'environments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentEnvironment: (state, action: PayloadAction<Environment | null>) => {
      state.currentEnvironment = action.payload;
    },
    clearEnvironments: (state) => {
      state.environments = {};
      state.currentEnvironment = null;
    },
    // Add common environments for a project (these are typically auto-created)
    setProjectEnvironments: (state, action: PayloadAction<{ projectUuid: string; environments: Environment[] }>) => {
      state.environments[action.payload.projectUuid] = action.payload.environments;
    },
    // Add a single environment to a project
    addEnvironmentToProject: (state, action: PayloadAction<{ projectUuid: string; environment: Environment }>) => {
      if (!state.environments[action.payload.projectUuid]) {
        state.environments[action.payload.projectUuid] = [];
      }
      const existingIndex = state.environments[action.payload.projectUuid].findIndex(
        env => env.name === action.payload.environment.name
      );
      if (existingIndex === -1) {
        state.environments[action.payload.projectUuid].push(action.payload.environment);
      } else {
        state.environments[action.payload.projectUuid][existingIndex] = action.payload.environment;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch project environments
    builder
      .addCase(fetchProjectEnvironmentsAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectEnvironmentsAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.environments[action.payload.projectUuid] = action.payload.environments;
      })
      .addCase(fetchProjectEnvironmentsAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Note: Individual environment fetching removed since environments
    // are included in project detail response
  },
});

export const {
  clearError,
  setCurrentEnvironment,
  clearEnvironments,
  setProjectEnvironments,
  addEnvironmentToProject
} = environmentsSlice.actions;

export default environmentsSlice.reducer;
