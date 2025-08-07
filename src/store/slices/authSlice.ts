import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {CoolifyConfig, Team, TeamMember} from '@/types/coolify';
import {authService, coolifyApi} from '@/services';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  config: CoolifyConfig | null;
  currentTeam: Team | null;
  teamMembers: TeamMember[];
  error: string | null;
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'failed';
}

const initialState: AuthState = {
  isAuthenticated: false,
  isLoading: false,
  config: null,
  currentTeam: null,
  teamMembers: [],
  error: null,
  connectionStatus: 'idle',
};

// Async thunks
export const initializeApiAsync = createAsyncThunk(
  'auth/initializeApi',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const { config, isAuthenticated } = state.auth;

      if (!isAuthenticated || !config) {
        console.log('🔧 No saved auth config found, skipping API initialization');
        return null;
      }

      console.log('🔧 Reinitializing API client with saved config...');
      console.log('📡 Server URL:', config.server_url);
      console.log('🔑 Has API Token:', !!config.api_token);

      // Reinitialize the API service with saved config
      coolifyApi.initialize(config);

      // Test the connection to make sure it's still valid
      console.log('🏥 Testing saved connection...');
      const healthResponse = await authService.validateConnection();

      if (!healthResponse && typeof healthResponse !== 'string') {
        throw new Error('Saved connection is no longer valid');
      }

      console.log('✅ API client reinitialized successfully');
      return config;
    } catch (error: any) {
      console.error('❌ Failed to reinitialize API client:', error);
      return rejectWithValue(error.message || 'Failed to reinitialize API client');
    }
  }
);

export const loginAsync = createAsyncThunk(
  'auth/login',
  async (config: CoolifyConfig, { rejectWithValue }) => {
    try {
      console.log('🔐 Starting login process...');
      console.log('📡 Server URL:', config.server_url);
      console.log('🔑 API Token:', config.api_token ? '***' + config.api_token.slice(-4) : 'Not provided');

      // Initialize the API service with the config
      coolifyApi.initialize(config);

      console.log('🏥 Testing health endpoint...');
      // Test the connection
      const healthResponse = await authService.validateConnection();
      console.log('🏥 Health response:', healthResponse);

      // For health endpoint, we might get a simple string response
      if (!healthResponse && typeof healthResponse !== 'string') {
        throw new Error('Health check failed - server may be unreachable');
      }

      console.log('👥 Getting team information...');
      // Get current team information
      const teamResponse = await authService.getCurrentTeam();
      console.log('👥 Team response:', teamResponse);

      // Handle both wrapped and direct responses
      const teamData = teamResponse.data || teamResponse;
      if (!teamData) {
        throw new Error('Failed to get team information - check API token permissions');
      }

      console.log('👤 Getting team members...');
      // Get team members
      const membersResponse = await authService.getCurrentTeamMembers();
      console.log('👤 Members response:', membersResponse);

      // Handle both wrapped and direct responses
      const membersData = membersResponse.data || membersResponse || [];

      console.log('✅ Login successful!');
      return {
        config,
        team: teamData,
        members: Array.isArray(membersData) ? membersData : [],
      };
    } catch (error: any) {
      console.error('❌ Login failed:', error);

      // Provide more specific error messages
      if (error.status === 404) {
        return rejectWithValue('API endpoint not found. Please check your server URL and ensure Coolify API is enabled.');
      } else if (error.status === 401) {
        return rejectWithValue('Invalid API token. Please check your token and permissions.');
      } else if (error.status === 403) {
        return rejectWithValue('Access forbidden. Your API token may not have sufficient permissions.');
      } else if (error.message?.includes('fetch')) {
        return rejectWithValue('Cannot connect to server. Please check your server URL and network connection.');
      }

      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const validateConnectionAsync = createAsyncThunk(
  'auth/validateConnection',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      if (!state.auth.config) {
        throw new Error('No configuration found');
      }

      console.log('🔄 Validating existing connection...');

      // Re-initialize the API service
      coolifyApi.initialize(state.auth.config);

      // Test the connection
      const response = await authService.validateConnection();
      if (!response && typeof response !== 'string') {
        throw new Error('Connection validation failed');
      }

      console.log('✅ Connection validation successful');
      return response;
    } catch (error: any) {
      console.error('❌ Connection validation failed:', error);
      return rejectWithValue(error.message || 'Connection validation failed');
    }
  }
);

export const reconnectAsync = createAsyncThunk(
  'auth/reconnect',
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      if (!state.auth.config) {
        throw new Error('No saved configuration found');
      }

      console.log('🔄 Attempting to reconnect...');

      // Try to login again with saved config
      const result = await dispatch(loginAsync(state.auth.config)).unwrap();

      console.log('✅ Reconnection successful');
      return result;
    } catch (error: any) {
      console.error('❌ Reconnection failed:', error);
      return rejectWithValue(error.message || 'Reconnection failed');
    }
  }
);

