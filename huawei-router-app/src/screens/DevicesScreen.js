import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

export default function DevicesScreen() {
  const { api } = useRouter();
  const [devices, setDevices] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [blockedIps, setBlockedIps] = useState(new Set());

  const load = useCallback(async () => {
    try {
      const res = await api.getConnectedDevices();
      const list = res?.Hosts?.Host;
      const arr = Array.isArray(list) ? list : list ? [list] : [];
      setDevices(arr);
    } catch (e) {
      // ignore
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const disconnectDevice = (mac) => {
    Alert.alert('Disconnect device', `Remove ${mac} from WiFi entirely?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: async () => {
          await api.kickDevice(mac);
          load();
        },
      },
    ]);
  };

  const toggleInternetBlock = async (ip) => {
    const isBlocked = blockedIps.has(ip);
    try {
      if (isBlocked) {
        await api.unblockInternetForDevice(ip);
        setBlockedIps((prev) => {
          const next = new Set(prev);
          next.delete(ip);
          return next;
        });
      } else {
        await api.blockInternetForDevice(ip);
        setBlockedIps((prev) => new Set(prev).add(ip));
      }
    } catch (e) {
      Alert.alert('Error', 'Could not update internet access for this device.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Connected Devices</Text>
      <FlatList
        data={devices}
        keyExtractor={(item, idx) => item.MacAddress ?? String(idx)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#38BDF8" />}
        renderItem={({ item }) => {
          const blocked = blockedIps.has(item.IpAddress);
          return (
            <View style={styles.deviceCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.deviceName}>{item.HostName || 'Unknown device'}</Text>
                <Text style={styles.deviceMeta}>{item.IpAddress}</Text>
                <Text style={styles.deviceMeta}>{item.MacAddress}</Text>
                {blocked && <Text style={styles.blockedTag}>Internet blocked</Text>}
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionBtn, blocked ? styles.unblockBtn : styles.internetBlockBtn]}
                  onPress={() => toggleInternetBlock(item.IpAddress)}
                >
                  <Text style={blocked ? styles.unblockText : styles.internetBlockText}>
                    {blocked ? 'Unblock' : 'No Internet'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.disconnectBtn} onPress={() => disconnectDevice(item.MacAddress)}>
                  <Text style={styles.disconnectText}>Disconnect</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No devices found. Pull to refresh.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 20 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', paddingHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  deviceCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  deviceName: { color: '#F1F5F9', fontSize: 15, fontWeight: '600' },
  deviceMeta: { color: '#64748B', fontSize: 12, marginTop: 2 },
  blockedTag: { color: '#FBBF24', fontSize: 11, fontWeight: '600', marginTop: 4 },
  actions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionBtn: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  internetBlockBtn: { backgroundColor: '#78350F' },
  internetBlockText: { color: '#FBBF24', fontSize: 12, fontWeight: '600' },
  unblockBtn: { backgroundColor: '#14532D' },
  unblockText: { color: '#86EFAC', fontSize: 12, fontWeight: '600' },
  disconnectBtn: { backgroundColor: '#7F1D1D', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  disconnectText: { color: '#FCA5A5', fontSize: 12, fontWeight: '600' },
  empty: { color: '#64748B', textAlign: 'center', marginTop: 40 },
});
