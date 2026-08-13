import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Switch,
  SafeAreaView,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

export default function LoginScreen() {
  const { login, loading, error, tryAutoLogin } = useRouter();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [checkingSaved, setCheckingSaved] = useState(true);

  useEffect(() => {
    (async () => {
      const ok = await tryAutoLogin();
      setCheckingSaved(false);
    })();
  }, []);

  if (checkingSaved) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Router Control</Text>
      <Text style={styles.subtitle}>Huawei E5573s • 192.168.8.1</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        <View style={styles.rememberRow}>
          <Text style={styles.label}>Remember me</Text>
          <Switch value={remember} onValueChange={setRemember} />
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <TouchableOpacity
          style={styles.button}
          onPress={() => login(username, password, remember)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Connect</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Make sure your phone is connected to the router's WiFi network
          before connecting.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 24, justifyContent: 'center' },
  center: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: '#F1F5F9', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 4, marginBottom: 32 },
  form: { backgroundColor: '#1E293B', borderRadius: 16, padding: 20 },
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: '#0F172A',
    color: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  rememberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  button: {
    backgroundColor: '#38BDF8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: '#0F172A', fontWeight: '700', fontSize: 16 },
  error: { color: '#F87171', marginTop: 12, fontSize: 13 },
  hint: { color: '#64748B', fontSize: 12, marginTop: 16, textAlign: 'center' },
});
