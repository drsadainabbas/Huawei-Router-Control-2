import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function WanStatusScreen() {
  const { api } = useRouter();
  const [status, setStatus] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [testing, setTesting] = useState(false);
  const [speedResult, setSpeedResult] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([api.getWanStatus(), api.getWanIp()]);
      setStatus(s);
      setDeviceInfo(d);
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

  // Simple download speed test: times a fetch of a known-size public
  // test file. Kept lightweight and dependency-free.
  const runSpeedTest = async () => {
    setTesting(true);
    setSpeedResult(null);
    try {
      const testUrl = 'https://speed.hetzner.de/100MB.bin';
      const start = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(testUrl, { signal: controller.signal });
      const reader = res.body?.getReader?.();
      let bytes = 0;
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.length;
          if (Date.now() - start > 12000) break; // cap test duration
        }
      } else {
        const blob = await res.blob();
        bytes = blob.size;
      }
      clearTimeout(timeout);
      const seconds = (Date.now() - start) / 1000;
      const mbps = ((bytes * 8) / (1024 * 1024) / seconds).toFixed(1);
      setSpeedResult(`${mbps} Mbps (down)`);
    } catch (e) {
      setSpeedResult('Test failed — check connection');
    } finally {
      setTesting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#38BDF8" />}
      >
        <Text style={styles.header}>WAN Status</Text>

        <View style={styles.card}>
          <InfoRow label="Connection status" value={status?.ConnectionStatus} />
          <InfoRow label="WAN IP" value={deviceInfo?.WanIPAddress} />
          <InfoRow label="Network type" value={status?.CurrentNetworkTypeEx} />
          <InfoRow label="Signal" value={status?.SignalIcon ? `${status.SignalIcon}/5` : '—'} />
        </View>

        <Text style={styles.sectionTitle}>Speed Test</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.button} onPress={runSpeedTest} disabled={testing}>
            <Text style={styles.buttonText}>{testing ? 'Testing...' : 'Run Speed Test'}</Text>
          </TouchableOpacity>
          {speedResult && <Text style={styles.speedResult}>{speedResult}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#94A3B8', marginBottom: 10, marginTop: 10 },
  card: { backgroundColor: '#1E293B', borderRadius: 14, padding: 16, marginBottom: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#0F172A' },
  infoLabel: { color: '#64748B', fontSize: 13 },
  infoValue: { color: '#F1F5F9', fontSize: 13, fontWeight: '600' },
  button: { backgroundColor: '#38BDF8', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#0F172A', fontWeight: '700' },
  speedResult: { color: '#F1F5F9', fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 14 },
});
