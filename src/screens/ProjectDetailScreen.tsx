import React, { useEffect, useState } from 'react';
import { View, ScrollView, FlatList, RefreshControl, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import MenuList from '@/components/ui/MenuList';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchProjectAsync,
  setCurrentProject,
  clearError
} from '@/store/slices/projectsSlice';
import { fetchProjectEnvironmentsAsync, clearEnvironments } from '@/store/slices/environmentsSlice';
import { persistor } from '@/store';
import {
  fetchProjectApplicationsAsync,
  fetchProjectDatabasesAsync,
  fetchProjectServicesAsync,
  setCurrentResource,
  startResourceAsync,
  stopResourceAsync,
  restartResourceAsync
} from '@/store/slices/resourcesSlice';
import { Project, Environment, Resource, ResourceType, Application, Database, Service } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

interface ProjectDetailScreenProps {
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
              {resource.type}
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

const ProjectDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { projectUuid } = route.params as { projectUuid: string };
  const { currentProject, isLoading: projectLoading, error: projectError } = useAppSelector(state => state.projects);
  const { environments, isLoading: environmentsLoading, error: environmentsError } = useAppSelector(state => state.environments);
  const { projectApplications, projectDatabases, projectServices, isLoading: resourcesLoading, error: resourcesError } = useAppSelector(state => state.resources);

  const [selectedEnvironment, setSelectedEnvironment] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<ResourceType | 'all'>('all');
  const [environmentsFetched, setEnvironmentsFetched] = useState(false);

  // Fetch project data
  useEffect(() => {
    dispatch(clearError());
    dispatch(fetchProjectAsync(projectUuid));
  }, [dispatch, projectUuid]);

