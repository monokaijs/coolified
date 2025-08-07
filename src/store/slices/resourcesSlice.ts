import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Resource,
  Application,
  Database,
  Service,
  Environment,
  EnvironmentVariable,
  CreateEnvironmentVariableRequest,
  Deployment
} from '@/types/coolify';
import { resourcesService } from '@/services';

export interface ResourcesState {
  resources: Resource[];
  applications: Application[];
  databases: Database[];
  services: Service[];
  // Project-specific resources
  projectResources: Record<string, Record<string, any>>; // projectUuid -> environmentName -> resources
  projectApplications: Record<string, Record<string, Application[]>>; // projectUuid -> environmentName -> applications
  projectDatabases: Record<string, Record<string, Database[]>>; // projectUuid -> environmentName -> databases
  projectServices: Record<string, Record<string, Service[]>>; // projectUuid -> environmentName -> services
  currentResource: Resource | null;
  currentApplication: Application | null;
  currentDatabase: Database | null;
  currentService: Service | null;
  environmentVariables: Record<string, EnvironmentVariable[]>; // resourceUuid -> envs
  deployments: Deployment[];
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
}

const initialState: ResourcesState = {
  resources: [],
  applications: [],
  databases: [],
  services: [],
  projectResources: {},
  projectApplications: {},
  projectDatabases: {},
  projectServices: {},
  currentResource: null,
  currentApplication: null,
  currentDatabase: null,
  currentService: null,
  environmentVariables: {},
  deployments: [],
  isLoading: false,
  error: null,
  lastFetch: null,
};

// Async thunks
export const fetchResourcesAsync = createAsyncThunk(
  'resources/fetchResources',
  async (_, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getResources();
      if (!response.data) {
        throw new Error('Failed to fetch resources');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch resources');
    }
  }
);

export const fetchApplicationsAsync = createAsyncThunk(
  'resources/fetchApplications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getApplications();
      if (!response.data) {
        throw new Error('Failed to fetch applications');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch applications');
    }
  }
);

export const fetchDatabasesAsync = createAsyncThunk(
  'resources/fetchDatabases',
  async (_, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getDatabases();
      if (!response.data) {
        throw new Error('Failed to fetch databases');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch databases');
    }
  }
);

export const fetchServicesAsync = createAsyncThunk(
  'resources/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getServices();
      if (!response.data) {
        throw new Error('Failed to fetch services');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch services');
    }
  }
);

export const startResourceAsync = createAsyncThunk(
  'resources/startResource',
  async ({ uuid, type }: { uuid: string; type: 'application' | 'database' | 'service' }, { rejectWithValue }) => {
    try {
      switch (type) {
        case 'application':
          await resourcesService.startApplication(uuid);
          break;
        case 'database':
          await resourcesService.startDatabase(uuid);
          break;
        case 'service':
          await resourcesService.startService(uuid);
          break;
      }
      return { uuid, type };
    } catch (error: any) {
      return rejectWithValue(error.message || `Failed to start ${type}`);
    }
  }
);

export const stopResourceAsync = createAsyncThunk(
  'resources/stopResource',
  async ({ uuid, type }: { uuid: string; type: 'application' | 'database' | 'service' }, { rejectWithValue }) => {
    try {
      switch (type) {
        case 'application':
          await resourcesService.stopApplication(uuid);
          break;
        case 'database':
          await resourcesService.stopDatabase(uuid);
          break;
        case 'service':
          await resourcesService.stopService(uuid);
          break;
      }
      return { uuid, type };
    } catch (error: any) {
      return rejectWithValue(error.message || `Failed to stop ${type}`);
    }
  }
);

export const restartResourceAsync = createAsyncThunk(
  'resources/restartResource',
  async ({ uuid, type }: { uuid: string; type: 'application' | 'database' | 'service' }, { rejectWithValue }) => {
    try {
      switch (type) {
        case 'application':
          await resourcesService.restartApplication(uuid);
          break;
        case 'database':
          await resourcesService.restartDatabase(uuid);
          break;
        case 'service':
          await resourcesService.restartService(uuid);
          break;
      }
      return { uuid, type };
    } catch (error: any) {
      return rejectWithValue(error.message || `Failed to restart ${type}`);
    }
  }
);

export const fetchEnvironmentVariablesAsync = createAsyncThunk(
  'resources/fetchEnvironmentVariables',
  async ({ uuid, type }: { uuid: string; type: 'application' | 'service' }, { rejectWithValue }) => {
    try {
      let response;
      switch (type) {
        case 'application':
          response = await resourcesService.getApplicationEnvs(uuid);
          break;
        case 'service':
          response = await resourcesService.getServiceEnvs(uuid);
          break;
        default:
          throw new Error('Invalid resource type for environment variables');
      }
      
      if (!response.data) {
        throw new Error('Failed to fetch environment variables');
      }
      return { uuid, envs: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch environment variables');
    }
  }
);

export const fetchDeploymentsAsync = createAsyncThunk(
  'resources/fetchDeployments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getDeployments();
      if (!response.data) {
        throw new Error('Failed to fetch deployments');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch deployments');
    }
  }
);

// Project-specific resource async thunks
export const fetchProjectEnvironmentResourcesAsync = createAsyncThunk(
  'resources/fetchProjectEnvironmentResources',
  async ({ projectUuid, environmentName }: { projectUuid: string; environmentName: string }, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getProjectEnvironmentResources(projectUuid, environmentName);
      if (!response.data) {
        throw new Error('Failed to fetch project environment resources');
      }
      return { projectUuid, environmentName, resources: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch project environment resources');
    }
  }
);