export const refreshTeamDataAsync = createAsyncThunk(
  'auth/refreshTeamData',
  async (_, { rejectWithValue }) => {
    try {
      // Get current team information
      const teamResponse = await authService.getCurrentTeam();
      if (!teamResponse.data) {
        throw new Error('Failed to get team information');
      }

      // Get team members
      const membersResponse = await authService.getCurrentTeamMembers();

      return {
        team: teamResponse.data,
        members: membersResponse.data || [],
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to refresh team data');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.config = null;
      state.currentTeam = null;
      state.teamMembers = [];
      state.error = null;
      state.connectionStatus = 'idle';
    },
    clearError: (state) => {
      state.error = null;
    },
    setConnectionStatus: (state, action: PayloadAction<AuthState['connectionStatus']>) => {
      state.connectionStatus = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Initialize API
    builder
      .addCase(initializeApiAsync.pending, (state) => {
        state.connectionStatus = 'connecting';
      })
      .addCase(initializeApiAsync.fulfilled, (state, action) => {
        if (action.payload) {
          state.connectionStatus = 'connected';
          state.error = null;
        }
      })
      .addCase(initializeApiAsync.rejected, (state, action) => {
        state.connectionStatus = 'failed';
        state.error = action.payload as string;
        // Don't log out the user, just mark connection as failed
        // They can try to reconnect or login again
      });

    // Login
    builder
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.connectionStatus = 'connecting';
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.config = action.payload.config;
        // Handle both direct team data and wrapped responses
        state.currentTeam = (action.payload.team as any)?.data || action.payload.team;
        state.teamMembers = action.payload.members;
        state.error = null;
        state.connectionStatus = 'connected';
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.error = action.payload as string;
        state.connectionStatus = 'failed';
      });

    // Validate connection
    builder
      .addCase(validateConnectionAsync.pending, (state) => {
        state.connectionStatus = 'connecting';
      })
      .addCase(validateConnectionAsync.fulfilled, (state) => {
        state.connectionStatus = 'connected';
        state.error = null;
      })
      .addCase(validateConnectionAsync.rejected, (state, action) => {
        state.connectionStatus = 'failed';
        state.error = action.payload as string;
      });

    // Refresh team data
    builder
      .addCase(refreshTeamDataAsync.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshTeamDataAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTeam = action.payload.team;
        state.teamMembers = action.payload.members;
        state.error = null;
      })
      .addCase(refreshTeamDataAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Reconnect
    builder
      .addCase(reconnectAsync.pending, (state) => {
        state.isLoading = true;
        state.connectionStatus = 'connecting';
        state.error = null;
      })
      .addCase(reconnectAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.config = action.payload.config;
        // Handle both direct team data and wrapped responses
        const teamData = (action.payload.team as any)?.data || action.payload.team;
        state.currentTeam = teamData;
        state.teamMembers = action.payload.members;
        state.error = null;
        state.connectionStatus = 'connected';
      })
      .addCase(reconnectAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.connectionStatus = 'failed';
        state.error = action.payload as string;
        // Don't automatically log out on reconnect failure
        // User can try again or login manually
      });
  },
});

export const { logout, clearError, setConnectionStatus } = authSlice.actions;
export default authSlice.reducer;
