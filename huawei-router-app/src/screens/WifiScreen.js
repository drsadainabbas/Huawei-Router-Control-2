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
} from 'react-native';
import { useRouter } from '../context/RouterContext';

export default function WifiScreen() {
  const { api } = useRouter();
  const [basic, setBasic] = useState(null);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [hidden, setHidden] = useState(false);
  const [wpsEnabled, setWpsEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const b = await api.getWlanBasicSettings();
      setBasic(b);
      setSsid(b?.WifiSsid ?? '');
      setHidden(b?.WifiHide === '1');
      const wps = await api.getWps();
      setWpsEnabled(wps?.WpsStatus === '1');
    })();
  }, []);

  const saveBasic = async () => {
    setSaving(true);
    try {
      await api.setWlanBasicSettings({
        ...basic,
        WifiSsid: ssid,
        WifiHide: hidden ? 1 : 0,
      });
      if (password) {
        await api.setWlanSecuritySettings({ WifiKey: password });
      }
      Alert.alert('Saved', 'WiFi settings updated.');
    } catch (e) {
      Alert.alert('Error', 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const toggleWps = async (val) => {
    setWpsEnabled(val);
    await api.setWpsToggle(val);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>WiFi Settings</Text>

        <Text style={styles.sectionTitle}>Basic</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Network Name (SSID)</Text>
          <TextInput style={styles.input} value={ssid} onChangeText={setSsid} />

          <Text style={styles.label}>New Password (leave blank to keep)</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <View style={styles.row}>
            <Text style={styles.label}>Hide SSID</Text>
            <Switch value={hidden} onValueChange={setHidden} />
          </View>

          <TouchableOpacity style={styles.button} onPress={saveBasic} disabled={saving}>
            <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Advanced</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>WPS</Text>
            <Switch value={wpsEnabled} onValueChange={toggleWps} />
          </View>
          <Text style={styles.hint}>
            Guest network, MAC filtering, and band settings are available in
            Advanced → Network Access.
          </Text>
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
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: '#0F172A',
    color: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  button: { backgroundColor: '#38BDF8', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 18 },
  buttonText: { color: '#0F172A', fontWeight: '700' },
  hint: { color: '#64748B', fontSize: 12, marginTop: 12 },
});
