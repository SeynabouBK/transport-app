import { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { apiFetch } from '../api/client';
import { useTheme } from '../theme/ThemeContext';

const STATUS_COLORS = { on_time: '#22c55e', delayed: '#f97316', cancelled: '#ef4444' };

const TRANSPORT_ICONS = {
  metro: 'subway',
  bus: 'directions-bus',
  rer: 'train',
  train: 'train',
};

function MinutesRestantes({ expectedAt }) {
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    function calculer() {
      const diff = new Date(expectedAt) - new Date();
      setMinutes(Math.max(0, Math.round(diff / 60000)));
    }
    calculer();
    const interval = setInterval(calculer, 30000);
    return () => clearInterval(interval);
  }, [expectedAt]);

  return <Text style={styles.countdown}>dans {minutes} min</Text>;
}

export default function FicheArretScreen() {
  const theme = useTheme();
  const [stops, setStops] = useState([]);
  const [selectedStop, setSelectedStop] = useState(null);
  const [departures, setDepartures] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function chargerArrets() {
      try {
        const data = await apiFetch('/stops');
        setStops(data.stops ?? data);
      } catch (e) {}
    }
    chargerArrets();
  }, []);

  async function selectionnerArret(stop) {
    setSelectedStop(stop);
    setLoading(true);
    try {
      const [depData, incData] = await Promise.all([
        apiFetch(`/stops/${stop.id}/departures?limit=10`),
        apiFetch(`/incidents?stopId=${stop.id}`),
      ]);
      setDepartures(depData.departures ?? depData);
      setIncidents(incData.incidents ?? incData);
    } catch (e) {}
    setLoading(false);
  }

  if (!selectedStop) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.titre, { color: theme.text }]}>Choisir un arrêt</Text>
        <FlatList
          data={stops}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.arretItem, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}
              onPress={() => selectionnerArret(item)}
            >
              <Text style={[styles.arretNom, { color: theme.text }]}>{item.name}</Text>
              <Text style={[styles.arretTypes, { color: theme.textSecondary }]}>{item.types?.join(', ')}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity onPress={() => setSelectedStop(null)}>
        <Text style={styles.retour}>← Retour</Text>
      </TouchableOpacity>
      <Text style={[styles.titre, { color: theme.text }]}>{selectedStop.name}</Text>

      {loading ? <ActivityIndicator size="large" style={{ marginTop: 24 }} /> : (
        <>
          {incidents.length > 0 && (
            <View style={styles.incidentsSection}>
              <Text style={styles.sectionTitre}>⚠️ Incidents</Text>
              {incidents.map(inc => (
                <View key={inc.id} style={styles.incidentCarte}>
                  <Text style={styles.incidentTitre}>{inc.title}</Text>
                  <Text style={styles.incidentDesc}>{inc.description}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={[styles.sectionTitre, { color: theme.text }]}>Prochains passages</Text>
          {departures.map(dep => (
            <View key={dep.id} style={[styles.departCarte, { backgroundColor: theme.surface }]}>
              <MaterialIcons name={TRANSPORT_ICONS[dep.type] ?? 'directions-transit'} size={18} color={theme.textSecondary} style={{ marginRight: 6 }} />
              <View style={[styles.ligneBadge, { backgroundColor: dep.lineColor }]}>
                <Text style={styles.ligneBadgeTexte}>{dep.lineName}</Text>
              </View>
              <View style={styles.departInfo}>
                <Text style={[styles.destination, { color: theme.text }]}>→ {dep.destination}</Text>
                <MinutesRestantes expectedAt={dep.expectedAt} />
              </View>
              <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[dep.status] ?? '#aaa' }]} />
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titre: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  retour: { color: '#2563eb', fontSize: 14, marginBottom: 8 },
  arretItem: { padding: 14, borderBottomWidth: 1 },
  arretNom: { fontSize: 16, fontWeight: '600' },
  arretTypes: { fontSize: 12, marginTop: 2 },
  sectionTitre: { fontSize: 16, fontWeight: '700', marginVertical: 10 },
  incidentsSection: { backgroundColor: '#fff7ed', borderRadius: 8, padding: 12, marginBottom: 12 },
  incidentCarte: { marginBottom: 8 },
  incidentTitre: { fontWeight: '600', color: '#c2410c' },
  incidentDesc: { fontSize: 13, color: '#555', marginTop: 2 },
  departCarte: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 10, padding: 12, marginBottom: 8, elevation: 1,
  },
  ligneBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginRight: 10 },
  ligneBadgeTexte: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  departInfo: { flex: 1 },
  destination: { fontSize: 14, fontWeight: '600' },
  countdown: { fontSize: 13, color: '#2563eb', marginTop: 2 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
});
