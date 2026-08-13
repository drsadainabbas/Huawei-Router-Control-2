import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  SafeAreaView,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

export default function NetworkAccessScreen() {
  const { api } = useRouter();

  // Guest network
  const [guestEnabled, setGuestEnabled] = useState(false);
  const [guestSsid, setGuestSsid] = useState('');
  const [guestPassword, setGuestPassword] = useState('');

  // MAC filter
  const [macMode, setMacMode] = useState('blacklist'); // 'blacklist' | 'whitelist'
  const [macList, setMacList] = useState([]);
  const [newMac, setNewMac] = useState('');

  // DHCP static IP
  const [staticHosts, setStaticHosts] = useState([]);
  const [newStaticMac, setNewStaticMac] = useState('');
  const [newStaticIp, setNewStaticIp] = useState('');

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const guest = await api.getMultiSsidSettings();
        const g = guest?.Ssids?.Ssid?.[1] ?? guest?.Ssids?.Ssid;
        if (g) {
          setGuestEnabled(g.WifiEnable === '1');
          setGuestSsid(g.WifiSsid ?? '');
        }
      } catch (e) {}

      try {
        const mf = await api.getWlanMacFilter();
        setMacMode(mf?.MacFilterPolicy === '1' ? 'whitelist' : 'blacklist');
        const list = mf?.Mac ?? [];
        setMacList(Array.isArray(list) ? list : list ? [list] : []);
      } catch (e) {}

      try {
        const sh = await api.getStaticHosts();
        const list = sh?.Hosts?.Host ?? [];
        setStaticHosts(Array.isArray(list) ? list : list ? [list] : []);
      } catch (e) {}
    })();
  }, []);

  const saveGuestNetwork = async () => {
    setSaving(true);
    try {
      await api.setMultiSsidSettings({
        WifiEnable: guestEnabled ? 1 : 0,
        WifiSsid: guestSsid,
        WifiKey: guestPassword || undefined,
      });
      Alert.alert('Saved', 'Guest network updated.');
    } catch (e) {
      Alert.alert('Error', 'Could not save guest network. May not be supported on this firmware.');
    } finally {
      setSaving(false);
    }
  };

  const addMacRule = async () => {
    if (!newMac) return;
    try {
      const updated = [...macList, { MacAddress: newMac }];
      await api.setWlanMacFilter({
        MacFilterPolicy: macMode === 'whitelist' ? 1 : 0,
        Mac: updated,
      });
      setMacList(updated);
      setNewMac('');
    } catch (e) {
      Alert.alert('Error', 'Could not add MAC rule.');
    }
  };

  const removeMacRule = async (mac) => {
    try {
      const updated = macList.filter((m) => (m.MacAddress ?? m) !== mac);
      await api.setWlanMacFilter({
        MacFilterPolicy: macMode === 'whitelist' ? 1 : 0,
        Mac: updated,
      });
      setMacList(updated);
    } catch (e) {
      Alert.alert('Error', 'Could not remove MAC rule.');
    }
  };

  const addStaticHost = async () => {
    if (!newStaticMac || !newStaticIp) return;
    try {
      const entry = { MacAddress: newStaticMac, IpAddress: newStaticIp };
      await api.setStaticHost(entry);
      setStaticHosts((prev) => [...prev, entry]);
      setNewStaticMac('');
      setNewStaticIp('');
    } catch (e) {
      Alert.alert('Error', 'Could not add static IP reservation.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>Network Access</Text>

        <Text style={styles.sectionTitle}>Guest Network</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Enable guest network</Text>
            <Switch value={guestEnabled} onValueChange={setGuestEnabled} />
          </View>
          <Text style={styles.label}>Guest SSID</Text>
          <TextInput style={styles.input} value={guestSsid} onChangeText={setGuestSsid} />
          <Text style={styles.label}>Guest Password</Text>
          <TextInput style={styles.input} value={guestPassword} onChangeText={setGuestPassword} secureTextEntry />
          <TouchableOpacity style={styles.button} onPress={saveGuestNetwork} disabled={saving}>
            <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save Guest Network'}</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>Not all firmware versions support a separate guest SSID.</Text>
        </View>

        <Text style={styles.sectionTitle}>MAC Filter</Text>
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.modeBtn, macMode === 'blacklist' && styles.modeBtnActive]}
              onPress={() => setMacMode('blacklist')}
            >
              <Text style={macMode === 'blacklist' ? styles.modeTextActive : styles.modeText}>Blacklist</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, macMode === 'whitelist' && styles.modeBtnActive]}
              onPress={() => setMacMode('whitelist')}
            >
              <Text style={macMode === 'whitelist' ? styles.modeTextActive : styles.modeText}>Whitelist</Text>
            </TouchableOpacity>
          </View>

          {macList.map((m, idx) => {
            const mac = m.MacAddress ?? m;
            return (
              <View key={idx} style={styles.listItem}>
                <Text style={styles.listItemText}>{mac}</Text>
                <TouchableOpacity onPress={() => removeMacRule(mac)}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            );
          })}

          <Text style={styles.label}>Add MAC address</Text>
          <TextInput
            style={styles.input}
            value={newMac}
            onChangeText={setNewMac}
            placeholder="AA:BB:CC:DD:EE:FF"
            placeholderTextColor="#475569"
            autoCapitalize="characters"
          />
          <TouchableOpacity style={styles.button} onPress={addMacRule}>
            <Text style={styles.buttonText}>Add Rule</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>DHCP Static IP Reservation</Text>
        <View style={styles.card}>
          {staticHosts.map((h, idx) => (
            <View key={idx} style={styles.listItem}>
              <Text style={styles.listItemText}>{h.MacAddress} → {h.IpAddress}</Text>
            </View>
          ))}
          <Text style={styles.label}>Device MAC</Text>
          <TextInput
            style={styles.input}
            value={newStaticMac}
            onChangeText={setNewStaticMac}
            placeholder="AA:BB:CC:DD:EE:FF"
            placeholderTextColor="#475569"
            autoCapitalize="characters"
          />
          <Text style={styles.label}>Reserved IP</Text>
          <TextInput
            style={styles.input}
            value={newStaticIp}
            onChangeText={setNewStaticIp}
            placeholder="192.168.8.100"
            placeholderTextColor="#475569"
          />
          <TouchableOpacity style={styles.button} onPress={addStaticHost}>
            <Text style={styles.buttonText}>Reserve IP</Text>
          </TouchableOpacity>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: '#0F172A',
    color: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  button: { backgroundColor: '#38BDF8', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 14 },
  buttonText: { color: '#0F172A', fontWeight: '700' },
  hint: { color: '#64748B', fontSize: 11, marginTop: 10 },
  toggleRow: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#0F172A', alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#38BDF8' },
  modeText: { color: '#94A3B8', fontWeight: '600' },
  modeTextActive: { color: '#0F172A', fontWeight: '700' },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#0F172A',
  },
  listItemText: { color: '#F1F5F9', fontSize: 13 },
  removeText: { color: '#FCA5A5', fontSize: 12, fontWeight: '600' },
});
