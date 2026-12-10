// Distances are compressed for walking. The route follows real landmarks;
// club and studio entrances belong to the games' fictional city.
export const cityRoutes = {
  tunis: {
    places: {
      T08: 130, GLT: 470, KRM: 785, CAR: 1150, SBS: 1490, LMS: 1810, T01: 2220
    },
    sections: [
      { x: 0, name: 'L’Aouina · inland road', terrain: 'road' },
      { x: 310, name: 'La Goulette · port and canal', terrain: 'port' },
      { x: 630, name: 'Le Kram · coastal railway', terrain: 'rail' },
      { x: 970, name: 'Carthage · archaeological park', terrain: 'ruins' },
      { x: 1330, name: 'Sidi Bou Saïd · hillside', terrain: 'hill' },
      { x: 1660, name: 'La Marsa · promenade', terrain: 'coast' },
      { x: 2010, name: 'Gammarth · dunes and pines', terrain: 'pines' }
    ]
  },
  belgrade: {
    places: {
      gardos: 118, zemun: 355, cukarica: 1175, trg: 1620, dimm: 1830, drugstore: 2110, 'studio-reception': 2410
    },
    sections: [
      { x: 0, name: 'Gardoš · hill above Zemun', terrain: 'tower' },
      { x: 240, name: 'Zemun · Danube quay', terrain: 'quay' },
      { x: 555, name: 'New Belgrade · blocks on the west bank', terrain: 'blocks' },
      { x: 805, name: 'Sava · cross to the east bank', terrain: 'bridge' },
      { x: 1045, name: 'Čukarica · Ada Ciganlija', terrain: 'park' },
      { x: 1350, name: 'Savamala · climb to the old centre', terrain: 'slope' },
      { x: 1510, name: 'Trg Republike · city square', terrain: 'square' },
      { x: 1745, name: 'Club district · Dimm', terrain: 'club' },
      { x: 2000, name: 'Palilula · industrial courtyards', terrain: 'industry' },
      { x: 2270, name: 'Film studio · game location', terrain: 'studio' }
    ]
  }
};
