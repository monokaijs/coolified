import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchResourcesAsync,
  fetchApplicationsAsync,
  fetchDatabasesAsync,
  fetchServicesAsync,
  setCurrentResource,
  startResourceAsync,
  stopResourceAsync,
  restartResourceAsync
} from '@/store/slices/resourcesSlice';
import { Resource, ResourceType } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

const ResourceCard: React.FC<{
  resource: Resource;
  onPress: () => void;
  onStart: () => void;
  onStop: () => void;
  onRestart: () => void;
}> = ({ resource, onPress, onStart, onStop, onRestart }) => {
  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case 'application':
        return 'Code';
      case 'database':
        return 'Database';
      case 'service':
        return 'Settings';
      default:
        return 'Package';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
        return 'bg-green500';
      case 'stopped':
        return 'bg-red-500';
      case 'starting':
      case 'restarting':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-600';
      default:
        return 'bg-gray-500';
    }
  };

  const isRunning = resource.status.toLowerCase() === 'running';

  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <Icon
            name={getResourceIcon(resource.type)}
            className="w-6 h-6 text-neutrals100 mr-3"
          />
          <View className="flex-1">
            <AppText variant="heading3" numberOfLines={1}>
              {resource.name}
            </AppText>
            <AppText className="text-neutrals400 text-sm capitalize">
              {resource.type} • {resource.environment_name}
            </AppText>
          </View>
        </View>
        <View className="flex-row items-center">
          <View className={`w-2 h-2 ${getStatusColor(resource.status)} rounded-full mr-2`} />
          <AppText className="text-neutrals300 text-sm capitalize">
            {resource.status}
          </AppText>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-2">
        {isRunning ? (
          <>
            <Pressable
              onPress={onStop}
              className="flex-1 bg-red-500/20 border border-red-500/30 rounded-lg py-2 px-3"
            >
              <View className="flex-row items-center justify-center">
                <Icon name="Square" className="w-4 h-4 text-red-400 mr-2" />
                <AppText className="text-red-400 text-sm">Stop</AppText>
              </View>
            </Pressable>
            <Pressable
              onPress={onRestart}
              className="flex-1 bg-yellow-500/20 border border-yellow-500/30 rounded-lg py-2 px-3"
            >
              <View className="flex-row items-center justify-center">
                <Icon name="RotateCcw" className="w-4 h-4 text-yellow-400 mr-2" />
                <AppText className="text-yellow-400 text-sm">Restart</AppText>
              </View>
            </Pressable>
          </>
        ) : (
          <Pressable
            onPress={onStart}
            className="flex-1 bg-green500/20 border border-green500/30 rounded-lg py-2 px-3"
          >
            <View className="flex-row items-center justify-center">
              <Icon name="Play" className="w-4 h-4 text-green400 mr-2" />
              <AppText className="text-green400 text-sm">Start</AppText>
            </View>
          </Pressable>
        )}
      </View>

      <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-neutrals800">
        <AppText className="text-neutrals500 text-xs">
          Project: {resource.uuid?.substring(0, 8)}...
        </AppText>
        <AppText className="text-neutrals500 text-xs">
          {new Date(resource.created_at).toLocaleDateString()}
        </AppText>
      </View>
    </Pressable>
  );
};

const ResourcesScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { resources, applications, databases, services, isLoading, error } = useAppSelector(state => state.resources);
  const [selectedFilter, setSelectedFilter] = useState<ResourceType | 'all'>('all');

  useEffect(() => {
    dispatch(fetchResourcesAsync());
    dispatch(fetchApplicationsAsync());
    dispatch(fetchDatabasesAsync());
    dispatch(fetchServicesAsync());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchResourcesAsync());
    dispatch(fetchApplicationsAsync());
    dispatch(fetchDatabasesAsync());
    dispatch(fetchServicesAsync());
  };

  const handleResourcePress = (resource: Resource) => {
    dispatch(setCurrentResource(resource));
    navigation.navigate('ResourceDetail', {
      resourceUuid: resource.uuid,
      resourceType: resource.type
    });
  };

  const handleStartResource = (resource: Resource) => {
    dispatch(startResourceAsync({ uuid: resource.uuid, type: resource.type as any }));
  };

  const handleStopResource = (resource: Resource) => {
    dispatch(stopResourceAsync({ uuid: resource.uuid, type: resource.type as any }));
  };

  const handleRestartResource = (resource: Resource) => {
    dispatch(restartResourceAsync({ uuid: resource.uuid, type: resource.type as any }));
  };

  // Combine all resources for display
  const allResources: Resource[] = [
    ...applications.map(app => ({
      uuid: app.uuid,
      name: app.name,
      type: 'application' as ResourceType,
      status: app.status,
      environment_name: app.environment_name,
      project_uuid: app.project_uuid,
      created_at: app.created_at,
      updated_at: app.updated_at,
    })),
    ...databases.map(db => ({
      uuid: db.uuid,
      name: db.name,
      type: 'database' as ResourceType,
      status: db.status,
      environment_name: db.environment_name,
      project_uuid: db.project_uuid,
      created_at: db.created_at,
      updated_at: db.updated_at,
    })),
    ...services.map(svc => ({
      uuid: svc.uuid,
      name: svc.name,
      type: 'service' as ResourceType,
      status: 'running', // Services don't have explicit status in the type
      environment_name: svc.environment_name,
      project_uuid: svc.project_uuid,
      created_at: svc.created_at,
      updated_at: svc.updated_at,
    })),
  ];

  const filteredResources = selectedFilter === 'all'
    ? allResources
    : allResources.filter(r => r.type === selectedFilter);

  const renderResource = ({ item }: { item: Resource }) => (
    <ResourceCard
      resource={item}
      onPress={() => handleResourcePress(item)}
      onStart={() => handleStartResource(item)}
      onStop={() => handleStopResource(item)}
      onRestart={() => handleRestartResource(item)}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="Package" className="w-16 h-16 text-neutrals600 mb-4" />
      <AppText variant="heading3" className="text-center mb-2">
        No Resources Found
      </AppText>
      <AppText className="text-neutrals400 text-center mb-6">
        {selectedFilter === 'all'
          ? 'No resources found. Create your first application, database, or service.'
          : `No ${selectedFilter}s found.`
        }
      </AppText>
    </View>
  );

  const filterOptions: { key: ResourceType | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'Package' },
    { key: 'application', label: 'Apps', icon: 'Code' },
    { key: 'database', label: 'DBs', icon: 'Database' },
    { key: 'service', label: 'Services', icon: 'Settings' },
  ];

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        <View className="flex-row items-center justify-between p-4 pt-safe-offset-4">
          <AppText variant="heading1">Resources</AppText>
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleRefresh}
              className="bg-neutrals800 p-2 rounded-lg"
            >
              <Icon name="RefreshCw" className="w-6 h-6 text-neutrals100" />
            </Pressable>
          </View>
        </View>

        {/* Filter Tabs */}
        <View className="flex-row p-4 gap-2">
          {filterOptions.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setSelectedFilter(option.key)}
              className={`flex-row items-center px-3 py-2 rounded-lg ${
                selectedFilter === option.key 
                  ? 'bg-primary' 
                  : 'bg-neutrals800'
              }`}
            >
              <Icon
                name={option.icon as any}
                className={`w-4 h-4 mr-2 ${
                  selectedFilter === option.key 
                    ? 'text-white' 
                    : 'text-neutrals300'
                }`}
              />
              <AppText
                className={`text-sm ${
                  selectedFilter === option.key 
                    ? 'text-white' 
                    : 'text-neutrals300'
                }`}
              >
                {option.label}
              </AppText>
            </Pressable>
          ))}
        </View>

        {filteredResources.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={filteredResources}
            renderItem={renderResource}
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
        )}

        {error && (
          <View className="p-4 bg-red-500/10 border-t border-red-500/20">
            <AppText className="text-red-400 text-sm text-center">
              {error}
            </AppText>
          </View>
        )}
      </View>
    </AuthGuard>
  );
};

export default ResourcesScreen;
