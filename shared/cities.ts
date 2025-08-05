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

// Zürich Kreis/Districts (for app interface location dropdown) - One line per Kreis
export const ZURICH_DISTRICTS: City[] = [
  { id: 'zurich-altstadt', name: 'Altstadt', nameDE: 'Altstadt', lat: 47.3708, lng: 8.5422, canton: 'ZH' },
  { id: 'zurich-enge-wollishofen-leimbach', name: 'Enge-Wollishofen-Leimbach', nameDE: 'Enge-Wollishofen-Leimbach', lat: 47.3511, lng: 8.5253, canton: 'ZH' },
  { id: 'zurich-wiedikon', name: 'Wiedikon', nameDE: 'Wiedikon', lat: 47.3569, lng: 8.5178, canton: 'ZH' },
  { id: 'zurich-aussersihl', name: 'Aussersihl', nameDE: 'Aussersihl', lat: 47.3711, lng: 8.5269, canton: 'ZH' },
  { id: 'zurich-industriequartier', name: 'Industriequartier', nameDE: 'Industriequartier', lat: 47.3897, lng: 8.5178, canton: 'ZH' },
  { id: 'zurich-unterstrass-oberstrass', name: 'Unterstrass-Oberstrass', nameDE: 'Unterstrass-Oberstrass', lat: 47.3932, lng: 8.5493, canton: 'ZH' },
  { id: 'zurich-fluntern-hottingen-hirslanden-witikon', name: 'Fluntern-Hottingen-Hirslanden-Witikon', nameDE: 'Fluntern-Hottingen-Hirslanden-Witikon', lat: 47.3646, lng: 8.5784, canton: 'ZH' },
  { id: 'zurich-seefeld-mühlebach-weinegg', name: 'Seefeld-Mühlebach-Weinegg', nameDE: 'Seefeld-Mühlebach-Weinegg', lat: 47.3524, lng: 8.5640, canton: 'ZH' },
  { id: 'zurich-albisrieden-altstetten', name: 'Albisrieden-Altstetten', nameDE: 'Albisrieden-Altstetten', lat: 47.3820, lng: 8.4889, canton: 'ZH' },
  { id: 'zurich-höngg-wipkingen', name: 'Höngg-Wipkingen', nameDE: 'Höngg-Wipkingen', lat: 47.4049, lng: 8.5138, canton: 'ZH' },
  { id: 'zurich-affoltern-oerlikon-seebach', name: 'Affoltern-Oerlikon-Seebach', nameDE: 'Affoltern-Oerlikon-Seebach', lat: 47.4159, lng: 8.5362, canton: 'ZH' },
  { id: 'zurich-schwamendingen', name: 'Schwamendingen', nameDE: 'Schwamendingen', lat: 47.4144, lng: 8.5769, canton: 'ZH' },
];

// Basel Districts (for app interface location dropdown)  
export const BASEL_DISTRICTS: City[] = [
  { id: 'basel-grossbasel-west', name: 'Grossbasel West', nameDE: 'Grossbasel West', lat: 47.5547, lng: 7.5794, canton: 'BS' },
  { id: 'basel-grossbasel-ost', name: 'Grossbasel Ost', nameDE: 'Grossbasel Ost', lat: 47.5683, lng: 7.6036, canton: 'BS' },
  { id: 'basel-kleinbasel', name: 'Kleinbasel', nameDE: 'Kleinbasel', lat: 47.5703, lng: 7.5903, canton: 'BS' },
  { id: 'basel-riehen', name: 'Riehen', nameDE: 'Riehen', lat: 47.5828, lng: 7.6444, canton: 'BS' },
];

// Geneva Districts (for app interface location dropdown)
export const GENEVA_DISTRICTS: City[] = [
  { id: 'geneva-centre-vieille-ville', name: 'Centre-Vieille-Ville', nameDE: 'Centre-Vieille-Ville', lat: 46.2044, lng: 6.1432, canton: 'GE' },
  { id: 'geneva-plainpalais-jonction', name: 'Plainpalais-Jonction', nameDE: 'Plainpalais-Jonction', lat: 46.1986, lng: 6.1356, canton: 'GE' },
  { id: 'geneva-eaux-vives-lac', name: 'Eaux-Vives-Lac', nameDE: 'Eaux-Vives-Lac', lat: 46.2069, lng: 6.1564, canton: 'GE' },
  { id: 'geneva-paquis-nations', name: 'Pâquis-Nations', nameDE: 'Pâquis-Nations', lat: 46.2153, lng: 6.1397, canton: 'GE' },
  { id: 'geneva-champel-florissant-malagnou', name: 'Champel-Florissant-Malagnou', nameDE: 'Champel-Florissant-Malagnou', lat: 46.1942, lng: 6.1514, canton: 'GE' },
  { id: 'geneva-carouge-acacias-bachet', name: 'Carouge-Acacias-Bachet', nameDE: 'Carouge-Acacias-Bachet', lat: 46.1797, lng: 6.1394, canton: 'GE' },
  { id: 'geneva-servette-saint-jean-charmilles', name: 'Servette-Saint-Jean-Charmilles', nameDE: 'Servette-Saint-Jean-Charmilles', lat: 46.2097, lng: 6.1275, canton: 'GE' },
  { id: 'geneva-petit-saconnex-grand-pre-grand-saconnex', name: 'Petit-Saconnex-Grand-Pré-Grand-Saconnex', nameDE: 'Petit-Saconnex-Grand-Pré-Grand-Saconnex', lat: 46.2258, lng: 6.1358, canton: 'GE' },
];

