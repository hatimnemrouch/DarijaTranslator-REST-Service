import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';


const API_URL = 'http://localhost:8080/DarijaTranslator-1.0-SNAPSHOT/api/translate';
function encodeBase64(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  for (let block = 0, charCode, i = 0, map = chars;
    str.charAt(i | 0) || ((map = '='), i % 1);
    output += map.charAt(63 & (block >> (8 - (i % 1) * 8)))) {
    charCode = str.charCodeAt((i += 3 / 4));
    block = (block << 8) | charCode;
  }
  return output;
}

export default function App() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [text, setText] = useState('');
  const [translation, setTranslation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!text.trim()) {
      setError('Please enter some text.');
      return;
    }

    setLoading(true);
    setError('');
    setTranslation('');

    try {
      const authHeader = 'Basic ' + encodeBase64(`${username.trim()}:${password.trim()}`);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error('Unauthorized (401/403): Check username/password.');
      }

      if (!response.ok) {
        throw new Error(`Server Error (${response.status})`);
      }

      const data = await response.json();
      setTranslation(data.translation || 'No translation returned.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>🇲🇦 Darija Translator</Text>

        <View style={styles.authRow}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter text to translate to Darija..."
          multiline
          numberOfLines={4}
          value={text}
          onChangeText={setText}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleTranslate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Translate to Darija</Text>
          )}
        </TouchableOpacity>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {translation ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>Darija Translation:</Text>
            <Text style={styles.resultText}>{translation}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  scroll: { padding: 20, paddingTop: 50 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#047857', marginBottom: 20, textAlign: 'center' },
  authRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    marginBottom: 12,
  },
  halfInput: { width: '48%' },
  textArea: { height: 110, textAlignVertical: 'top' },
  button: {
    backgroundColor: '#059669',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  error: { color: '#dc2626', marginTop: 15, fontWeight: '600' },
  resultBox: {
    marginTop: 20,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#059669',
  },
  resultLabel: { fontSize: 13, color: '#6b7280', marginBottom: 6, fontWeight: 'bold' },
  resultText: { fontSize: 18, color: '#111827', lineHeight: 26 },
});