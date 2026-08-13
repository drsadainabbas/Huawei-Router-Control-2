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

export default function ScheduleScreen() {
  const { api } = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [startTime, setStartTime] = useState('23:00');
  const [endTime, setEndTime] = useState('06:00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const rule = await api.getTimeRule();
        if (rule) {
          setEnabled(rule.Enable === '1');
          setStartTime(rule.StartTime ?? '23:00');
          setEndTime(rule.EndTime ?? '06:00');
        }
      } catch (e) {}
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.setTimeRule({
        Enable: enabled ? 1 : 0,
        StartTime: startTime,
        EndTime: endTime,
      });
      Alert.alert('Saved', 'WiFi schedule updated.');
    } catch (e) {
      Alert.alert('Error', 'Could not save schedule. May not be supported on this firmware.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.header}>WiFi Schedule</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Enable scheduled WiFi off</Text>
            <Switch value={enabled} onValueChange={setEnabled} />
          </View>

          <Text style={styles.label}>Turn off at</Text>
          <TextInput
            style={styles.input}
            value={startTime}
            onChangeText={setStartTime}
            placeholder="23:00"
            placeholderTextColor="#475569"
          />

          <Text style={styles.label}>Turn on at</Text>
          <TextInput
            style={styles.input}
            value={endTime}
            onChangeText={setEndTime}
            placeholder="06:00"
            placeholderTextColor="#475569"
          />

          <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
            <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save Schedule'}</Text>
          </TouchableOpacity>

          <Text style={styles.hint}>Use 24-hour format (HH:MM). WiFi radio will turn off and back on automatically at these times.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', marginBottom: 20 },
  card: { backgroundColor: '#1E293B', borderRadius: 14, padding: 16 },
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
  button: { backgroundColor: '#38BDF8', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#0F172A', fontWeight: '700' },
  hint: { color: '#64748B', fontSize: 11, marginTop: 14 },
});
