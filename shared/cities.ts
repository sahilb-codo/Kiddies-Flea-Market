// Swiss cities data with coordinates for proximity calculation
export interface City {
  id: string;
  name: string;
  nameDE: string;
  lat: number;
  lng: number;
  canton: string;
}

export const SWISS_CITIES: City[] = [
  // Zurich area - main city only for landing page
  { id: 'zurich', name: 'Zurich', nameDE: 'Zürich', lat: 47.3769, lng: 8.5417, canton: 'ZH' },
  
  // Other Zurich area cities
  { id: 'thalwil', name: 'Thalwil', nameDE: 'Thalwil', lat: 47.2906, lng: 8.5639, canton: 'ZH' },
  { id: 'oberrieden', name: 'Oberrieden', nameDE: 'Oberrieden', lat: 47.2736, lng: 8.5808, canton: 'ZH' },
  { id: 'ruschlikon', name: 'Rüschlikon', nameDE: 'Rüschlikon', lat: 47.3056, lng: 8.5506, canton: 'ZH' },
  { id: 'horgen', name: 'Horgen', nameDE: 'Horgen', lat: 47.2594, lng: 8.5997, canton: 'ZH' },
  { id: 'kilchberg', name: 'Kilchberg', nameDE: 'Kilchberg', lat: 47.3208, lng: 8.5464, canton: 'ZH' },
  { id: 'langnau-am-albis', name: 'Langnau am Albis', nameDE: 'Langnau am Albis', lat: 47.2875, lng: 8.5436, canton: 'ZH' },
  { id: 'adliswil', name: 'Adliswil', nameDE: 'Adliswil', lat: 47.3097, lng: 8.5244, canton: 'ZH' },
  { id: 'waedenswil', name: 'Wädenswil', nameDE: 'Wädenswil', lat: 47.2289, lng: 8.6794, canton: 'ZH' },
  { id: 'winterthur', name: 'Winterthur', nameDE: 'Winterthur', lat: 47.4990, lng: 8.7240, canton: 'ZH' },
  
  // Basel area - main city only for landing page
  { id: 'basel', name: 'Basel', nameDE: 'Basel', lat: 47.5596, lng: 7.5886, canton: 'BS' },
  
  // Other Basel area cities
  { id: 'liestal', name: 'Liestal', nameDE: 'Liestal', lat: 47.4814, lng: 7.7331, canton: 'BL' },
  { id: 'allschwil', name: 'Allschwil', nameDE: 'Allschwil', lat: 47.5507, lng: 7.5361, canton: 'BL' },
  
  // Bern area
  { id: 'bern', name: 'Bern', nameDE: 'Bern', lat: 46.9481, lng: 7.4474, canton: 'BE' },
  { id: 'thun', name: 'Thun', nameDE: 'Thun', lat: 46.7583, lng: 7.6281, canton: 'BE' },
  { id: 'biel', name: 'Biel/Bienne', nameDE: 'Biel/Bienne', lat: 47.1368, lng: 7.2444, canton: 'BE' },
  
  // Central Switzerland
  { id: 'lucerne', name: 'Lucerne', nameDE: 'Luzern', lat: 46.0467, lng: 8.3044, canton: 'LU' },
  { id: 'zug', name: 'Zug', nameDE: 'Zug', lat: 47.1667, lng: 8.5167, canton: 'ZG' },
  
  // Eastern Switzerland
  { id: 'st-gallen', name: 'St. Gallen', nameDE: 'St. Gallen', lat: 47.4245, lng: 9.3767, canton: 'SG' },
  
  // Western Switzerland
  { id: 'geneva', name: 'Geneva', nameDE: 'Genf', lat: 46.2044, lng: 6.1432, canton: 'GE' },
  { id: 'lausanne', name: 'Lausanne', nameDE: 'Lausanne', lat: 46.5197, lng: 6.6323, canton: 'VD' },
];

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Get 5 closest cities to a given city
export function getClosestCities(primaryCityId: string): City[] {
  const primaryCity = SWISS_CITIES.find(city => city.id === primaryCityId);
  if (!primaryCity) return [];

  const otherCities = SWISS_CITIES.filter(city => city.id !== primaryCityId);
  
  const citiesWithDistance = otherCities.map(city => ({
    ...city,
    distance: calculateDistance(primaryCity.lat, primaryCity.lng, city.lat, city.lng)
  }));

  // Sort by distance and take first 5
  const closest = citiesWithDistance
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5)
    .map(({ distance, ...city }) => city);

  return [primaryCity, ...closest];
}

