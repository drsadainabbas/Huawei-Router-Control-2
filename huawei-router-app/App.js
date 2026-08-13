import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as LocalAuthentication from 'expo-local-authentication';
import { RouterProvider, useRouter } from './src/context/RouterContext';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import WifiScreen from './src/screens/WifiScreen';
import DevicesScreen from './src/screens/DevicesScreen';
import WanStatusScreen from './src/screens/WanStatusScreen';
import AdvancedScreen from './src/screens/AdvancedScreen';
import MoreScreen from './src/screens/MoreScreen';
import NetworkAccessScreen from './src/screens/NetworkAccessScreen';
import PortForwardingScreen from './src/screens/PortForwardingScreen';
import SmsScreen from './src/screens/SmsScreen';
import CellularScreen from './src/screens/CellularScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';

const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

const stackHeaderOptions = {
  headerStyle: { backgroundColor: '#0F172A' },
  headerTintColor: '#F1F5F9',
  headerShadowVisible: false,
};

function MoreStackNavigator() {
  return (
    <MoreStack.Navigator screenOptions={stackHeaderOptions}>
      <MoreStack.Screen name="MoreHome" component={MoreScreen} options={{ title: 'More', headerShown: false }} />
      <MoreStack.Screen name="NetworkAccess" component={NetworkAccessScreen} options={{ title: 'Network Access' }} />
      <MoreStack.Screen name="PortForwarding" component={PortForwardingScreen} options={{ title: 'Port Forwarding' }} />
      <MoreStack.Screen name="Sms" component={SmsScreen} options={{ title: 'SMS' }} />
      <MoreStack.Screen name="Cellular" component={CellularScreen} options={{ title: 'Cellular' }} />
      <MoreStack.Screen name="Schedule" component={ScheduleScreen} options={{ title: 'WiFi Schedule' }} />
    </MoreStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#1E293B', borderTopColor: '#334155' },
        tabBarActiveTintColor: '#38BDF8',
        tabBarInactiveTintColor: '#64748B',
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="WiFi" component={WifiScreen} />
      <Tab.Screen name="Devices" component={DevicesScreen} />
      <Tab.Screen name="WAN" component={WanStatusScreen} />
      <Tab.Screen name="Advanced" component={AdvancedScreen} />
      <Tab.Screen name="More" component={MoreStackNavigator} />
    </Tab.Navigator>
  );
}

// Optional biometric gate: if the phone has Face/Fingerprint unlock set
// up, ask for it before showing the auto-logged-in dashboard. This only
// gates the LOCAL app screen — it does not touch the router itself.
function BiometricGate({ children }) {
  const [checked, setChecked] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setUnlocked(true);
        setChecked(true);
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Router Control',
        fallbackLabel: 'Use passcode',
      });
      setUnlocked(result.success);
      setChecked(true);
    })();
  }, []);

  if (!checked) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </View>
    );
  }

  if (!unlocked) {
    return (
      <View style={styles.center}>
        <Text style={styles.lockedText}>Authentication required to continue.</Text>
      </View>
    );
  }

  return children;
}

function RootNavigator() {
  const { isLoggedIn } = useRouter();
  return (
    <NavigationContainer>
      {isLoggedIn ? (
        <BiometricGate>
          <MainTabs />
        </BiometricGate>
      ) : (
        <LoginScreen />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </RouterProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center', padding: 20 },
  lockedText: { color: '#94A3B8', textAlign: 'center' },
});