// Bern Districts (for app interface location dropdown)
export const BERN_DISTRICTS: City[] = [
  { id: 'bern-innere-stadt', name: 'Innere Stadt', nameDE: 'Innere Stadt', lat: 46.9481, lng: 7.4474, canton: 'BE' },
  { id: 'bern-langgasse-felsenau', name: 'Länggasse-Felsenau', nameDE: 'Länggasse-Felsenau', lat: 46.9561, lng: 7.4361, canton: 'BE' },
  { id: 'bern-mattenhof-weissenbühl', name: 'Mattenhof-Weissenbühl', nameDE: 'Mattenhof-Weissenbühl', lat: 46.9372, lng: 7.4431, canton: 'BE' },
  { id: 'bern-kirchenfeld-schosshalde', name: 'Kirchenfeld-Schosshalde', nameDE: 'Kirchenfeld-Schosshalde', lat: 46.9381, lng: 7.4564, canton: 'BE' },
  { id: 'bern-breitenrain-lorraine', name: 'Breitenrain-Lorraine', nameDE: 'Breitenrain-Lorraine', lat: 46.9583, lng: 7.4500, canton: 'BE' },
  { id: 'bern-bumpliz-oberbottigen', name: 'Bümpliz-Oberbottigen', nameDE: 'Bümpliz-Oberbottigen', lat: 46.9350, lng: 7.4014, canton: 'BE' },
];

// Get districts for a specific major city
export function getDistrictsForCity(cityId: string): City[] {
  switch (cityId) {
    case 'zurich':
      return ZURICH_DISTRICTS;
    case 'basel':
      return BASEL_DISTRICTS;
    case 'geneva':
      return GENEVA_DISTRICTS;
    case 'bern':
      return BERN_DISTRICTS;
    default:
      return [];
  }
}

// Map specific location to main area for community display
export function getMainAreaForLocation(location: string): string {
  if (!location) return '';
  
  // Check if it's a Zürich district
  const zurichDistrict = ZURICH_DISTRICTS.find(district => 
    getCityDisplayName(district, 'de') === location || getCityDisplayName(district, 'en') === location
  );
  if (zurichDistrict) return 'zurich';
  
  // Check if it's a Basel district
  const baselDistrict = BASEL_DISTRICTS.find(district => 
    getCityDisplayName(district, 'de') === location || getCityDisplayName(district, 'en') === location
  );
  if (baselDistrict) return 'basel';
  
  // Check if it's a Geneva district
  const genevaDistrict = GENEVA_DISTRICTS.find(district => 
    getCityDisplayName(district, 'de') === location || getCityDisplayName(district, 'en') === location
  );
  if (genevaDistrict) return 'geneva';
  
  // Check if it's a Bern district
  const bernDistrict = BERN_DISTRICTS.find(district => 
    getCityDisplayName(district, 'de') === location || getCityDisplayName(district, 'en') === location
  );
  if (bernDistrict) return 'bern';
  
  // Check if it's a regular city and find its main area based on proximity
  const city = SWISS_CITIES.find(c => 
    getCityDisplayName(c, 'de') === location || getCityDisplayName(c, 'en') === location
  );
  
  if (city) {
    // FIRST: Check if it's a main city itself - this takes priority
    const mainCities = ['zurich', 'basel', 'geneva', 'bern', 'lucerne', 'st-gallen', 'lausanne', 'zug'];
    if (mainCities.includes(city.id)) {
      return city.id;
    }
    
    // THEN: For smaller cities, check if they belong to Thalwil area (within 15km of Thalwil)
    const thalwilCity = SWISS_CITIES.find(c => c.id === 'thalwil');
    if (thalwilCity) {
      const distanceToThalwil = calculateDistance(city.lat, city.lng, thalwilCity.lat, thalwilCity.lng);
      if (distanceToThalwil <= 15) return 'thalwil';
    }
    
    // Default to the city itself if no main area found
    return city.id;
  }
  
  return '';
}