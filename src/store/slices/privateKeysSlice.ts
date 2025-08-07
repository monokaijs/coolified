import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { PrivateKey, CreatePrivateKeyRequest, UpdatePrivateKeyRequest } from '@/types/coolify';
import { privateKeysService } from '@/services';

export interface PrivateKeysState {
  privateKeys: PrivateKey[];
  currentPrivateKey: PrivateKey | null;
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
}

const initialState: PrivateKeysState = {
  privateKeys: [],
  currentPrivateKey: null,
  isLoading: false,
  error: null,
  lastFetch: null,
};

// Async thunks
export const fetchPrivateKeysAsync = createAsyncThunk(
  'privateKeys/fetchPrivateKeys',
  async (_, { rejectWithValue }) => {
    try {
      const response = await privateKeysService.getPrivateKeys();
      if (!response.data) {
        throw new Error('Failed to fetch private keys');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch private keys');
    }
  }
);

export const fetchPrivateKeyAsync = createAsyncThunk(
  'privateKeys/fetchPrivateKey',
  async (uuid: string, { rejectWithValue }) => {
    try {
      const response = await privateKeysService.getPrivateKey(uuid);
      if (!response.data) {
        throw new Error('Failed to fetch private key');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch private key');
    }
  }
);

export const createPrivateKeyAsync = createAsyncThunk(
  'privateKeys/createPrivateKey',
  async (data: CreatePrivateKeyRequest, { rejectWithValue }) => {
    try {
      const response = await privateKeysService.createPrivateKey(data);
      if (!response.data) {
        throw new Error('Failed to create private key');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create private key');
    }
  }
);

export const updatePrivateKeyAsync = createAsyncThunk(
  'privateKeys/updatePrivateKey',
  async ({ uuid, data }: { uuid: string; data: UpdatePrivateKeyRequest }, { rejectWithValue }) => {
    try {
      const response = await privateKeysService.updatePrivateKey(uuid, data);
      if (!response.data) {
        throw new Error('Failed to update private key');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update private key');
    }
  }
);

export const deletePrivateKeyAsync = createAsyncThunk(
  'privateKeys/deletePrivateKey',
  async (uuid: string, { rejectWithValue }) => {
    try {
      await privateKeysService.deletePrivateKey(uuid);
      return uuid;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete private key');
    }
  }
);

const privateKeysSlice = createSlice({
  name: 'privateKeys',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentPrivateKey: (state, action: PayloadAction<PrivateKey | null>) => {
      state.currentPrivateKey = action.payload;
    },
    clearPrivateKeys: (state) => {
      state.privateKeys = [];
      state.currentPrivateKey = null;
      state.lastFetch = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch private keys
    builder
      .addCase(fetchPrivateKeysAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPrivateKeysAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.privateKeys = action.payload;
        state.lastFetch = Date.now();
      })
      .addCase(fetchPrivateKeysAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch single private key
    builder
      .addCase(fetchPrivateKeyAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPrivateKeyAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPrivateKey = action.payload;
        
        // Update private key in list if it exists
        const index = state.privateKeys.findIndex(pk => pk.uuid === action.payload.uuid);
        if (index !== -1) {
          state.privateKeys[index] = action.payload;
        }
      })
      .addCase(fetchPrivateKeyAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create private key
    builder
      .addCase(createPrivateKeyAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPrivateKeyAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.privateKeys.push(action.payload);
        state.currentPrivateKey = action.payload;
      })
      .addCase(createPrivateKeyAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update private key
    builder
      .addCase(updatePrivateKeyAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePrivateKeyAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Update private key in list
        const index = state.privateKeys.findIndex(pk => pk.uuid === action.payload.uuid);
        if (index !== -1) {
          state.privateKeys[index] = action.payload;
        }
        
        // Update current private key if it's the same
        if (state.currentPrivateKey?.uuid === action.payload.uuid) {
          state.currentPrivateKey = action.payload;
        }
      })
      .addCase(updatePrivateKeyAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete private key
    builder
      .addCase(deletePrivateKeyAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deletePrivateKeyAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Remove private key from list
        state.privateKeys = state.privateKeys.filter(pk => pk.uuid !== action.payload);
        
        // Clear current private key if it was deleted
        if (state.currentPrivateKey?.uuid === action.payload) {
          state.currentPrivateKey = null;
        }
      })
      .addCase(deletePrivateKeyAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentPrivateKey, clearPrivateKeys } = privateKeysSlice.actions;
export default privateKeysSlice.reducer;
