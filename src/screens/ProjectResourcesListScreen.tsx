import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchProjectApplicationsAsync,
  fetchProjectDatabasesAsync,
  fetchProjectServicesAsync,
  setCurrentResource,
  startResourceAsync,
  stopResourceAsync,
  restartResourceAsync
} from '@/store/slices/resourcesSlice';
import { fetchProjectEnvironmentsAsync } from '@/store/slices/environmentsSlice';
import { Resource, ResourceType, Application, Database, Service, Environment } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

interface ProjectResourcesListScreenProps {
  route: {
    params: {
      projectUuid: string;
    };
  };
}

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
        return 'bg-green-500';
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
            className="flex-1 bg-green-500/20 border border-green-500/30 rounded-lg py-2 px-3"
          >
            <View className="flex-row items-center justify-center">
              <Icon name="Play" className="w-4 h-4 text-green-400 mr-2" />
              <AppText className="text-green-400 text-sm">Start</AppText>
            </View>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
};

const ProjectResourcesListScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { projectUuid } = route.params as { projectUuid: string };
  const { projectApplications, projectDatabases, projectServices, isLoading: resourcesLoading, error: resourcesError } = useAppSelector(state => state.resources);
  const { currentProject } = useAppSelector(state => state.projects);
  const { environments, isLoading: environmentsLoading, error: environmentsError } = useAppSelector(state => state.environments);
  const [selectedFilter, setSelectedFilter] = useState<ResourceType | 'all'>('all');
  const [environmentsFetched, setEnvironmentsFetched] = useState(false);

  // First useEffect: Fetch environments for the project
  useEffect(() => {
    if (!environmentsFetched) {
      console.log('🌍 Fetching environments for project:', projectUuid);
      dispatch(fetchProjectEnvironmentsAsync(projectUuid))
        .unwrap()
        .then(() => {
          console.log('✅ Environments fetched successfully');
          setEnvironmentsFetched(true);
        })
        .catch((error) => {
          console.error('❌ Failed to fetch environments:', error);
          setEnvironmentsFetched(true); // Still set to true to prevent infinite retries
        });
    }
  }, [dispatch, projectUuid, environmentsFetched]);

  // Second useEffect: Fetch resources after environments are loaded
  useEffect(() => {
    if (environmentsFetched) {
      const projectEnvironments = environments[projectUuid] || [];

      if (projectEnvironments.length > 0) {
        console.log('📦 Fetching resources for environments:', projectEnvironments.map(env => env.name));

        // Fetch resources for each actual environment
        projectEnvironments.forEach(env => {
          dispatch(fetchProjectApplicationsAsync({ projectUuid, environmentName: env.name }));
          dispatch(fetchProjectDatabasesAsync({ projectUuid, environmentName: env.name }));
          dispatch(fetchProjectServicesAsync({ projectUuid, environmentName: env.name }));
        });
      } else {
        console.log('ℹ️ No environments found for project');
      }
    }
  }, [dispatch, projectUuid, environments, environmentsFetched]);

  const handleRefresh = () => {
    console.log('🔄 Refreshing environments and resources...');

    // First refresh environments
    setEnvironmentsFetched(false);
    dispatch(fetchProjectEnvironmentsAsync(projectUuid))
      .unwrap()
      .then(() => {
        console.log('✅ Environments refreshed');
        setEnvironmentsFetched(true);

        // Then refresh resources for all environments
        const projectEnvironments = environments[projectUuid] || [];
        projectEnvironments.forEach(env => {
          dispatch(fetchProjectApplicationsAsync({ projectUuid, environmentName: env.name }));
          dispatch(fetchProjectDatabasesAsync({ projectUuid, environmentName: env.name }));
          dispatch(fetchProjectServicesAsync({ projectUuid, environmentName: env.name }));
        });
      })
      .catch((error) => {
        console.error('❌ Failed to refresh environments:', error);
        setEnvironmentsFetched(true);
      });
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

  // Get project-specific resources from all environments
  const getProjectResourcesFromAllEnvironments = () => {
    const projectEnvironments = environments[projectUuid] || [];
    const allApps: Application[] = [];
    const allDbs: Database[] = [];
    const allServices: Service[] = [];

    // Collect resources from all environments for this project
    projectEnvironments.forEach(env => {
      const envApps = projectApplications[projectUuid]?.[env.name] || [];
      const envDbs = projectDatabases[projectUuid]?.[env.name] || [];
      const envServices = projectServices[projectUuid]?.[env.name] || [];

      allApps.push(...envApps);
      allDbs.push(...envDbs);
      allServices.push(...envServices);
    });

    return { allApps, allDbs, allServices };
  };

  const { allApps, allDbs, allServices } = getProjectResourcesFromAllEnvironments();

  // Combine all project resources for display
  const allProjectResources: Resource[] = [
    ...allApps.map(app => ({
      uuid: app.uuid,
      name: app.name,
      type: 'application' as ResourceType,
      status: app.status,
      environment_name: app.environment_name,
      project_uuid: app.project_uuid,
      created_at: app.created_at,
      updated_at: app.updated_at,
    })),
    ...allDbs.map(db => ({
      uuid: db.uuid,
      name: db.name,
      type: 'database' as ResourceType,
      status: db.status,
      environment_name: db.environment_name,
      project_uuid: db.project_uuid,
      created_at: db.created_at,
      updated_at: db.updated_at,
    })),
    ...allServices.map(svc => ({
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
    ? allProjectResources
    : allProjectResources.filter(r => r.type === selectedFilter);

  const renderResource = ({ item }: { item: Resource }) => (
    <ResourceCard
      resource={item}
      onPress={() => handleResourcePress(item)}
      onStart={() => handleStartResource(item)}
      onStop={() => handleStopResource(item)}
      onRestart={() => handleRestartResource(item)}
    />
  );

  const renderEmptyState = () => {
    const projectEnvironments = environments[projectUuid] || [];

    if (!environmentsFetched || environmentsLoading) {
      return (
        <View className="flex-1 justify-center items-center p-8">
          <Icon name="Loader" className="w-16 h-16 text-neutrals600 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Loading Environments
          </AppText>
          <AppText className="text-neutrals400 text-center">
            Fetching project environments...
          </AppText>
        </View>
      );
    }

    if (projectEnvironments.length === 0) {
      return (
        <View className="flex-1 justify-center items-center p-8">
          <Icon name="GitBranch" className="w-16 h-16 text-neutrals600 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            No Environments Found
          </AppText>
          <AppText className="text-neutrals400 text-center mb-6">
            This project doesn't have any environments yet. Create an environment to deploy resources.
          </AppText>
        </View>
      );
    }

    return (
      <View className="flex-1 justify-center items-center p-8">
        <Icon name="Package" className="w-16 h-16 text-neutrals600 mb-4" />
        <AppText variant="heading3" className="text-center mb-2">
          No Resources Found
        </AppText>
        <AppText className="text-neutrals400 text-center mb-6">
          {selectedFilter === 'all'
            ? 'No resources found in this project. Deploy your first application, database, or service.'
            : `No ${selectedFilter}s found in this project.`
          }
        </AppText>
        <AppText className="text-neutrals500 text-center text-xs">
          Environments: {projectEnvironments.map(env => env.name).join(', ')}
        </AppText>
      </View>
    );
  };

  const filterOptions: { key: ResourceType | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'Package' },
    { key: 'application', label: 'Apps', icon: 'Code' },
    { key: 'database', label: 'DBs', icon: 'Database' },
    { key: 'service', label: 'Services', icon: 'Settings' },
  ];

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        <View className="flex-row items-center p-4 pt-safe-offset-4 border-b border-neutrals800">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 p-2 -ml-2"
          >
            <Icon name="ArrowLeft" className="w-6 h-6 text-foreground" />
          </Pressable>
          <View className="flex-1">
            <AppText variant="heading2">Project Resources</AppText>
            <AppText className="text-neutrals400 text-sm">
              {currentProject?.name || 'Project'}
              {environmentsFetched && (
                <AppText className="text-neutrals500 text-xs">
                  {' • '}{(environments[projectUuid] || []).length} environment(s)
                </AppText>
              )}
            </AppText>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleRefresh}
              className="bg-neutrals800 p-2 rounded-lg"
            >
              <Icon name="RefreshCw" className="w-6 h-6 text-neutrals100" />
            </Pressable>
          </View>
        </View>

        {/* Filter Tabs - Only show if environments are loaded */}
        {environmentsFetched && !environmentsLoading && (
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
        )}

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
                refreshing={environmentsLoading || resourcesLoading}
                onRefresh={handleRefresh}
                tintColor="#6366f1"
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}

        {(environmentsError || resourcesError) && (
          <View className="p-4 bg-red-500/10 border-t border-red-500/20">
            <AppText className="text-red-400 text-sm text-center">
              {environmentsError || resourcesError}
            </AppText>
          </View>
        )}
      </View>
    </AuthGuard>
  );
};

export default ProjectResourcesListScreen;