export const fetchProjectApplicationsAsync = createAsyncThunk(
  'resources/fetchProjectApplications',
  async ({ projectUuid, environmentName }: { projectUuid: string; environmentName: string }, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getProjectApplications(projectUuid, environmentName);
      if (!response.data) {
        throw new Error('Failed to fetch project applications');
      }
      return { projectUuid, environmentName, applications: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch project applications');
    }
  }
);

export const fetchProjectDatabasesAsync = createAsyncThunk(
  'resources/fetchProjectDatabases',
  async ({ projectUuid, environmentName }: { projectUuid: string; environmentName: string }, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getProjectDatabases(projectUuid, environmentName);
      if (!response.data) {
        throw new Error('Failed to fetch project databases');
      }
      return { projectUuid, environmentName, databases: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch project databases');
    }
  }
);

export const fetchProjectServicesAsync = createAsyncThunk(
  'resources/fetchProjectServices',
  async ({ projectUuid, environmentName }: { projectUuid: string; environmentName: string }, { rejectWithValue }) => {
    try {
      const response = await resourcesService.getProjectServices(projectUuid, environmentName);
      if (!response.data) {
        throw new Error('Failed to fetch project services');
      }
      return { projectUuid, environmentName, services: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch project services');
    }
  }
);

const resourcesSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentResource: (state, action: PayloadAction<Resource | null>) => {
      state.currentResource = action.payload;
    },
    setCurrentApplication: (state, action: PayloadAction<Application | null>) => {
      state.currentApplication = action.payload;
    },
    setCurrentDatabase: (state, action: PayloadAction<Database | null>) => {
      state.currentDatabase = action.payload;
    },
    setCurrentService: (state, action: PayloadAction<Service | null>) => {
      state.currentService = action.payload;
    },
    clearResources: (state) => {
      state.resources = [];
      state.applications = [];
      state.databases = [];
      state.services = [];
      state.projectResources = {};
      state.projectApplications = {};
      state.projectDatabases = {};
      state.projectServices = {};
      state.currentResource = null;
      state.currentApplication = null;
      state.currentDatabase = null;
      state.currentService = null;
      state.environmentVariables = {};
      state.deployments = [];
      state.lastFetch = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch resources
    builder
      .addCase(fetchResourcesAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResourcesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.resources = action.payload;
        state.lastFetch = Date.now();
      })
      .addCase(fetchResourcesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch applications
    builder
      .addCase(fetchApplicationsAsync.fulfilled, (state, action) => {
        state.applications = action.payload;
      });

    // Fetch databases
    builder
      .addCase(fetchDatabasesAsync.fulfilled, (state, action) => {
        state.databases = action.payload;
      });

    // Fetch services
    builder
      .addCase(fetchServicesAsync.fulfilled, (state, action) => {
        state.services = action.payload;
      });

    // Start/Stop/Restart resource
    builder
      .addCase(startResourceAsync.fulfilled, (state, action) => {
        // Update resource status optimistically
        const { uuid, type } = action.payload;
        // In a real app, you'd update the status to 'starting' or similar
      })
      .addCase(stopResourceAsync.fulfilled, (state, action) => {
        // Update resource status optimistically
        const { uuid, type } = action.payload;
        // In a real app, you'd update the status to 'stopping' or similar
      })
      .addCase(restartResourceAsync.fulfilled, (state, action) => {
        // Update resource status optimistically
        const { uuid, type } = action.payload;
        // In a real app, you'd update the status to 'restarting' or similar
      });

    // Fetch environment variables
    builder
      .addCase(fetchEnvironmentVariablesAsync.fulfilled, (state, action) => {
        const { uuid, envs } = action.payload;
        state.environmentVariables[uuid] = envs;
      });

    // Fetch deployments
    builder
      .addCase(fetchDeploymentsAsync.fulfilled, (state, action) => {
        state.deployments = action.payload;
      });

    // Project-specific resource fetching
    builder
      .addCase(fetchProjectEnvironmentResourcesAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectEnvironmentResourcesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectUuid, environmentName, resources } = action.payload;
        if (!state.projectResources[projectUuid]) {
          state.projectResources[projectUuid] = {};
        }
        state.projectResources[projectUuid][environmentName] = resources;
      })
      .addCase(fetchProjectEnvironmentResourcesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Project applications
    builder
      .addCase(fetchProjectApplicationsAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectApplicationsAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectUuid, environmentName, applications } = action.payload;
        if (!state.projectApplications[projectUuid]) {
          state.projectApplications[projectUuid] = {};
        }
        state.projectApplications[projectUuid][environmentName] = applications;
      })
      .addCase(fetchProjectApplicationsAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Project databases
    builder
      .addCase(fetchProjectDatabasesAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectDatabasesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectUuid, environmentName, databases } = action.payload;
        if (!state.projectDatabases[projectUuid]) {
          state.projectDatabases[projectUuid] = {};
        }
        state.projectDatabases[projectUuid][environmentName] = databases;
      })
      .addCase(fetchProjectDatabasesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Project services
    builder
      .addCase(fetchProjectServicesAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectServicesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectUuid, environmentName, services } = action.payload;
        if (!state.projectServices[projectUuid]) {
          state.projectServices[projectUuid] = {};
        }
        state.projectServices[projectUuid][environmentName] = services;
      })
      .addCase(fetchProjectServicesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentResource,
  setCurrentApplication,
  setCurrentDatabase,
  setCurrentService,
  clearResources
} = resourcesSlice.actions;

export default resourcesSlice.reducer;
