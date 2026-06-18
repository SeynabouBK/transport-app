import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Button, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput,
} from 'react-native';

import { apiFetch } from '../api/client';
import { saveToken } from '../auth/token';
import { useTheme } from '../theme/ThemeContext';

export default function LoginScreen({ navigation }) {
  const theme = useTheme();
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values) {
    setServerError('');
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await saveToken(data.token);
      navigation.replace('Accueil');
    } catch (error) {
      setServerError(error.message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: theme.text }]}>Connexion</Text>

        <Controller
          control={control}
          name="email"
          rules={{ required: 'Email requis' }}
          render={({ field: { value, onChange } }) => (
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
              placeholder="Email"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
        {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

        <Controller
          control={control}
          name="password"
          rules={{ required: 'Mot de passe requis' }}
          render={({ field: { value, onChange } }) => (
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
              placeholder="Mot de passe"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              value={value}
              onChangeText={onChange}
            />
          )}
        />
        {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}

        {serverError ? <Text style={styles.error}>{serverError}</Text> : null}

        <Button title="Se connecter" onPress={handleSubmit(onSubmit)} />
        <Button title="Pas encore de compte ? S'inscrire" onPress={() => navigation.navigate('Inscription')} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  error: {
    color: 'red',
    marginBottom: 8,
  },
});
