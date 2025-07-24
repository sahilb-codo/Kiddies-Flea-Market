// Test the new district system for Zürich
const cities = [
  { id: 'zurich', name: 'Zurich', nameDE: 'Zürich', lat: 47.3769, lng: 8.5417, canton: 'ZH' },
  { id: 'zurich-altstadt', name: 'Zurich Altstadt', nameDE: 'Zürich Altstadt', lat: 47.3708, lng: 8.5422, canton: 'ZH' },  
  { id: 'zurich-enge', name: 'Zurich Enge', nameDE: 'Zürich Enge', lat: 47.3594, lng: 8.5311, canton: 'ZH' },
  { id: 'zurich-wollishofen', name: 'Zurich Wollishofen', nameDE: 'Zürich Wollishofen', lat: 47.3450, lng: 8.5281, canton: 'ZH' },
  { id: 'zurich-seefeld', name: 'Zurich Seefeld', nameDE: 'Zürich Seefeld', lat: 47.3583, lng: 8.5578, canton: 'ZH' },
  { id: 'thalwil', name: 'Thalwil', nameDE: 'Thalwil', lat: 47.2906, lng: 8.5639, canton: 'ZH' },
];

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;  
}

function getCitiesWithinRadius(primaryCityId, radiusKm = 5) {
  const primaryCity = cities.find(city => city.id === primaryCityId);
  if (!primaryCity) return [];

  const citiesInRadius = cities.filter(city => {
    if (city.id === primaryCityId) return true;
    const distance = calculateDistance(primaryCity.lat, primaryCity.lng, city.lat, city.lng);
    return distance <= radiusKm;
  });

  return citiesInRadius.sort((a, b) => {
    if (a.id === primaryCityId) return -1;
    if (b.id === primaryCityId) return 1;
    const distA = calculateDistance(primaryCity.lat, primaryCity.lng, a.lat, a.lng);
    const distB = calculateDistance(primaryCity.lat, primaryCity.lng, b.lat, b.lng);
    return distA - distB;
  });
}

console.log('🏙️ DISTRICT SYSTEM TEST - ZÜRICH FOCUSED!');
console.log('========================================');

const testCities = ['zurich-enge', 'zurich-wollishofen', 'thalwil'];

testCities.forEach(cityId => {
  const citiesInRadius = getCitiesWithinRadius(cityId, 5);
  const primaryCity = cities.find(c => c.id === cityId);
  
  console.log(`\n📍 ${primaryCity.nameDE.toUpperCase()} (5km radius):`);
  console.log(`User sees items from ${citiesInRadius.length} locations:`);
  
  citiesInRadius.forEach((city, i) => {
    const distance = city.id === cityId ? 0 : calculateDistance(primaryCity.lat, primaryCity.lng, city.lat, city.lng);
    const icon = city.id === cityId ? '🎯' : '📍';
    console.log(`${icon} ${city.nameDE} ${distance > 0 ? `(${distance.toFixed(1)}km)` : '(center)'}`);
  });
});

console.log('\n✨ Benefits of district system:');
console.log('• More precise location targeting within major cities');  
console.log('• Users can specify exact neighborhoods (Enge, Wollishofen, etc.)');
console.log('• Better matches for hyperlocal transactions');
console.log('• Maintains 5km radius logic for cross-district coverage');