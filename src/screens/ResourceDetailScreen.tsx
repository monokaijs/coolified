import React, { useEffect, useState } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@/components/ui';
import AppButton from '@/components/ui/AppButton';
import Icon from '@/components/ui/Icon';
import MenuList from '@/components/ui/MenuList';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { 
  startResourceAsync,
  stopResourceAsync,
  restartResourceAsync,
  fetchEnvironmentVariablesAsync,
  clearError 
} from '@/store/slices/resourcesSlice';
import { ResourceType } from '@/types/coolify';
import AuthGuard from '@/components/auth/AuthGuard';

interface ResourceDetailScreenProps {
  route: {
    params: {
      resourceUuid: string;
      resourceType: ResourceType;
    };
  };
}

const ResourceDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { resourceUuid, resourceType } = route.params as { 
    resourceUuid: string; 
    resourceType: ResourceType; 
  };
  
  const { 
    currentResource, 
    applications, 
    databases, 
    services,
    environmentVariables,
    isLoading, 
    error 
  } = useAppSelector(state => state.resources);

  // Find the specific resource based on type and UUID
  const resource = currentResource || 
    applications.find(app => app.uuid === resourceUuid) ||
    databases.find(db => db.uuid === resourceUuid) ||
    services.find(svc => svc.uuid === resourceUuid);

  const resourceEnvs = environmentVariables[resourceUuid] || [];

  useEffect(() => {
    dispatch(clearError());
    
    // Fetch environment variables for applications and services
    if (resourceType === 'application' || resourceType === 'service') {
      dispatch(fetchEnvironmentVariablesAsync({ uuid: resourceUuid, type: resourceType }));
    }
  }, [dispatch, resourceUuid, resourceType]);

  const handleStartResource = () => {
    dispatch(startResourceAsync({ uuid: resourceUuid, type: resourceType as any }));
  };

  const handleStopResource = () => {
    Alert.alert(
      'Stop Resource',
      `Are you sure you want to stop "${resource?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Stop', 
          style: 'destructive',
          onPress: () => dispatch(stopResourceAsync({ uuid: resourceUuid, type: resourceType as any }))
        },
      ]
    );
  };

  const handleRestartResource = () => {
    Alert.alert(
      'Restart Resource',
      `Are you sure you want to restart "${resource?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restart', 
          onPress: () => dispatch(restartResourceAsync({ uuid: resourceUuid, type: resourceType as any }))
        },
      ]
    );
  };

  const handleViewLogs = () => {
    navigation.navigate('ResourceLogs', { resourceUuid, resourceType });
  };

  const handleManageEnvironmentVariables = () => {
    navigation.navigate('ResourceEnvironmentVariables', { resourceUuid, resourceType });
  };

  const handleViewDeployments = () => {
    navigation.navigate('ResourceDeployments', { resourceUuid, resourceType });
  };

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

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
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

  if (isLoading && !resource) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background">
          <AppText>Loading resource...</AppText>
        </View>
      </AuthGuard>
    );
  }

  if (!resource) {
    return (
      <AuthGuard>
        <View className="flex-1 justify-center items-center bg-background p-8">
          <Icon name="CircleAlert" className="w-16 h-16 text-red-400 mb-4" />
          <AppText variant="heading3" className="text-center mb-2">
            Resource Not Found
          </AppText>
          <AppText className="text-neutrals400 text-center mb-6">
            The {resourceType} could not be found.
          </AppText>
          <AppButton variant="primary" onPress={() => navigation.goBack()}>
            Go Back
          </AppButton>
        </View>
      </AuthGuard>
    );
  }

  const status = 'status' in resource ? resource.status : 'running';
  const isRunning = status.toLowerCase() === 'running';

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
              <Icon 
                name={getResourceIcon(resourceType)} 
                className="w-6 h-6 text-foreground mr-3" 
              />
              <AppText variant="heading2" numberOfLines={1}>
                {resource.name}
              </AppText>
            </View>
            <AppText className="text-neutrals400 text-sm capitalize">
              {resourceType} • {resource.environment_name}
            </AppText>
          </View>
          <View className="flex-row items-center">
            <View className={`w-3 h-3 ${getStatusColor(status)} rounded-full mr-2`} />
            <AppText className="text-neutrals300 text-sm capitalize">
              {status}
            </AppText>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
          {/* Quick Actions */}
          <View className="flex-row gap-3 mb-6">
            {isRunning ? (
              <>
                <AppButton
                  variant="outline"
                  onPress={handleStopResource}
                  className="flex-1 border-red-500 bg-red-500/10"
                  disabled={isLoading}
                >
                  <View className="flex-row items-center justify-center">
                    <Icon name="Square" className="w-4 h-4 text-red-400 mr-2" />
                    <AppText className="text-red-400">Stop</AppText>
                  </View>
                </AppButton>
                <AppButton
                  variant="outline"
                  onPress={handleRestartResource}
                  className="flex-1 border-yellow-500 bg-yellow-500/10"
                  disabled={isLoading}
                >
                  <View className="flex-row items-center justify-center">
                    <Icon name="RotateCcw" className="w-4 h-4 text-yellow-400 mr-2" />
                    <AppText className="text-yellow-400">Restart</AppText>
                  </View>
                </AppButton>
              </>
            ) : (
              <AppButton
                variant="primary"
                onPress={handleStartResource}
                disabled={isLoading}
                className="flex-1"
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="Play" className="w-4 h-4 text-white mr-2" />
                  <AppText className="text-white">Start</AppText>
                </View>
              </AppButton>
            )}
          </View>

          {/* Resource Information */}
          <View className="bg-neutrals900 p-4 rounded-xl mb-6">
            <AppText variant="heading3" className="mb-3">
              Resource Information
            </AppText>
            
            {'description' in resource && resource.description && (
              <View className="mb-4">
                <AppText className="text-neutrals400 text-sm mb-1">Description</AppText>
                <AppText className="text-neutrals100">
                  {resource.description}
                </AppText>
              </View>
            )}

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Type</AppText>
              <AppText className="text-neutrals100 text-sm capitalize">
                {resourceType}
              </AppText>
            </View>

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Environment</AppText>
              <AppText className="text-neutrals100 text-sm">
                {resource.environment_name}
              </AppText>
            </View>

            <View className="flex-row justify-between mb-2">
              <AppText className="text-neutrals400 text-sm">Created</AppText>
              <AppText className="text-neutrals100 text-sm">
                {new Date(resource.created_at).toLocaleDateString()}
              </AppText>
            </View>

            <View className="flex-row justify-between">
              <AppText className="text-neutrals400 text-sm">Resource ID</AppText>
              <AppText className="text-neutrals100 text-sm font-mono">
                {resource.uuid}
              </AppText>
            </View>
          </View>

          {/* Management Options */}
          <View className="mb-6">
            <AppText variant="heading3" className="mb-3">
              Management
            </AppText>
            <MenuList
              data={[
                {
                  icon: () => <Icon name="FileText" className="w-5 h-5 text-neutrals100" />,
                  title: "View Logs",
                  subtitle: "Check application logs and output",
                  onPress: handleViewLogs,
                },
                ...(resourceType === 'application' || resourceType === 'service' ? [{
                  icon: () => <Icon name="Settings" className="w-5 h-5 text-neutrals100" />,
                  title: "Environment Variables",
                  subtitle: `${resourceEnvs.length} variables configured`,
                  onPress: handleManageEnvironmentVariables,
                }] : []),
                ...(resourceType === 'application' ? [{
                  icon: () => <Icon name="GitBranch" className="w-5 h-5 text-neutrals100" />,
                  title: "Deployments",
                  subtitle: "View deployment history",
                  onPress: handleViewDeployments,
                }] : []),
              ]}
            />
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

export default ResourceDetailScreen;
