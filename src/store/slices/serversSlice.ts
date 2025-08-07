import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Server, CreateServerRequest, UpdateServerRequest, Resource } from '@/types/coolify';
import { serversService } from '@/services';

export interface ServersState {
  servers: Server[];
  currentServer: Server | null;
  serverResources: Record<string, Resource[]>; // serverUuid -> resources
  serverDomains: Record<string, string[]>; // serverUuid -> domains
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
}

const initialState: ServersState = {
  servers: [],
  currentServer: null,
  serverResources: {},
  serverDomains: {},
  isLoading: false,
  error: null,
  lastFetch: null,
};

// Async thunks
export const fetchServersAsync = createAsyncThunk(
  'servers/fetchServers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await serversService.getServers();
      if (!response.data) {
        throw new Error('Failed to fetch servers');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch servers');
    }
  }
);

export const fetchServerAsync = createAsyncThunk(
  'servers/fetchServer',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await serversService.getServer(uuid);
      if (!response.data) {
        throw new Error('Failed to fetch server');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch server');
    }
  }
);

export const createServerAsync = createAsyncThunk(
  'servers/createServer',
  async (data: CreateServerRequest, { rejectWithValue }) => {
    try {
      const response = await serversService.createServer(data);
      if (!response.data) {
        throw new Error('Failed to create server');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create server');
    }
  }
);

export const updateServerAsync = createAsyncThunk(
  'servers/updateServer',
  async ({ uuid, data }: { uuid: string; data: UpdateServerRequest }, { rejectWithValue }) => {
    try {
      const response = await serversService.updateServer(uuid, data);
      if (!response.data) {
        throw new Error('Failed to update server');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update server');
    }
  }
);

export const deleteServerAsync = createAsyncThunk(
  'servers/deleteServer',
  async (uuid: string, { rejectWithValue }) => {
    try {
      await serversService.deleteServer(uuid);
      return uuid;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete server');
    }
  }
);

export const validateServerAsync = createAsyncThunk(
  'servers/validateServer',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await serversService.validateServer(uuid);
      if (!response.data) {
        throw new Error('Failed to validate server');
      }
      return { uuid, validation: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to validate server');
    }
  }
);

export const fetchServerResourcesAsync = createAsyncThunk(
  'servers/fetchServerResources',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await serversService.getServerResources(uuid);
      if (!response.data) {
        throw new Error('Failed to fetch server resources');
      }
      return { uuid, resources: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch server resources');
    }
  }
);

export const fetchServerDomainsAsync = createAsyncThunk(
  'servers/fetchServerDomains',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await serversService.getServerDomains(uuid);
      if (!response.data) {
        throw new Error('Failed to fetch server domains');
      }
      return { uuid, domains: response.data };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch server domains');
    }
  }
);

const serversSlice = createSlice({
  name: 'servers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentServer: (state, action: PayloadAction<Server | null>) => {
      state.currentServer = action.payload;
    },
    clearServers: (state) => {
      state.servers = [];
      state.currentServer = null;
      state.serverResources = {};
      state.serverDomains = {};
      state.lastFetch = null;
    },
    updateServerStatus: (state, action: PayloadAction<{ uuid: string; isReachable: boolean; isUsable: boolean }>) => {
      const server = state.servers.find(s => s.uuid === action.payload.uuid);
      if (server) {
        server.is_reachable = action.payload.isReachable;
        server.is_usable = action.payload.isUsable;
      }
      if (state.currentServer?.uuid === action.payload.uuid) {
        state.currentServer.is_reachable = action.payload.isReachable;
        state.currentServer.is_usable = action.payload.isUsable;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch servers
    builder
      .addCase(fetchServersAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchServersAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.servers = action.payload;
        state.lastFetch = Date.now();
      })
      .addCase(fetchServersAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch single server
    builder
      .addCase(fetchServerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchServerAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentServer = action.payload;
        
        // Update server in list if it exists
        const index = state.servers.findIndex(s => s.uuid === action.payload.uuid);
        if (index !== -1) {
          state.servers[index] = action.payload;
        }
      })
      .addCase(fetchServerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create server
    builder
      .addCase(createServerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createServerAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.servers.push(action.payload);
        state.currentServer = action.payload;
      })
      .addCase(createServerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update server
    builder
      .addCase(updateServerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateServerAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Update server in list
        const index = state.servers.findIndex(s => s.uuid === action.payload.uuid);
        if (index !== -1) {
          state.servers[index] = action.payload;
        }
        
        // Update current server if it's the same
        if (state.currentServer?.uuid === action.payload.uuid) {
          state.currentServer = action.payload;
        }
      })
      .addCase(updateServerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete server
    builder
      .addCase(deleteServerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteServerAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Remove server from list
        state.servers = state.servers.filter(s => s.uuid !== action.payload);
        
        // Clear current server if it was deleted
        if (state.currentServer?.uuid === action.payload) {
          state.currentServer = null;
        }
        
        // Clear server resources and domains
        delete state.serverResources[action.payload];
        delete state.serverDomains[action.payload];
      })
      .addCase(deleteServerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Validate server
    builder
      .addCase(validateServerAsync.fulfilled, (state, action) => {
        const { uuid, validation } = action.payload;
        const server = state.servers.find(s => s.uuid === uuid);
        if (server) {
          server.is_reachable = validation.is_reachable;
          server.is_usable = validation.is_usable;
        }
        if (state.currentServer?.uuid === uuid) {
          state.currentServer.is_reachable = validation.is_reachable;
          state.currentServer.is_usable = validation.is_usable;
        }
      });

    // Fetch server resources
    builder
      .addCase(fetchServerResourcesAsync.fulfilled, (state, action) => {
        const { uuid, resources } = action.payload;
        state.serverResources[uuid] = resources;
      });

    // Fetch server domains
    builder
      .addCase(fetchServerDomainsAsync.fulfilled, (state, action) => {
        const { uuid, domains } = action.payload;
        state.serverDomains[uuid] = domains;
      });
  },
});

export const { 
  clearError, 
  setCurrentServer, 
  clearServers,
  updateServerStatus
} = serversSlice.actions;

export default serversSlice.reducer;
