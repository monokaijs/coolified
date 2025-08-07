import React from "react";
import {createNativeStackNavigator} from "@react-navigation/native-stack";
import {RootStackParamList} from "./types";
import MainTabNavigator from "./MainTabNavigator";
import SettingsScreen from "@/screens/SettingsScreen";
import CustomScreenHeader from "@/navigation/components/ScreenHeader.tsx";
import {useAppSelector} from "@/store/hooks";

// Auth Screens
import LoginScreen from "@/screens/auth/LoginScreen";

// Project Screens
import CreateProjectScreen from "@/screens/CreateProjectScreen";
import ProjectDetailScreen from "@/screens/ProjectDetailScreen";
import ProjectAdvancedSettingsScreen from "@/screens/ProjectAdvancedSettingsScreen";

// Environment Screens
import ProjectEnvironmentsScreen from "@/screens/ProjectEnvironmentsScreen";
import EnvironmentDetailScreen from "@/screens/EnvironmentDetailScreen";
import EnvironmentResourcesScreen from "@/screens/EnvironmentResourcesScreen";

// Server Screens
import CreateServerScreen from "@/screens/CreateServerScreen";

// Private Key Screens
import PrivateKeysScreen from "@/screens/PrivateKeysScreen";
import CreatePrivateKeyScreen from "@/screens/CreatePrivateKeyScreen";

// Resource Screens
import ResourceDetailScreen from "@/screens/ResourceDetailScreen";
import ResourcesScreen from "@/screens/ResourcesScreen";
import ProjectResourcesListScreen from "@/screens/ProjectResourcesListScreen";
import ServersScreen from "@/screens/ServersScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const {isAuthenticated} = useAppSelector(state => state.auth);

  return (
    <Stack.Navigator
      screenOptions={{
        header: (props) => <CustomScreenHeader {...props} />,
      }}
      initialRouteName={isAuthenticated ? "Main" : "Login"}
    >
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: "Settings",
        }}
      />
      <Stack.Screen
        name="CreateProject"
        component={CreateProjectScreen}
        options={{
          title: "Create Project",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ProjectDetail"
        component={ProjectDetailScreen}
        options={{
          title: "Project Details",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ProjectAdvancedSettings"
        component={ProjectAdvancedSettingsScreen}
        options={{
          title: "Advanced Settings",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ProjectEnvironments"
        component={ProjectEnvironmentsScreen}
        options={{
          title: "Environments",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EnvironmentDetail"
        component={EnvironmentDetailScreen}
        options={{
          title: "Environment Details",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EnvironmentResources"
        component={EnvironmentResourcesScreen}
        options={{
          title: "Environment Resources",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CreateServer"
        component={CreateServerScreen}
        options={{
          title: "Add Server",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PrivateKeys"
        component={PrivateKeysScreen}
        options={{
          title: "Private Keys",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CreatePrivateKey"
        component={CreatePrivateKeyScreen}
        options={{
          title: "Add Private Key",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ResourceDetail"
        component={ResourceDetailScreen}
        options={{
          title: "Resource Details",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AllResources"
        component={ResourcesScreen}
        options={{
          title: "All Resources",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AllServers"
        component={ServersScreen}
        options={{
          title: "Servers",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ProjectResourcesList"
        component={ProjectResourcesListScreen}
        options={{
          title: "Project Resources",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          title: "Connect to Coolify",
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};
