import { useState } from 'react';
import {
  ActivityIndicator, Button, FlatList,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { apiFetch } from '../api/client';
import { useTheme } from '../theme/ThemeContext';

const TRANSPORT_ICONS = {
  metro: 'subway',
  bus: 'directions-bus',
  rer: 'train',
  train: 'train',
};

const TYPES = ['tous', 'metro', 'bus', 'rer', 'train'];

const STATUS_COLORS = {
  on_time: '#22c55e',
  delayed: '#f97316',
  cancelled: '#ef4444',
};

const STATUS_LABELS = {
  on_time: 'À l\'heure',
  delayed: 'Retardé',
  cancelled: 'Supprimé',
};

export default function SuiviScreen() {
  const theme = useTheme();
  const [vehicles, setVehicles] = useState([]);
  const [filtre, setFiltre] = useState('tous');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function chargerVehicules(type) {
    setLoading(true);
    setError('');
    try {
      const params = type && type !== 'tous' ? `?type=${type}` : '';
      const data = await apiFetch(`/vehicles${params}`);
      setVehicles(data.vehicles ?? data);
    } catch (e) {
      setError('Erreur : ' + e.message);
    }
    setLoading(false);
  }

  function changerFiltre(type) {
    setFiltre(type);
    chargerVehicules(type);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.filtres}>
        {TYPES.map(type => (
          <TouchableOpacity
            key={type}
            style={[styles.filtreBouton, { backgroundColor: theme.surface }, filtre === type && styles.filtreActif]}
            onPress={() => changerFiltre(type)}
          >
            <Text style={[styles.filtreTexte, { color: theme.text }, filtre === type && styles.filtreTexteActif]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button title="Rafraîchir" onPress={() => chargerVehicules(filtre)} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} size="large" />
      ) : vehicles.length === 0 ? (
        <Text style={[styles.vide, { color: theme.textSecondary }]}>
          Appuie sur un filtre ou "Rafraîchir" pour voir les véhicules.
        </Text>
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={item => String(item.id)}
          style={{ marginTop: 12 }}
          renderItem={({ item }) => (
            <View style={[styles.carte, { backgroundColor: theme.surface }]}>
              <View style={styles.carteHeader}>
                <View style={styles.badgeRow}>
                  <MaterialIcons name={TRANSPORT_ICONS[item.type] ?? 'directions-transit'} size={18} color={theme.textSecondary} style={{ marginRight: 4 }} />
                  <View style={[styles.ligneBadge, { backgroundColor: item.lineColor }]}>
                    <Text style={styles.ligneBadgeTexte}>{item.lineName}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] ?? '#aaa' }]}>
                  <Text style={styles.statusTexte}>{STATUS_LABELS[item.status] ?? item.status}</Text>
                </View>
              </View>
              <Text style={[styles.destination, { color: theme.text }]}>→ {item.destination}</Text>
              <Text style={[styles.info, { color: theme.textSecondary }]}>Prochain arrêt : {item.nextStopName}</Text>
              {item.delayMinutes > 0 && (
                <Text style={styles.retard}>Retard : {item.delayMinutes} min</Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  filtres: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  filtreBouton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  filtreActif: { backgroundColor: '#2563eb' },
  filtreTexte: { fontSize: 13 },
  filtreTexteActif: { color: '#fff' },
  error: { color: 'red', marginTop: 8 },
  vide: { textAlign: 'center', marginTop: 40 },
  carte: { borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2 },
  carteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', alignItems: 'center' },
  ligneBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  ligneBadgeTexte: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  statusTexte: { color: '#fff', fontSize: 12, fontWeight: '600' },
  destination: { fontSize: 15, fontWeight: '600' },
  info: { fontSize: 13, marginTop: 2 },
  retard: { fontSize: 13, color: '#f97316', marginTop: 2 },
});
