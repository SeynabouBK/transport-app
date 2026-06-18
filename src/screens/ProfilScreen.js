import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator, Button, KeyboardAvoidingView,
  Platform, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';

import { apiFetch } from '../api/client';
import { deleteToken, getToken } from '../auth/token';
import { useTheme } from '../theme/ThemeContext';

export default function ProfilScreen({ navigation }) {
  const theme = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const { control, handleSubmit, reset } = useForm();

  useEffect(() => {
    async function chargerProfil() {
      try {
        const token = await getToken();
        const data = await apiFetch('/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(data.user ?? data);
        reset({ name: data.user?.name ?? data.name, email: data.user?.email ?? data.email });
      } catch (e) {
        setServerError('Impossible de charger le profil.');
      }
      setLoading(false);
    }
    chargerProfil();
  }, []);

  async function sauvegarder(values) {
    setServerError('');
    setSuccess('');
    try {
      const token = await getToken();
      const data = await apiFetch('/users/me', {
        method: 'PUT',
        body: JSON.stringify(values),
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(data.user ?? data);
      setEditing(false);
      setSuccess('Profil mis à jour.');
    } catch (e) {
      setServerError(e.message);
    }
  }

  async function seDeconnecter() {
    try {
      const token = await getToken();
      await apiFetch('/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (e) {}
    await deleteToken();
    navigation.replace('Connexion');
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} keyboardShouldPersistTaps="handled">
        <Text style={[styles.titre, { color: theme.text }]}>Mon profil</Text>

        {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}

        {!editing ? (
          <>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Nom</Text>
            <Text style={[styles.valeur, { color: theme.text }]}>{user?.name}</Text>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Email</Text>
            <Text style={[styles.valeur, { color: theme.text }]}>{user?.email}</Text>
            <Button title="Modifier le profil" onPress={() => setEditing(true)} />
          </>
        ) : (
          <>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Nom</Text>
            <Controller
              control={control}
              name="name"
              rules={{ required: 'Nom requis' }}
              render={({ field: { value, onChange } }) => (
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Text style={[styles.label, { color: theme.textSecondary }]}>Email</Text>
            <Controller
              control={control}
              name="email"
              rules={{ required: 'Email requis' }}
              render={({ field: { value, onChange } }) => (
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                />
              )}
            />
            <Button title="Sauvegarder" onPress={handleSubmit(sauvegarder)} />
            <Button title="Annuler" onPress={() => setEditing(false)} color="#888" />
          </>
        )}

        <View style={[styles.separateur, { backgroundColor: theme.border }]} />
        <Button title="Se déconnecter" onPress={seDeconnecter} color="#ef4444" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  titre: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  label: { fontSize: 13, marginTop: 16, marginBottom: 4 },
  valeur: { fontSize: 17, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 8, padding: 10 },
  error: { color: 'red', marginBottom: 8 },
  success: { color: '#22c55e', marginBottom: 8 },
  separateur: { height: 1, marginVertical: 24 },
});
