import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView } from 'react-native';

const ITEMS = [
  { key: 'NetworkAccess', label: 'Network Access', desc: 'Guest network, MAC filter, static IP' },
  { key: 'PortForwarding', label: 'Port Forwarding', desc: 'NAT rules for external access' },
  { key: 'Sms', label: 'SMS', desc: 'Read and send text messages' },
  { key: 'Cellular', label: 'Cellular', desc: 'SIM PIN, network mode (2G/3G/4G)' },
  { key: 'Schedule', label: 'WiFi Schedule', desc: 'Auto on/off timer' },
];

export default function MoreScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>More</Text>
        {ITEMS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={styles.item}
            onPress={() => navigation.navigate(item.key)}
          >
            <View>
              <Text style={styles.itemLabel}>{item.label}</Text>
              <Text style={styles.itemDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', marginBottom: 20 },
  item: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLabel: { color: '#F1F5F9', fontSize: 15, fontWeight: '600' },
  itemDesc: { color: '#64748B', fontSize: 12, marginTop: 2 },
  chevron: { color: '#475569', fontSize: 22 },
});
