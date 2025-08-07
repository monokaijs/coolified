import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '@/types/coolify';
import { projectsService } from '@/services';

export interface ProjectsState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
}

const initialState: ProjectsState = {
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,
  lastFetch: null,
};

// Async thunks
export const fetchProjectsAsync = createAsyncThunk(
  'projects/fetchProjects',
  async (_, { rejectWithValue }) => {
    try {
      const response = await projectsService.getProjects();
      if (!response.data) {
        throw new Error('Failed to fetch projects');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch projects');
    }
  }
);

export const fetchProjectAsync = createAsyncThunk(
  'projects/fetchProject',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await projectsService.getProject(uuid);
      if (!response.data) {
        throw new Error('Failed to fetch project');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch project');
    }
  }
);

export const createProjectAsync = createAsyncThunk(
  'projects/createProject',
  async (data: CreateProjectRequest, { rejectWithValue }) => {
    try {
      const response = await projectsService.createProject(data);
      if (!response.data) {
        throw new Error('Failed to create project');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create project');
    }
  }
);

export const updateProjectAsync = createAsyncThunk(
  'projects/updateProject',
  async ({ uuid, data }: { uuid: string; data: UpdateProjectRequest }, { rejectWithValue }) => {
    try {
      const response = await projectsService.updateProject(uuid, data);
      if (!response.data) {
        throw new Error('Failed to update project');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update project');
    }
  }
);

export const deleteProjectAsync = createAsyncThunk(
  'projects/deleteProject',
  async (uuid: string, { rejectWithValue }) => {
    try {
      await projectsService.deleteProject(uuid);
      return uuid;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete project');
    }
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    clearProjects: (state) => {
      state.projects = [];
      state.currentProject = null;
      state.lastFetch = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch projects
    builder
      .addCase(fetchProjectsAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectsAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = action.payload;
        state.lastFetch = Date.now();
      })
      .addCase(fetchProjectsAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch single project
    builder
      .addCase(fetchProjectAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentProject = action.payload;
        
        // Update project in list if it exists
        const index = state.projects.findIndex(p => p.uuid === action.payload.uuid);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
      })
      .addCase(fetchProjectAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create project
    builder
      .addCase(createProjectAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createProjectAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects.push(action.payload);
        state.currentProject = action.payload;
      })
      .addCase(createProjectAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update project
    builder
      .addCase(updateProjectAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProjectAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Update project in list
        const index = state.projects.findIndex(p => p.uuid === action.payload.uuid);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        
        // Update current project if it's the same
        if (state.currentProject?.uuid === action.payload.uuid) {
          state.currentProject = action.payload;
        }
      })
      .addCase(updateProjectAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete project
    builder
      .addCase(deleteProjectAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteProjectAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Remove project from list
        state.projects = state.projects.filter(p => p.uuid !== action.payload);
        
        // Clear current project if it was deleted
        if (state.currentProject?.uuid === action.payload) {
          state.currentProject = null;
        }
      })
      .addCase(deleteProjectAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentProject, clearProjects } = projectsSlice.actions;
export default projectsSlice.reducer;
