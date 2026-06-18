import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { apiFetch } from '../api/client';
import { useTheme } from '../theme/ThemeContext';

export default function ResultatScreen({ route }) {
  const theme = useTheme();
  const { fromStopId, toStopId, datetime, type = 'departure' } = route.params;

  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function chargerTrajets() {
      try {
        const data = await apiFetch(
          `/journeys?fromStopId=${fromStopId}&toStopId=${toStopId}&datetime=${datetime}&type=${type}`
        );
        setJourneys(data.journeys);
      } catch (e) {
        setError('Impossible de charger les trajets : ' + e.message);
      }
      setLoading(false);
    }
    chargerTrajets();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Recherche des trajets...</Text>
      </View>
    );
  }

  if (error) {
    return <View style={styles.center}><Text style={styles.error}>{error}</Text></View>;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {journeys.map((journey) => (
        <View key={journey.id} style={[styles.carte, { backgroundColor: theme.surface }]}>

          <Text style={[styles.duree, { color: theme.text }]}>
            {journey.totalDurationMinutes} min
            {journey.transfers === 0 ? '  •  Direct' : `  •  ${journey.transfers} correspondance(s)`}
          </Text>

          {journey.legs.map((leg) => (
            <View key={leg.order} style={[styles.leg, { borderLeftColor: theme.border }]}>
              <View style={[styles.ligneBadge, { backgroundColor: leg.lineColor }]}>
                <Text style={styles.ligneBadgeText}>{leg.lineName}</Text>
              </View>
              <Text style={[styles.legTexte, { color: theme.text }]}>
                {leg.from.stopName}  →  {leg.to.stopName}
              </Text>
              <Text style={[styles.heures, { color: theme.textSecondary }]}>
                {new Date(leg.departureAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                {' → '}
                {new Date(leg.arrivalAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </Text>
              {leg.intermediateStops.length > 0 && (
                <Text style={[styles.intermediaires, { color: theme.textSecondary }]}>
                  Via : {leg.intermediateStops.map(s => s.stopName).join(', ')}
                </Text>
              )}
            </View>
          ))}

        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { color: 'red' },
  carte: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  duree: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  leg: { marginBottom: 10, paddingLeft: 8, borderLeftWidth: 3, borderLeftColor: '#eee' },
  ligneBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 4,
  },
  ligneBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  legTexte: { fontSize: 14, fontWeight: '600' },
  heures: { fontSize: 13, color: '#555', marginTop: 2 },
  intermediaires: { fontSize: 12, color: '#888', marginTop: 2 },
});
