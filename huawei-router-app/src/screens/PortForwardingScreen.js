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

export default function PortForwardingScreen() {
  const { api } = useRouter();
  const [rules, setRules] = useState([]);
  const [name, setName] = useState('');
  const [ip, setIp] = useState('');
  const [port, setPort] = useState('');
  const [protocol, setProtocol] = useState('TCP');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getPortForwarding();
        const list = res?.Rules?.Rule ?? [];
        setRules(Array.isArray(list) ? list : list ? [list] : []);
      } catch (e) {}
    })();
  }, []);

  const addRule = async () => {
    if (!ip || !port) {
      Alert.alert('Missing info', 'Enter device IP and port.');
      return;
    }
    const rule = {
      Name: name || `Rule-${port}`,
      InsideIp: ip,
      Port: port,
      Protocol: protocol,
      Enabled: 1,
    };
    try {
      const updated = [...rules, rule];
      await api.setPortForwarding({ Rule: updated });
      setRules(updated);
      setName('');
      setIp('');
      setPort('');
    } catch (e) {
      Alert.alert('Error', 'Could not add port forwarding rule.');
    }
  };

  const removeRule = async (idx) => {
    try {
      const updated = rules.filter((_, i) => i !== idx);
      await api.setPortForwarding({ Rule: updated });
      setRules(updated);
    } catch (e) {
      Alert.alert('Error', 'Could not remove rule.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>Port Forwarding</Text>

        <View style={styles.card}>
          {rules.length === 0 && <Text style={styles.hint}>No rules yet.</Text>}
          {rules.map((r, idx) => (
            <View key={idx} style={styles.ruleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ruleName}>{r.Name}</Text>
                <Text style={styles.ruleMeta}>{r.InsideIp}:{r.Port} • {r.Protocol}</Text>
              </View>
              <TouchableOpacity onPress={() => removeRule(idx)}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Add Rule</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Rule name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. NAS access" placeholderTextColor="#475569" />

          <Text style={styles.label}>Device IP</Text>
          <TextInput style={styles.input} value={ip} onChangeText={setIp} placeholder="192.168.8.100" placeholderTextColor="#475569" />

          <Text style={styles.label}>Port</Text>
          <TextInput style={styles.input} value={port} onChangeText={setPort} placeholder="8080" keyboardType="numeric" placeholderTextColor="#475569" />

          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.modeBtn, protocol === 'TCP' && styles.modeBtnActive]}
              onPress={() => setProtocol('TCP')}
            >
              <Text style={protocol === 'TCP' ? styles.modeTextActive : styles.modeText}>TCP</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, protocol === 'UDP' && styles.modeBtnActive]}
              onPress={() => setProtocol('UDP')}
            >
              <Text style={protocol === 'UDP' ? styles.modeTextActive : styles.modeText}>UDP</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={addRule}>
            <Text style={styles.buttonText}>Add Rule</Text>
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
  hint: { color: '#64748B', fontSize: 13, textAlign: 'center' },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#0F172A',
  },
  ruleName: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  ruleMeta: { color: '#64748B', fontSize: 12, marginTop: 2 },
  removeText: { color: '#FCA5A5', fontSize: 12, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', marginTop: 14, gap: 8 },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#0F172A', alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#38BDF8' },
  modeText: { color: '#94A3B8', fontWeight: '600' },
  modeTextActive: { color: '#0F172A', fontWeight: '700' },
});
