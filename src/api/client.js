// IP locale de l'ordinateur sur le réseau Wi-Fi (PAS localhost : le téléphone ne le comprendrait pas).
// À mettre à jour si l'ordinateur se reconnecte au Wi-Fi et change d'adresse (vérifier avec ipconfig).
const API_BASE_URL = 'https://speeches-compromise-interviews-gary.trycloudflare.com';

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'bypass-tunnel-reminder': 'true',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erreur réseau');
  }

  return data;
}
