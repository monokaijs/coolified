import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { initializeApiAsync, reconnectAsync } from '@/store/slices/authSlice';
import { AppText } from '@/components/ui';
import AppButton from '@/components/ui/AppButton';

interface AppInitializerProps {
  children: React.ReactNode;
}

/**
 * AppInitializer component that handles app startup initialization
 * This component automatically reinitializes the API client with saved auth data
 * when the app starts up and Redux state is restored from persistence
 */
const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, config, connectionStatus, error } = useAppSelector(state => state.auth);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    // Only initialize if we have saved auth data and haven't already tried
    if (isAuthenticated && config && connectionStatus === 'idle' && !hasInitialized) {
      console.log('🚀 App starting up - reinitializing API client...');
      setHasInitialized(true);
      dispatch(initializeApiAsync());
    }
  }, [dispatch, isAuthenticated, config, connectionStatus, hasInitialized]);

  const handleReconnect = () => {
    console.log('🔄 User requested reconnection...');
    dispatch(reconnectAsync());
  };

  const handleRetryConnection = () => {
    console.log('🔄 User requested retry connection...');
    dispatch(initializeApiAsync());
  };

  // Show connection error UI if authenticated but connection failed
  if (isAuthenticated && connectionStatus === 'failed' && error) {
    return (
      <View className="flex-1 justify-center items-center p-8 bg-background">
        <AppText variant="heading2" className="text-center mb-4">
          Connection Failed
        </AppText>
        <AppText className="text-neutrals400 text-center mb-6">
          {error}
        </AppText>
        <View className="gap-3 w-full max-w-sm">
          <AppButton variant="primary" onPress={handleRetryConnection}>
            Retry Connection
          </AppButton>
          <AppButton variant="outline" onPress={handleReconnect}>
            Reconnect
          </AppButton>
        </View>
      </View>
    );
  }

  // Always render children - initialization happens in background
  return <>{children}</>;
};

export default AppInitializer;
