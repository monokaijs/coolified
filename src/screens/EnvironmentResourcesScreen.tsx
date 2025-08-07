import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import Icon from '@/components/ui/Icon';
import AppButton from '@/components/ui/AppButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Resource, ResourceType } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

interface EnvironmentResourcesScreenProps {
  route: {
    params: {
      projectUuid: string;
      environmentName: string;
    };
  };
}

const ResourceCard: React.FC<{
  resource: Resource;
  onPress: () => void;
}> = ({ resource, onPress }) => {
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
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-600';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Pressable
      onPress={onPress}
      className="bg-neutrals900 p-4 rounded-xl mb-3 border border-neutrals800"
    >
      <View className="flex-row items-center justify-between mb-2">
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

      <View className="flex-row items-center justify-between">
        <AppText className="text-neutrals500 text-xs">
          Environment: {resource.environment_name}
        </AppText>
        <View className="flex-row items-center">
          <Icon name="Calendar" className="w-4 h-4 text-neutrals500 mr-1" />
          <AppText className="text-neutrals500 text-xs">
            {new Date(resource.created_at).toLocaleDateString()}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
};

const EnvironmentResourcesScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { projectUuid, environmentName } = route.params as {
    projectUuid: string;
    environmentName: string;
  };

  const { currentProject } = useAppSelector(state => state.projects);
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<ResourceType | 'all'>('all');

  // Mock resources for demonstration
  useEffect(() => {
    // In a real app, you would fetch resources from the API
    // For now, we'll create some mock data
    const mockResources: Resource[] = [
      {
        uuid: '1',
        name: 'web-app',
        type: 'application',
        status: 'running',
        environment_name: environmentName,
        project_uuid: projectUuid,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        uuid: '2',
        name: 'postgres-db',
        type: 'database',
        status: 'running',
        environment_name: environmentName,
        project_uuid: projectUuid,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        uuid: '3',
        name: 'redis-cache',
        type: 'service',
        status: 'stopped',
        environment_name: environmentName,
        project_uuid: projectUuid,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];
    setResources(mockResources);
  }, [projectUuid, environmentName]);

  const handleRefresh = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const handleResourcePress = (resource: Resource) => {
    navigation.navigate('ResourceDetail', {
      resourceUuid: resource.uuid,
      resourceType: resource.type
    });
  };

  const handleCreateResource = () => {
    navigation.navigate('CreateResource', {
      projectUuid,
      environmentName
    });
  };

  const filteredResources = selectedFilter === 'all'
    ? resources
    : resources.filter(r => r.type === selectedFilter);

  const renderResource = ({ item }: { item: Resource }) => (
    <ResourceCard
      resource={item}
      onPress={() => handleResourcePress(item)}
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
          ? `No resources found in the ${environmentName} environment.`
          : `No ${selectedFilter}s found in this environment.`
        }
      </AppText>
      <AppButton variant="primary" onPress={handleCreateResource}>
        Create Resource
      </AppButton>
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
        <View className="flex-row items-center p-4 pt-safe-offset-4 border-b border-neutrals800">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 p-2 -ml-2"
          >
            <Icon name="ArrowLeft" className="w-6 h-6 text-foreground" />
          </Pressable>
          <View className="flex-1">
            <AppText variant="heading2">Resources</AppText>
            <AppText className="text-neutrals400 text-sm capitalize">
              {environmentName} • {currentProject?.name || 'Project'}
            </AppText>
          </View>
          <Pressable
            onPress={handleCreateResource}
            className="bg-primary p-2 rounded-lg"
          >
            <Icon name="Plus" className="w-6 h-6 text-white" />
          </Pressable>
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
      </View>
    </AuthGuard>
  );
};

export default EnvironmentResourcesScreen;
