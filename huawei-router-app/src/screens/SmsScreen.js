import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  RefreshControl,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from '../context/RouterContext';

export default function SmsScreen() {
  const { api } = useRouter();
  const [messages, setMessages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [phone, setPhone] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.getSmsList();
      const list = res?.Messages?.Message ?? [];
      setMessages(Array.isArray(list) ? list : list ? [list] : []);
    } catch (e) {
      // SIM may not support SMS via this router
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

  const send = async () => {
    if (!phone || !content) {
      Alert.alert('Missing info', 'Enter phone number and message.');
      return;
    }
    setSending(true);
    try {
      await api.sendSms(phone, content);
      setContent('');
      Alert.alert('Sent', 'Message sent.');
      load();
    } catch (e) {
      Alert.alert('Error', 'Could not send SMS. Your SIM/plan may not support SMS.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>SMS</Text>
      <FlatList
        data={messages}
        keyExtractor={(item, idx) => item.Index ?? String(idx)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#38BDF8" />}
        renderItem={({ item }) => (
          <View style={styles.msgCard}>
            <Text style={styles.msgPhone}>{item.Phone}</Text>
            <Text style={styles.msgContent}>{item.Content}</Text>
            <Text style={styles.msgDate}>{item.Date}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No messages, or SMS isn't supported on this SIM.</Text>}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone number"
            placeholderTextColor="#475569"
            keyboardType="phone-pad"
          />
          <TextInput
            style={[styles.input, styles.messageInput]}
            value={content}
            onChangeText={setContent}
            placeholder="Message"
            placeholderTextColor="#475569"
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={send} disabled={sending}>
            <Text style={styles.sendText}>{sending ? 'Sending...' : 'Send'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 20 },
  header: { fontSize: 24, fontWeight: '700', color: '#F1F5F9', paddingHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 10 },
  msgCard: { backgroundColor: '#1E293B', borderRadius: 12, padding: 14, marginBottom: 10 },
  msgPhone: { color: '#38BDF8', fontSize: 13, fontWeight: '600' },
  msgContent: { color: '#F1F5F9', fontSize: 14, marginTop: 4 },
  msgDate: { color: '#64748B', fontSize: 11, marginTop: 6 },
  empty: { color: '#64748B', textAlign: 'center', marginTop: 40 },
  composer: { padding: 16, backgroundColor: '#1E293B', borderTopWidth: 1, borderTopColor: '#334155' },
  input: {
    backgroundColor: '#0F172A',
    color: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 8,
  },
  messageInput: { minHeight: 50, textAlignVertical: 'top' },
  sendBtn: { backgroundColor: '#38BDF8', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  sendText: { color: '#0F172A', fontWeight: '700' },
});
