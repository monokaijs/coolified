import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

// Root Stack Navigator
export type RootStackParamList = {
  Main?: NavigatorScreenParams<MainTabParamList>;
  Settings: undefined;
  Login: undefined;
  Projects: undefined;
  CreateProject: undefined;
  ProjectDetail: { projectUuid: string };
  EditProject: { project: any };
  ProjectResources: { projectUuid: string };
  ProjectEnvironments: { projectUuid: string };
  EnvironmentDetail: { projectUuid: string; environmentName: string };
  EnvironmentResources: { projectUuid: string; environmentName: string };
  EnvironmentApplications: { projectUuid: string; environmentName: string };
  EnvironmentDatabases: { projectUuid: string; environmentName: string };
  EnvironmentServices: { projectUuid: string; environmentName: string };
  CreateResource: { projectUuid: string; environmentName: string };
  ResourceDetail: { resourceUuid: string; resourceType: string };
  CreateServer: undefined;
  ServerDetail: { serverUuid: string };
  EditServer: { server: any };
  PrivateKeys: undefined;
  CreatePrivateKey: undefined;
  PrivateKeyDetail: { privateKeyUuid: string };
  // System-wide screens accessible from More tab
  AllResources: undefined;
  AllServers: undefined;
  // Project-specific resource screens
  ProjectResourcesList: { projectUuid: string };
  ProjectAdvancedSettings: { projectUuid: string };
  // Resource management screens
  ResourceLogs: { resourceUuid: string; resourceType: string };
  ResourceEnvironmentVariables: { resourceUuid: string; resourceType: string };
  ResourceDeployments: { resourceUuid: string; resourceType: string };
};

// Main Tab Navigator
export type MainTabParamList = {
  HOME: undefined;
  MORE: undefined;
};

// Screen props types
export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = NativeStackScreenProps<
  MainTabParamList,
  T
>;

// Navigation prop types
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
