import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';

import FicheArretScreen from '../screens/FicheArretScreen';
import ProfilScreen from '../screens/ProfilScreen';
import RechercheScreen from '../screens/RechercheScreen';
import SuiviScreen from '../screens/SuiviScreen';

const Tab = createBottomTabNavigator();

function icone(name) {
  return ({ color, size }) => <MaterialIcons name={name} size={size} color={color} />;
}

export default function TabNavigator() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Recherche" component={RechercheScreen} options={{ tabBarIcon: icone('search') }} />
      <Tab.Screen name="Suivi" component={SuiviScreen} options={{ tabBarIcon: icone('train') }} />
      <Tab.Screen name="Arrêts" component={FicheArretScreen} options={{ tabBarIcon: icone('location-on') }} />
      <Tab.Screen name="Profil" component={ProfilScreen} options={{ tabBarIcon: icone('person') }} />
    </Tab.Navigator>
  );
}
