import React, { useEffect } from 'react';
import { View, FlatList, RefreshControl, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchServersAsync, setCurrentServer, validateServerAsync } from '@/store/slices/serversSlice';
import { Server } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const ServerCard: React.FC<{
  server: Server;
  onPress: () => void;
  onValidate: () => void;
}> = ({ server, onPress, onValidate }) => {
  const getStatusColor = () => {
    if (!server.is_reachable) return 'bg-red-500';
    if (!server.is_usable) return 'bg-yellow-500';
    return 'bg-green500';
  };

  const getStatusText = () => {
    if (!server.is_reachable) return 'Unreachable';
    if (!server.is_usable) return 'Not Usable';
    return 'Online';
  };

  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1">
          <Icon name="Server" className="w-6 h-6 text-neutrals100 mr-3" />
          <View className="flex-1">
            <AppText variant="heading3" numberOfLines={1}>
              {server.name}
            </AppText>
            <AppText className="text-neutrals400 text-sm">
              {server.ip}:{server.port}
            </AppText>
          </View>
        </View>
        <View className="flex-row items-center">
          <Pressable
            onPress={onValidate}
            className="p-2 mr-2"
          >
            <Icon name="RefreshCw" className="w-5 h-5 text-neutrals400" />
          </Pressable>
          <View className={`w-3 h-3 ${getStatusColor()} rounded-full`} />
        </View>
      </View>

      {server.description && (
        <AppText className="text-neutrals300 text-sm mb-2">
          {server.description}
        </AppText>
      )}

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <AppText className="text-neutrals500 text-xs mr-4">
            Status: {getStatusText()}
          </AppText>
          {server.is_build_server && (
            <View className="bg-blue-500/20 px-2 py-1 rounded">
              <AppText className="text-blue-400 text-xs">Build Server</AppText>
            </View>
          )}
          {server.is_localhost && (
            <View className="bg-purple-500/20 px-2 py-1 rounded ml-2">
              <AppText className="text-purple-400 text-xs">Localhost</AppText>
            </View>
          )}
        </View>
        <AppText className="text-neutrals500 text-xs">
          User: {server.user}
        </AppText>
      </View>
    </Pressable>
  );
};

const ServersScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { servers, isLoading, error } = useAppSelector(state => state.servers);

  useEffect(() => {
    dispatch(fetchServersAsync());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchServersAsync());
  };

  const handleServerPress = (server: Server) => {
    dispatch(setCurrentServer(server));
    navigation.navigate('ServerDetail', { serverUuid: server.uuid });
  };

  const handleValidateServer = (server: Server) => {
    dispatch(validateServerAsync(server.uuid));
  };

  const handleCreateServer = () => {
    navigation.navigate('CreateServer');
  };

  const renderServer = ({ item }: { item: Server }) => (
    <ServerCard
      server={item}
      onPress={() => handleServerPress(item)}
      onValidate={() => handleValidateServer(item)}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="Server" className="w-16 h-16 text-neutrals600 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        No Servers Found
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        Add your first server to start deploying applications with Coolify.
      </AppText>
      <AppButton variant="primary" onPress={handleCreateServer}>
        Add Server
      </AppButton>
    </View>
  );

  const renderError = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        Error Loading Servers
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        {error}
      </AppText>
      <AppButton variant="primary" onPress={handleRefresh}>
        Try Again
      </AppButton>
    </View>
  );

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        <View className="flex-row items-center justify-between p-4 pt-safe-offset-4">
          <AppText variant="heading1">Servers</AppText>
          <Pressable
            onPress={handleCreateServer}
            className="bg-primary p-2 rounded-lg"
          >
            <Icon name="Plus" className="w-6 h-6 text-white" />
          </Pressable>
        </View>

        {error && !isLoading ? (
          renderError()
        ) : servers.length === 0 && !isLoading ? (
          renderEmptyState()
        ) : (
          <View className="flex-1">
            <View className="px-4 pb-2">
              <AppText className="text-neutrals300 text-sm">
                Manage your servers and monitor their status. Click the refresh icon to validate server connectivity.
              </AppText>
            </View>

            <FlatList
              data={servers}
              renderItem={renderServer}
              keyExtractor={(item) => item.uuid}
              contentContainerStyle={{ padding: 16, paddingTop: 0 }}
              refreshControl={
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={handleRefresh}
                  tintColor="#6366f1"
                />
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
    </AuthGuard>
  );
};

export default ServersScreen;