  // Fetch environments for the project
  useEffect(() => {
    if (!environmentsFetched) {
      console.log('🌍 Fetching environments for project:', projectUuid);

      // Clear any existing environment data to ensure fresh fetch
      dispatch(clearEnvironments());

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

  // Set default environment when environments are loaded
  useEffect(() => {
    if (environmentsFetched && !selectedEnvironment) {
      const projectEnvironments = environments[projectUuid] || [];
      if (projectEnvironments.length > 0) {
        const defaultEnv = projectEnvironments[0].name;
        console.log('🎯 Setting default environment:', defaultEnv);
        setSelectedEnvironment(defaultEnv);
      }
    }
  }, [environmentsFetched, environments, projectUuid, selectedEnvironment]);

  // Fetch resources when environment is selected
  useEffect(() => {
    if (selectedEnvironment && environmentsFetched) {
      console.log('📦 Fetching resources for environment:', selectedEnvironment);
      dispatch(fetchProjectApplicationsAsync({ projectUuid, environmentName: selectedEnvironment }));
      dispatch(fetchProjectDatabasesAsync({ projectUuid, environmentName: selectedEnvironment }));
      dispatch(fetchProjectServicesAsync({ projectUuid, environmentName: selectedEnvironment }));
    }
  }, [dispatch, projectUuid, selectedEnvironment, environmentsFetched]);

  const handleEditProject = () => {
    if (currentProject) {
      navigation.navigate('EditProject', { project: currentProject });
    }
  };

  const handleRefresh = () => {
    console.log('🔄 Refreshing project data...');
    dispatch(fetchProjectAsync(projectUuid));

    // Clear and refresh environments
    dispatch(clearEnvironments());
    setEnvironmentsFetched(false);
    setSelectedEnvironment(null);

    dispatch(fetchProjectEnvironmentsAsync(projectUuid))
      .unwrap()
      .then(() => {
        setEnvironmentsFetched(true);
        // Refresh resources for current environment
        if (selectedEnvironment) {
          dispatch(fetchProjectApplicationsAsync({ projectUuid, environmentName: selectedEnvironment }));
          dispatch(fetchProjectDatabasesAsync({ projectUuid, environmentName: selectedEnvironment }));
          dispatch(fetchProjectServicesAsync({ projectUuid, environmentName: selectedEnvironment }));
        }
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

  const handleClearCache = async () => {
    console.log('🗑️ Clearing persisted cache...');

    // Clear Redux state
    dispatch(clearEnvironments());
    setEnvironmentsFetched(false);
    setSelectedEnvironment(null);

    // Clear persisted storage
    try {
      await persistor.purge();
      console.log('✅ Cache cleared successfully');

      // Force fresh fetch
      setTimeout(() => {
        dispatch(fetchProjectEnvironmentsAsync(projectUuid))
          .unwrap()
          .then(() => {
            console.log('✅ Fresh environments fetched');
            setEnvironmentsFetched(true);
          })
          .catch((error) => {
            console.error('❌ Failed to fetch fresh environments:', error);
            setEnvironmentsFetched(true);
          });
      }, 1000);
    } catch (error) {
      console.error('❌ Failed to clear cache:', error);
    }
  };

  // Get current environment resources
  const getCurrentEnvironmentResources = (): Resource[] => {
    if (!selectedEnvironment) return [];

    const envApps = projectApplications[projectUuid]?.[selectedEnvironment] || [];
    const envDbs = projectDatabases[projectUuid]?.[selectedEnvironment] || [];
    const envServices = projectServices[projectUuid]?.[selectedEnvironment] || [];

    const allResources: Resource[] = [
      ...envApps.map(app => ({
        uuid: app.uuid,
        name: app.name,
        type: 'application' as ResourceType,
        status: app.status,
        environment_name: app.environment_name,
        project_uuid: app.project_uuid,
        created_at: app.created_at,
        updated_at: app.updated_at,
      })),
      ...envDbs.map(db => ({
        uuid: db.uuid,
        name: db.name,
        type: 'database' as ResourceType,
        status: db.status,
        environment_name: db.environment_name,
        project_uuid: db.project_uuid,
        created_at: db.created_at,
        updated_at: db.updated_at,
      })),
      ...envServices.map(svc => ({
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

    return selectedFilter === 'all'
      ? allResources
      : allResources.filter(r => r.type === selectedFilter);
  };

  const handleViewResources = () => {
    navigation.navigate('ProjectResourcesList', { projectUuid });
  };

  const handleViewEnvironments = () => {
    navigation.navigate('ProjectEnvironments', { projectUuid });
  };

  const handleAdvancedSettings = () => {
    navigation.navigate('ProjectAdvancedSettings', { projectUuid });
  };

  if (projectLoading && !currentProject) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background">
          <AppText>Loading project...</AppText>
        </View>
      </AuthGuard>
    );
  }

  if (projectError && !currentProject) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background p-8">
          <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Error Loading Project
          </AppText>
          <AppText className="text-neutrals400 text-center mb-6">
            {projectError}
          </AppText>
          <AppButton variant="primary" onPress={() => navigation.goBack()}>
            Go Back
          </AppButton>
        </View>
      </AuthGuard>
    );
  }

  if (!currentProject) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background">
          <AppText>Project not found</AppText>
        </View>
      </AuthGuard>
    );
  }

  // Get project environments and resources
  const projectEnvironments = environments[projectUuid] || [];
  const currentResources = getCurrentEnvironmentResources();

  // Debug logging
  console.log('🔍 ProjectDetailScreen Debug:', {
    projectUuid,
    environmentsFetched,
    projectEnvironments: projectEnvironments.map(env => env.name),
    selectedEnvironment,
    allEnvironments: environments
  });

  // Filter options for resources
  const filterOptions: { key: ResourceType | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'Package' },
    { key: 'application', label: 'Apps', icon: 'Code' },
    { key: 'database', label: 'DBs', icon: 'Database' },
    { key: 'service', label: 'Services', icon: 'Settings' },
  ];

  const renderResource = ({ item }: { item: Resource }) => (
    <ResourceCard
      resource={item}
      onPress={() => handleResourcePress(item)}
      onStart={() => handleStartResource(item)}
      onStop={() => handleStopResource(item)}
      onRestart={() => handleRestartResource(item)}
    />
  );

  const renderEmptyResourcesState = () => {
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
          <AppButton variant="primary" onPress={handleViewEnvironments}>
            Manage Environments
          </AppButton>
        </View>
      );
    }

    if (!selectedEnvironment) {
      return (
        <View className="flex-1 justify-center items-center p-8">
          <Icon name="Package" className="w-16 h-16 text-neutrals600 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Select Environment
          </AppText>
          <AppText className="text-neutrals400 text-center">
            Choose an environment to view resources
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
            ? `No resources found in the ${selectedEnvironment} environment.`
            : `No ${selectedFilter}s found in the ${selectedEnvironment} environment.`
          }
        </AppText>
      </View>
    );
  };

  return (
    <AuthGuard>
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="flex-row items-center p-4 pt-safe-offset-4 border-b border-neutrals800">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 p-2 -ml-2"
          >
            <Icon name="ArrowLeft" className="w-6 h-6 text-foreground" />
          </Pressable>
          <View className="flex-1">
            <AppText variant="heading2" numberOfLines={1}>
              {currentProject.name}
            </AppText>
            {selectedEnvironment && (
              <AppText className="text-neutrals400 text-sm">
                {selectedEnvironment} environment
              </AppText>
            )}
          </View>
          <Pressable
            onPress={() => {
              console.log('🔍 DEBUG - Current State:', {
                projectUuid,
                environmentsFetched,
                environmentsLoading,
                selectedEnvironment,
                projectEnvironments: projectEnvironments.map(env => ({ name: env.name, project_id: env.project_id })),
                allEnvironments: environments
              });
            }}
            className="bg-blue-500 p-2 rounded-lg mr-2"
          >
            <Icon name="Info" className="w-6 h-6 text-white" />
          </Pressable>
          <Pressable
            onPress={handleClearCache}
            className="bg-red-500 p-2 rounded-lg mr-2"
          >
            <Icon name="Trash" className="w-6 h-6 text-white" />
          </Pressable>
          <Pressable
            onPress={handleRefresh}
            className="bg-neutrals800 p-2 rounded-lg mr-2"
          >
            <Icon name="RefreshCw" className="w-6 h-6 text-neutrals100" />
          </Pressable>
          <Pressable
            onPress={handleEditProject}
            className="p-2"
          >
            <Icon name="Pencil" className="w-6 h-6 text-foreground" />
          </Pressable>
        </View>

        {/* Resource Filter Tabs - Only show if environment is selected */}
        {selectedEnvironment && (
          <View className="flex-row p-4 gap-2 border-b border-neutrals800">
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

        {/* Resources List */}
        <View className="flex-1" style={{ paddingBottom: 120 }}>
          {currentResources.length === 0 ? (
            renderEmptyResourcesState()
          ) : (
            <FlatList
              data={currentResources}
              renderItem={renderResource}
              keyExtractor={(item) => item.uuid}
              contentContainerStyle={{ padding: 16 }}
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
        </View>

        {/* Fixed Environment Selector */}
        {environmentsFetched && projectEnvironments.length > 0 && (
          <View className="absolute bottom-0 left-0 right-0 bg-neutrals900 border-t border-neutrals800 pb-safe-offset-bottom">
            <View className="p-4">
              <AppText className="text-neutrals300 text-sm mb-3 text-center">
                Environment ({projectEnvironments.length})
              </AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 8 }}
              >
                {projectEnvironments.map((env) => (
                  <Pressable
                    key={env.name}
                    onPress={() => setSelectedEnvironment(env.name)}
                    className={`mx-2 px-4 py-3 rounded-lg min-w-24 ${
                      selectedEnvironment === env.name
                        ? 'bg-primary'
                        : 'bg-neutrals800'
                    }`}
                  >
                    <AppText
                      className={`text-center text-sm font-medium ${
                        selectedEnvironment === env.name
                          ? 'text-white'
                          : 'text-neutrals300'
                      }`}
                      numberOfLines={1}
                    >
                      {env.name}
                    </AppText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* Quick Actions Floating Button */}
        {selectedEnvironment && (
          <Pressable
            onPress={() => {
              // Show quick actions menu
              const actions = [
                {
                  icon: () => <Icon name="Package" className="w-5 h-5 text-neutrals100" />,
                  title: "View All Resources",
                  subtitle: "See all project resources",
                  onPress: handleViewResources,
                },
                {
                  icon: () => <Icon name="GitBranch" className="w-5 h-5 text-neutrals100" />,
                  title: "Manage Environments",
                  subtitle: "Add or configure environments",
                  onPress: handleViewEnvironments,
                },
                {
                  icon: () => <Icon name="Settings" className="w-5 h-5 text-neutrals100" />,
                  title: "Advanced Settings",
                  subtitle: "Project configuration",
                  onPress: handleAdvancedSettings,
                },
              ];
              // For now, just navigate to view all resources
              handleViewResources();
            }}
            className="absolute top-4 right-4 bg-primary p-3 rounded-full shadow-lg"
            style={{ marginTop: 60 }} // Account for header
          >
            <Icon name="Menu" className="w-6 h-6 text-white" />
          </Pressable>
        )}

        {/* Error Display */}
        {(environmentsError || resourcesError) && (
          <View className="absolute bottom-32 left-4 right-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <AppText className="text-red-400 text-sm text-center">
              {environmentsError || resourcesError}
            </AppText>
          </View>
        )}
      </View>
    </AuthGuard>
  );
};

export default ProjectDetailScreen;
