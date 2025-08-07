import React from "react";
import {Text, View, Alert} from "react-native";
import {useNavigation} from "@react-navigation/native";
import MenuList from "@/components/ui/MenuList.tsx";
import Icon from "@/components/ui/Icon.tsx";
import {AppText, Avatar} from "@/components/ui";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, validateConnectionAsync, reconnectAsync } from "@/store/slices/authSlice";


const MoreScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { currentTeam, config, connectionStatus, error } = useAppSelector(state => state.auth);

  const handleSettings = () => {
    navigation.navigate("Settings");
  };

  const handlePrivateKeys = () => {
    navigation.navigate("PrivateKeys");
  };

  const handleAllResources = () => {
    navigation.navigate("AllResources");
  };

  const handleAllServers = () => {
    navigation.navigate("AllServers");
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => dispatch(logout())
        }
      ]
    );
  };

  const handleTestConnection = () => {
    dispatch(validateConnectionAsync());
  };

  const handleReconnect = () => {
    dispatch(reconnectAsync());
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green400';
      case 'connecting':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-neutrals400';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'failed':
        return 'Connection Failed';
      default:
        return 'Not Connected';
    }
  };

  return (
    <View className='flex-1 p-4 pt-safe-offset-4'>
      <AppText variant={'heading1'}>
        MORE
      </AppText>

      <View className={'bg-neutrals1000 flex flex-row p-4 rounded-3xl'}>
        <Avatar
          text={currentTeam?.name || 'Team'}
          size={'xl'}
        />
        <View className={'flex-1 justify-center ml-4'}>
          <Text className={'text-foreground font-sans-bold text-lg'}>
            {currentTeam?.name || 'Unknown Team'}
          </Text>
          <Text className={'text-neutrals500 font-sans-regular text-md'}>
            {config?.server_url || 'No server configured'}
          </Text>
          <View className="flex-row items-center mt-1">
            <View className={`w-2 h-2 rounded-full mr-2 ${
              connectionStatus === 'connected' ? 'bg-green400' :
              connectionStatus === 'connecting' ? 'bg-yellow-400' :
              connectionStatus === 'failed' ? 'bg-red-400' : 'bg-neutrals400'
            }`} />
            <Text className={`text-xs font-sans-regular ${getConnectionStatusColor()}`}>
              {getConnectionStatusText()}
            </Text>
          </View>
        </View>
      </View>
      <View className={'py-4'}>
        <Text className={'section-title'}>App</Text>
      </View>
      <MenuList
        data={[
          {
            icon: () => <Icon
              name={'Package'}
              className={"size-22 text-neutrals100"}
            />,
            title: "Resources",
            subtitle: "All applications, databases, and services",
            onPress: handleAllResources
          },
          {
            icon: () => <Icon
              name={'Server'}
              className={"size-22 text-neutrals100"}
            />,
            title: "Servers",
            subtitle: "Manage your deployment servers",
            onPress: handleAllServers
          },
          {
            icon: () => <Icon
              name={'Key'}
              className={"size-22 text-neutrals100"}
            />,
            title: "Private Keys",
            subtitle: "Manage SSH keys for server access",
            onPress: handlePrivateKeys
          },
          {
            icon: () => <Icon
              name={'Wifi'}
              className={"size-22 text-neutrals100"}
            />,
            title: "Test Connection",
            subtitle: "Check server connectivity",
            onPress: handleTestConnection
          },
          ...(connectionStatus === 'failed' ? [{
            icon: () => <Icon
              name={'RefreshCw'}
              className={"size-22 text-yellow-400"}
            />,
            title: "Reconnect",
            subtitle: "Retry connection to server",
            onPress: handleReconnect
          }] : []),
          {
            icon: () => <Icon
              name={'Settings'}
              className={"size-22 text-neutrals100"}
            />,
            title: "Settings",
            onPress: handleSettings
          },
          {
            icon: () => <Icon
              name={'LogOut'}
              className={"size-22 text-red-400"}
            />,
            title: "Logout",
            onPress: handleLogout
          }
        ]}
      />
    </View>
  );
};

export default MoreScreen;