// Get display name based on language
export function getCityDisplayName(city: City, language: string = 'de'): string {
  return language === 'de' ? city.nameDE : city.name;
}

// Get city region for display based on actual nearby cities (e.g., "Thalwil + 3 Städte")
export function getCityRegionDisplay(primaryCityId: string, language: string = 'de'): string {
  const primaryCity = SWISS_CITIES.find(city => city.id === primaryCityId);
  if (!primaryCity) return '';
  
  const displayName = getCityDisplayName(primaryCity, language);
  
  // Get actual count of nearby cities within 5km radius (excluding the primary city)
  const nearbyCities = getCitiesWithinRadius(primaryCityId, 5);
  const additionalCount = nearbyCities.length - 1; // Subtract 1 for the primary city itself
  
  if (additionalCount === 0) {
    return displayName; // Just the city name if no nearby cities
  }
  
  const additionalText = language === 'de' 
    ? `+ ${additionalCount} ${additionalCount === 1 ? 'Stadt' : 'Städte'}`
    : `+ ${additionalCount} ${additionalCount === 1 ? 'city' : 'cities'}`;
  
  return `${displayName} ${additionalText}`;
}

// Get all cities within a specified radius (in km) from a given city
export function getCitiesWithinRadius(primaryCityId: string, radiusKm: number = 5): City[] {
  const primaryCity = SWISS_CITIES.find(city => city.id === primaryCityId);
  if (!primaryCity) return [];

  const citiesInRadius = SWISS_CITIES.filter(city => {
    if (city.id === primaryCityId) return true; // Include the selected city itself
    const distance = calculateDistance(primaryCity.lat, primaryCity.lng, city.lat, city.lng);
    return distance <= radiusKm;
  });

  // Sort by distance from selected city (primary city first)
  return citiesInRadius.sort((a, b) => {
    if (a.id === primaryCityId) return -1;
    if (b.id === primaryCityId) return 1;
    const distA = calculateDistance(primaryCity.lat, primaryCity.lng, a.lat, a.lng);
    const distB = calculateDistance(primaryCity.lat, primaryCity.lng, b.lat, b.lng);
    return distA - distB;
  });
}

