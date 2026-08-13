import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

const MODES = [
  { key: 'auto', label: 'Auto' },
  { key: '2g', label: '2G Only' },
  { key: '3g', label: '3G Only' },
  { key: '4g', label: '4G Only' },
];

export default function CellularScreen() {
  const { api } = useRouter();
  const [pinStatus, setPinStatus] = useState(null);
  const [pin, setPin] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [mode, setMode] = useState('auto');
  const [savingMode, setSavingMode] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await api.getPinStatus();
        setPinStatus(p);
      } catch (e) {}
      try {
        const m = await api.getNetworkMode();
        if (m?.NetworkMode) setMode(m.NetworkMode);
      } catch (e) {}
    })();
  }, []);

  const unlock = async () => {
    if (!pin) {
      Alert.alert('Missing PIN', 'Enter your SIM PIN.');
      return;
    }
    setUnlocking(true);
    try {
      await api.unlockPin(pin);
      Alert.alert('Success', 'SIM unlocked.');
      setPin('');
      const p = await api.getPinStatus();
      setPinStatus(p);
    } catch (e) {
      Alert.alert('Error', 'Incorrect PIN or SIM error.');
    } finally {
      setUnlocking(false);
    }
  };

  const changeMode = async (newMode) => {
    setSavingMode(true);
    try {
      await api.setNetworkMode({ NetworkMode: newMode });
      setMode(newMode);
    } catch (e) {
      Alert.alert('Error', 'Could not change network mode.');
    } finally {
      setSavingMode(false);
    }
  };

  const pinLocked = pinStatus?.SimStatus === '3' || pinStatus?.PinType !== '0';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>Cellular</Text>

        <Text style={styles.sectionTitle}>SIM PIN</Text>
        <View style={styles.card}>
          <Text style={styles.statusText}>
            {pinLocked ? 'SIM is PIN-locked' : 'SIM is unlocked / no PIN set'}
          </Text>
          {pinLocked && (
            <>
              <Text style={styles.label}>Enter PIN</Text>
              <TextInput
                style={styles.input}
                value={pin}
                onChangeText={setPin}
                secureTextEntry
                keyboardType="numeric"
                maxLength={8}
              />
              <TouchableOpacity style={styles.button} onPress={unlock} disabled={unlocking}>
                <Text style={styles.buttonText}>{unlocking ? 'Unlocking...' : 'Unlock SIM'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <Text style={styles.sectionTitle}>Network Mode</Text>
        <View style={styles.card}>
          {MODES.map((m) => (
            <TouchableOpacity
              key={m.key}
              style={styles.modeRow}
              onPress={() => changeMode(m.key)}
              disabled={savingMode}
            >
              <Text style={styles.modeLabel}>{m.label}</Text>
              <View style={[styles.radio, mode === m.key && styles.radioActive]} />
            </TouchableOpacity>
          ))}
          <Text style={styles.hint}>Forcing 2G/3G only can help in poor coverage areas but limits speed.</Text>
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
  statusText: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 6, marginTop: 12 },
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
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#0F172A',
  },
  modeLabel: { color: '#F1F5F9', fontSize: 14 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#475569' },
  radioActive: { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  hint: { color: '#64748B', fontSize: 11, marginTop: 12 },
});
