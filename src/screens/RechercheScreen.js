import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Button, FlatList, KeyboardAvoidingView,
  Platform, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import * as Location from 'expo-location';

import { apiFetch } from '../api/client';
import { useTheme } from '../theme/ThemeContext';

export default function RechercheScreen({ navigation }) {
  const theme = useTheme();
  const [departStop, setDepartStop] = useState(null);
  const [allStops, setAllStops] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [arriveeStop, setArriveeStop] = useState(null);
  const [heure, setHeure] = useState('');
  const [typeHeure, setTypeHeure] = useState('departure');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function initialiser() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission GPS refusée.');
        setLoading(false);
        return;
      }

      try {
        const position = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = position.coords;
        const data = await apiFetch(`/stops/nearest?lat=${latitude}&lng=${longitude}&limit=1`);
        setDepartStop(data.stops[0]);
      } catch (e) {
        setError('Impossible de contacter le serveur : ' + e.message);
      }

      try {
        const data = await apiFetch('/stops');
        setAllStops(data.stops ?? data);
      } catch (e) {}

      setLoading(false);
    }
    initialiser();
  }, []);

  const arrêtsFiltres = allStops.filter(s =>
    s.name.toLowerCase().includes(searchText.toLowerCase())
  );

  function choisirArrivee(stop) {
    setArriveeStop(stop);
    setSearchText('');
  }

  function rechercherTrajet() {
    if (!departStop || !arriveeStop) {
      setError('Choisis un arrêt de départ et un arrêt d\'arrivée.');
      return;
    }
    const datetime = heure
      ? new Date().toISOString().slice(0, 11) + heure + ':00.000Z'
      : new Date().toISOString();

    navigation.navigate('Résultat', {
      fromStopId: departStop.id,
      toStopId: arriveeStop.id,
      datetime,
      type: typeHeure,
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Détection de votre position...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={[styles.label, { color: theme.textSecondary }]}>Départ (arrêt le plus proche) :</Text>
        <Text style={[styles.stopName, { color: theme.text }]}>{departStop?.name ?? '—'}</Text>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Arrivée :</Text>
        {arriveeStop ? (
          <TouchableOpacity onPress={() => setArriveeStop(null)}>
            <Text style={[styles.stopName, { color: theme.text }]}>{arriveeStop.name} ✕</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
              placeholder="Rechercher un arrêt..."
              placeholderTextColor={theme.textSecondary}
              value={searchText}
              onChangeText={setSearchText}
            />
            <FlatList
              data={arrêtsFiltres.slice(0, 6)}
              keyExtractor={item => String(item.id)}
              style={[styles.liste, { borderColor: theme.border }]}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.listItem, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}
                  onPress={() => choisirArrivee(item)}
                >
                  <Text style={{ color: theme.text }}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </>
        )}

        <Text style={[styles.label, { color: theme.textSecondary }]}>Heure souhaitée (HH:MM) :</Text>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          placeholder="ex: 08:30"
          placeholderTextColor={theme.textSecondary}
          value={heure}
          onChangeText={setHeure}
          keyboardType="numbers-and-punctuation"
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Type d'heure :</Text>
        <View style={styles.typeRow}>
          <TouchableOpacity
            style={[styles.typeBouton, { backgroundColor: theme.surface }, typeHeure === 'departure' && styles.typeActif]}
            onPress={() => setTypeHeure('departure')}
          >
            <Text style={[styles.typeTexte, { color: theme.text }, typeHeure === 'departure' && styles.typeTexteActif]}>
              Départ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBouton, { backgroundColor: theme.surface }, typeHeure === 'arrival' && styles.typeActif]}
            onPress={() => setTypeHeure('arrival')}
          >
            <Text style={[styles.typeTexte, { color: theme.text }, typeHeure === 'arrival' && styles.typeTexteActif]}>
              Arrivée
            </Text>
          </TouchableOpacity>
        </View>

        <Button title="Rechercher un trajet" onPress={rechercherTrajet} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 13, marginTop: 16, marginBottom: 4 },
  stopName: { fontSize: 18, fontWeight: 'bold' },
  input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 4 },
  liste: { maxHeight: 180, borderWidth: 1, borderRadius: 8 },
  listItem: { padding: 12, borderBottomWidth: 1 },
  error: { color: 'red', marginBottom: 8 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  typeBouton: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#ccc' },
  typeActif: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  typeTexte: { fontWeight: '600' },
  typeTexteActif: { color: '#fff' },
});
