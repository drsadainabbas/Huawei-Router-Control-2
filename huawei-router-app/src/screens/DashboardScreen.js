import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

function StatCard({ label, value, sub }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value ?? '—'}</Text>
      {sub && <Text style={styles.cardSub}>{sub}</Text>}
    </View>
  );
}

export default function DashboardScreen() {
  const { api } = useRouter();
  const [status, setStatus] = useState(null);
  const [signal, setSignal] = useState(null);
  const [traffic, setTraffic] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, sig, t] = await Promise.all([
        api.getMonitoringStatus(),
        api.getSignal(),
        api.getTrafficStats(),
      ]);
      setStatus(s);
      setSignal(sig);
      setTraffic(t);
    } catch (e) {
      // silently fail on a refresh tick; user can pull to retry
    }
  }, [api]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const bytesToMB = (b) => (b ? (Number(b) / (1024 * 1024)).toFixed(1) + ' MB' : '—');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#38BDF8" />}
        contentContainerStyle={styles.scroll}
      >
        <Text style={styles.header}>Dashboard</Text>

        <View style={styles.grid}>
          <StatCard label="Network" value={status?.CurrentNetworkTypeEx ?? status?.ConnectionStatus} />
          <StatCard label="Signal" value={signal?.rssi} sub={signal?.band} />
          <StatCard label="Battery" value={status?.BatteryPercent ? `${status.BatteryPercent}%` : '—'} />
          <StatCard label="Connected Devices" value={status?.CurrentWifiUser ?? '—'} />
        </View>

        <Text style={styles.sectionTitle}>Data Usage</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>This session</Text>
          <Text style={styles.cardValue}>{bytesToMB(traffic?.CurrentUpload) } up / {bytesToMB(traffic?.CurrentDownload)} down</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total</Text>
          <Text style={styles.cardValue}>{bytesToMB(traffic?.TotalUpload)} up / {bytesToMB(traffic?.TotalDownload)} down</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#94A3B8', marginTop: 20, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    width: '48%',
    marginBottom: 12,
  },
  cardLabel: { color: '#64748B', fontSize: 12, marginBottom: 6 },
  cardValue: { color: '#F1F5F9', fontSize: 18, fontWeight: '700' },
  cardSub: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
});
