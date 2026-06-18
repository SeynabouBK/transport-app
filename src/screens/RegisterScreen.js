import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Button, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput,
} from 'react-native';

import { apiFetch } from '../api/client';
import { saveToken } from '../auth/token';
import { useTheme } from '../theme/ThemeContext';

export default function RegisterScreen({ navigation }) {
  const theme = useTheme();
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', password: '' },
  });

  async function onSubmit(values) {
    setServerError('');
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      });

      const loginData = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: values.email, password: values.password }),
      });

      await saveToken(loginData.token);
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
        <Text style={[styles.title, { color: theme.text }]}>Inscription</Text>

        <Controller
          control={control}
          name="name"
          rules={{ required: 'Nom requis' }}
          render={({ field: { value, onChange } }) => (
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
              placeholder="Nom"
              placeholderTextColor={theme.textSecondary}
              value={value}
              onChangeText={onChange}
            />
          )}
        />
        {errors.name && <Text style={styles.error}>{errors.name.message}</Text>}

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
          rules={{ required: 'Mot de passe requis', minLength: { value: 6, message: 'Au moins 6 caractères' } }}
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

        <Button title="S'inscrire" onPress={handleSubmit(onSubmit)} />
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
