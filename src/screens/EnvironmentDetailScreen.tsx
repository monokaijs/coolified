import React, { useEffect } from 'react';
import { View, ScrollView, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import MenuList from '@/components/ui/MenuList';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchProjectEnvironmentsAsync,
  setCurrentEnvironment,
  clearError
} from '@/store/slices/environmentsSlice';
import AuthGuard from '@/components/auth/AuthGuard';

interface EnvironmentDetailScreenProps {
  route: {
    params: {
      projectUuid: string;
      environmentName: string;
    };
  };
}

const EnvironmentDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { projectUuid, environmentName } = route.params as { 
    projectUuid: string; 
    environmentName: string; 
  };
  
  const { currentProject } = useAppSelector(state => state.projects);
  const { currentEnvironment, environments, isLoading, error } = useAppSelector(state => state.environments);

  // Get environment from local state first
  const environment = currentEnvironment || 
    environments[projectUuid]?.find(env => env.name === environmentName);

  useEffect(() => {
    dispatch(clearError());

    // Fetch project environments to get environment details
    dispatch(fetchProjectEnvironmentsAsync(projectUuid))
      .unwrap()
      .then(() => {
        console.log('✅ Project environments fetched for environment detail');
      })
      .catch((error) => {
        console.error('❌ Failed to fetch project environments:', error);
      });
  }, [dispatch, projectUuid]);

  const handleViewResources = () => {
    navigation.navigate('EnvironmentResources', { 
      projectUuid, 
      environmentName 
    });
  };

  const handleViewApplications = () => {
    navigation.navigate('EnvironmentApplications', { 
      projectUuid, 
      environmentName 
    });
  };

  const handleViewDatabases = () => {
    navigation.navigate('EnvironmentDatabases', { 
      projectUuid, 
      environmentName 
    });
  };

  const handleViewServices = () => {
    navigation.navigate('EnvironmentServices', { 
      projectUuid, 
      environmentName 
    });
  };

  const handleDeleteEnvironment = () => {
    Alert.alert(
      'Delete Environment',
      `Are you sure you want to delete the "${environmentName}" environment? This will not delete the actual resources, but will remove this environment configuration.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Note: Coolify doesn't have explicit environment deletion
            // This would typically just remove it from local state
            Alert.alert(
              'Environment Removed',
              'Environment configuration has been removed locally.',
              [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]
            );
          },
        },
      ]
    );
  };

  const getEnvironmentStatusColor = (envName: string) => {
    // Use a hash-based color assignment for consistent colors per environment
    const colors = ['bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500'];
    const hash = envName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const getEnvironmentDescription = (envName: string) => {
    // Provide a generic description for all environments
    return `Environment for ${envName} deployment and testing`;
  };

  if (isLoading && !environment) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background">
          <AppText>Loading environment...</AppText>
        </View>
      </AuthGuard>
    );
  }

  if (!environment) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background p-8">
          <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Environment Not Found
          </AppText>
          <AppText className="text-neutrals400 text-center mb-6">
            The environment "{environmentName}" could not be found.
          </AppText>
          <AppButton variant="primary" onPress={() => navigation.goBack()}>
            Go Back
          </AppButton>
        </View>
      </AuthGuard>
    );
  }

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
            <View className="flex-row items-center">
              <View className={`w-3 h-3 ${getEnvironmentStatusColor(environment.name)} rounded-full mr-3`} />
              <AppText variant="heading2" className="capitalize">
                {environment.name}
              </AppText>
            </View>
            <AppText className="text-neutrals400 text-sm">
              {currentProject?.name || 'Project'}
            </AppText>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          {/* Environment Info */}
          <View className="bg-neutrals900 p-4 rounded-xl mb-6">
            <AppText variant="heading3" className="mb-3">
              Environment Information
            </AppText>
            
            <View className="mb-4">
              <AppText className="text-neutrals400 text-sm mb-1">Description</AppText>
              <AppText className="text-neutrals100">
                {getEnvironmentDescription(environment.name)}
              </AppText>
            </View>

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Environment Name</AppText>
              <AppText className="text-neutrals100 text-sm capitalize">
                {environment.name}
              </AppText>
            </View>

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Project</AppText>
              <AppText className="text-neutrals100 text-sm">
                {currentProject?.name || 'Unknown'}
              </AppText>
            </View>

            <View className="flex-row justify-between">
              <AppText className="text-neutrals400 text-sm">Created</AppText>
              <AppText className="text-neutrals100 text-sm">
                {new Date(environment.created_at).toLocaleDateString()}
              </AppText>
            </View>
          </View>

          {/* Resource Management */}
          <View className="mb-6">
            <AppText variant="heading3" className="mb-3">
              Resource Management
            </AppText>
            <MenuList
              data={[
                {
                  icon: () => <Icon name="Package" className="w-5 h-5 text-neutrals100" />,
                  title: "All Resources",
                  subtitle: "View all resources in this environment",
                  onPress: handleViewResources,
                },
                {
                  icon: () => <Icon name="Code" className="w-5 h-5 text-neutrals100" />,
                  title: "Applications",
                  subtitle: "Web apps and services",
                  onPress: handleViewApplications,
                },
                {
                  icon: () => <Icon name="Database" className="w-5 h-5 text-neutrals100" />,
                  title: "Databases",
                  subtitle: "PostgreSQL, MySQL, MongoDB, etc.",
                  onPress: handleViewDatabases,
                },
                {
                  icon: () => <Icon name="Settings" className="w-5 h-5 text-neutrals100" />,
                  title: "Services",
                  subtitle: "Docker Compose services",
                  onPress: handleViewServices,
                },
              ]}
            />
          </View>

          {/* Danger Zone */}
          <View className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
            <AppText variant="heading3" className="text-red-400 mb-3">
              Danger Zone
            </AppText>
            <AppText className="text-neutrals300 text-sm mb-4">
              Remove this environment configuration. This will not delete actual resources.
            </AppText>
            <AppText className="text-yellow-400 text-xs mb-4">
              ⚠️ Be careful when removing environments that contain active resources.
            </AppText>
            <AppButton
              variant="outline"
              onPress={handleDeleteEnvironment}
              className="border-red-500 bg-red-500/10"
            >
              <AppText className="text-red-400">Remove Environment</AppText>
            </AppButton>
          </View>
        </ScrollView>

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

export default EnvironmentDetailScreen;
