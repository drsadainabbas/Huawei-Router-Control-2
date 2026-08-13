import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

function Row({ label, children }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export default function AdvancedScreen() {
  const { api, logout } = useRouter();
  const [firewall, setFirewall] = useState(false);
  const [upnp, setUpnp] = useState(false);
  const [dmzEnabled, setDmzEnabled] = useState(false);
  const [dmzIp, setDmzIp] = useState('');
  const [networkMode, setNetworkMode] = useState('auto');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const fw = await api.getFirewallSwitch();
        setFirewall(fw?.FirewallSwitch === '1');
        const up = await api.getUpnpSettings();
        setUpnp(up?.UpnpStatus === '1');
        const dmz = await api.getDmzSettings();
        setDmzEnabled(dmz?.DmzStatus === '1');
        setDmzIp(dmz?.DmzIp ?? '');
      } catch (e) {
        // some fields may not be supported on this firmware
      }
    })();
  }, []);

  const toggleFirewall = async (val) => {
    setFirewall(val);
    await api.setFirewallSwitch(val);
  };

  const toggleUpnp = async (val) => {
    setUpnp(val);
    await api.setUpnpSettings(val);
  };

  const saveDmz = async () => {
    await api.setDmzSettings({ DmzStatus: dmzEnabled ? 1 : 0, DmzIp: dmzIp });
    Alert.alert('Saved', 'DMZ settings updated.');
  };

  const doReboot = () => {
    Alert.alert('Reboot router', 'Are you sure? This will disconnect all devices briefly.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reboot', style: 'destructive', onPress: () => api.reboot() },
    ]);
  };

  const changePassword = async () => {
    if (!currentPw || !newPw) {
      Alert.alert('Missing info', 'Enter both current and new password.');
      return;
    }
    try {
      await api.setAdminPassword(currentPw, newPw);
      Alert.alert('Success', 'Admin password changed.');
      setCurrentPw('');
      setNewPw('');
    } catch (e) {
      Alert.alert('Error', 'Could not change password.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>Advanced</Text>

        <Text style={styles.sectionTitle}>Security & Firewall</Text>
        <View style={styles.card}>
          <Row label="Firewall">
            <Switch value={firewall} onValueChange={toggleFirewall} />
          </Row>
          <Row label="UPnP">
            <Switch value={upnp} onValueChange={toggleUpnp} />
          </Row>
        </View>

        <Text style={styles.sectionTitle}>DMZ</Text>
        <View style={styles.card}>
          <Row label="Enable DMZ">
            <Switch value={dmzEnabled} onValueChange={setDmzEnabled} />
          </Row>
          <Text style={styles.label}>DMZ Host IP</Text>
          <TextInput
            style={styles.input}
            value={dmzIp}
            onChangeText={setDmzIp}
            placeholder="192.168.8.100"
            placeholderTextColor="#475569"
          />
          <TouchableOpacity style={styles.button} onPress={saveDmz}>
            <Text style={styles.buttonText}>Save DMZ</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Admin Password</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Current password</Text>
          <TextInput style={styles.input} value={currentPw} onChangeText={setCurrentPw} secureTextEntry />
          <Text style={styles.label}>New password</Text>
          <TextInput style={styles.input} value={newPw} onChangeText={setNewPw} secureTextEntry />
          <TouchableOpacity style={styles.button} onPress={changePassword}>
            <Text style={styles.buttonText}>Change Password</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Device</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.dangerButton} onPress={doReboot}>
            <Text style={styles.dangerText}>Reboot Router</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Log Out</Text>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 6, marginTop: 8 },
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
  dangerButton: { backgroundColor: '#7F1D1D', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  dangerText: { color: '#FCA5A5', fontWeight: '700' },
  logoutButton: { paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  logoutText: { color: '#64748B', fontWeight: '600' },
});