// Zürich Kreis/Districts (for app interface location dropdown)
export const ZURICH_DISTRICTS: City[] = [
  { id: 'zurich-kreis-1', name: 'Kreis 1 – Altstadt', nameDE: 'Kreis 1 – Altstadt', lat: 47.3708, lng: 8.5422, canton: 'ZH' },
  { id: 'zurich-kreis-2-enge', name: 'Kreis 2 – Enge', nameDE: 'Kreis 2 – Enge', lat: 47.3594, lng: 8.5311, canton: 'ZH' },
  { id: 'zurich-kreis-2-wollishofen', name: 'Kreis 2 – Wollishofen', nameDE: 'Kreis 2 – Wollishofen', lat: 47.3450, lng: 8.5281, canton: 'ZH' },
  { id: 'zurich-kreis-2-leimbach', name: 'Kreis 2 – Leimbach', nameDE: 'Kreis 2 – Leimbach', lat: 47.3389, lng: 8.5167, canton: 'ZH' },
  { id: 'zurich-kreis-3', name: 'Kreis 3 – Wiedikon', nameDE: 'Kreis 3 – Wiedikon', lat: 47.3569, lng: 8.5178, canton: 'ZH' },
  { id: 'zurich-kreis-4', name: 'Kreis 4 – Aussersihl', nameDE: 'Kreis 4 – Aussersihl', lat: 47.3711, lng: 8.5269, canton: 'ZH' },
  { id: 'zurich-kreis-5', name: 'Kreis 5 – Industriequartier', nameDE: 'Kreis 5 – Industriequartier', lat: 47.3897, lng: 8.5178, canton: 'ZH' },
  { id: 'zurich-kreis-6-unterstrass', name: 'Kreis 6 – Unterstrass', nameDE: 'Kreis 6 – Unterstrass', lat: 47.3883, lng: 8.5511, canton: 'ZH' },
  { id: 'zurich-kreis-6-oberstrass', name: 'Kreis 6 – Oberstrass', nameDE: 'Kreis 6 – Oberstrass', lat: 47.3981, lng: 8.5475, canton: 'ZH' },
  { id: 'zurich-kreis-7-fluntern', name: 'Kreis 7 – Fluntern', nameDE: 'Kreis 7 – Fluntern', lat: 47.3747, lng: 8.5708, canton: 'ZH' },
  { id: 'zurich-kreis-7-hottingen', name: 'Kreis 7 – Hottingen', nameDE: 'Kreis 7 – Hottingen', lat: 47.3669, lng: 8.5658, canton: 'ZH' },
  { id: 'zurich-kreis-7-hirslanden', name: 'Kreis 7 – Hirslanden', nameDE: 'Kreis 7 – Hirslanden', lat: 47.3614, lng: 8.5775, canton: 'ZH' },
  { id: 'zurich-kreis-7-witikon', name: 'Kreis 7 – Witikon', nameDE: 'Kreis 7 – Witikon', lat: 47.3553, lng: 8.5994, canton: 'ZH' },
  { id: 'zurich-kreis-8-seefeld', name: 'Kreis 8 – Seefeld', nameDE: 'Kreis 8 – Seefeld', lat: 47.3583, lng: 8.5578, canton: 'ZH' },
  { id: 'zurich-kreis-8-mühlebach', name: 'Kreis 8 – Mühlebach', nameDE: 'Kreis 8 – Mühlebach', lat: 47.3533, lng: 8.5658, canton: 'ZH' },
  { id: 'zurich-kreis-8-weinegg', name: 'Kreis 8 – Weinegg', nameDE: 'Kreis 8 – Weinegg', lat: 47.3456, lng: 8.5683, canton: 'ZH' },
  { id: 'zurich-kreis-9-albisrieden', name: 'Kreis 9 – Albisrieden', nameDE: 'Kreis 9 – Albisrieden', lat: 47.3731, lng: 8.4894, canton: 'ZH' },
  { id: 'zurich-kreis-9-altstetten', name: 'Kreis 9 – Altstetten', nameDE: 'Kreis 9 – Altstetten', lat: 47.3908, lng: 8.4883, canton: 'ZH' },
  { id: 'zurich-kreis-10-höngg', name: 'Kreis 10 – Höngg', nameDE: 'Kreis 10 – Höngg', lat: 47.4011, lng: 8.4969, canton: 'ZH' },
  { id: 'zurich-kreis-10-wipkingen', name: 'Kreis 10 – Wipkingen', nameDE: 'Kreis 10 – Wipkingen', lat: 47.4086, lng: 8.5306, canton: 'ZH' },
  { id: 'zurich-kreis-11-affoltern', name: 'Kreis 11 – Affoltern', nameDE: 'Kreis 11 – Affoltern', lat: 47.4181, lng: 8.5153, canton: 'ZH' },
  { id: 'zurich-kreis-11-oerlikon', name: 'Kreis 11 – Oerlikon', nameDE: 'Kreis 11 – Oerlikon', lat: 47.4058, lng: 8.5444, canton: 'ZH' },
  { id: 'zurich-kreis-11-seebach', name: 'Kreis 11 – Seebach', nameDE: 'Kreis 11 – Seebach', lat: 47.4239, lng: 8.5489, canton: 'ZH' },
  { id: 'zurich-kreis-12', name: 'Kreis 12 – Schwamendingen', nameDE: 'Kreis 12 – Schwamendingen', lat: 47.4144, lng: 8.5769, canton: 'ZH' },
];

// Basel Districts (for app interface location dropdown)  
export const BASEL_DISTRICTS: City[] = [
  { id: 'basel-grossbasel-west', name: 'Grossbasel West', nameDE: 'Grossbasel West', lat: 47.5547, lng: 7.5794, canton: 'BS' },
  { id: 'basel-grossbasel-ost', name: 'Grossbasel Ost', nameDE: 'Grossbasel Ost', lat: 47.5683, lng: 7.6036, canton: 'BS' },
  { id: 'basel-kleinbasel', name: 'Kleinbasel', nameDE: 'Kleinbasel', lat: 47.5703, lng: 7.5903, canton: 'BS' },
  { id: 'basel-riehen', name: 'Riehen', nameDE: 'Riehen', lat: 47.5828, lng: 7.6444, canton: 'BS' },
];

// Get districts for a specific major city
export function getDistrictsForCity(cityId: string): City[] {
  switch (cityId) {
    case 'zurich':
      return ZURICH_DISTRICTS;
    case 'basel':
      return BASEL_DISTRICTS;
    default:
      return [];
  }
}