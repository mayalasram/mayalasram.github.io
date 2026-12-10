const street = {
  title: 'Run, Hamma, Run',
  destination: 'CAFÉ KIOSK',
  partner: 'HAMMA',
  finish: 1770,
  patrolSpeed: 92,
  timeLimit: 38,
  palette: { sky: '#D4DDD6', facade: '#C6BA9E', roof: '#707E83', accent: '#B45474' },
  obstacles: [
    [390, 19, 'crate'], [575, 24, 'cart'], [805, 20, 'cone'],
    [1015, 24, 'cart'], [1220, 18, 'crate'], [1450, 24, 'cart'], [1625, 19, 'cone']
  ]
};

const duo = {
  ...street,
  title: 'Save the Drums',
  destination: 'COURTYARD',
  partner: 'RAMBO & BORHEN',
  finish: 1990,
  patrolSpeed: 94,
  timeLimit: 42,
  palette: { sky: '#CBDCE5', facade: '#E4C7AE', roof: '#6A788A', accent: '#AD4E51' },
  obstacles: [
    [390, 19, 'crate'], [610, 22, 'cart'], [830, 18, 'cone'], [1025, 23, 'cart'],
    [1240, 20, 'crate'], [1455, 24, 'cart'], [1650, 20, 'cone'], [1840, 22, 'crate']
  ]
};

const districtVariants = {
  T01: {
    palette: { ...street.palette, sky: '#C9DCE3', facade: '#DDD1B7', accent: '#477E9B' },
    obstacles: [[370, 18, 'cone'], [560, 24, 'cart'], [795, 19, 'crate'], [1010, 21, 'cone'],
      [1240, 24, 'cart'], [1450, 19, 'crate'], [1625, 22, 'cone']]
  },
  CAR: {
    palette: { ...street.palette, sky: '#DFD9BD', facade: '#CEAA84', accent: '#935044' },
    finish: 1870,
    obstacles: [[425, 19, 'crate'], [650, 22, 'cart'], [875, 18, 'cone'], [1085, 24, 'cart'],
      [1285, 19, 'crate'], [1515, 24, 'cart'], [1725, 20, 'cone']]
  },
  GLT: { palette: duo.palette }
};

export function chaseRoute(district, kind) {
  const route = kind === 'duo' ? duo : { ...street, ...districtVariants[district] };
  return {
    ...route,
    kind,
    obstacles: route.obstacles.map(([x, height, prop]) => ({ x, height, prop })),
    tokens: route.obstacles.map(([x]) => ({ x, height: 32 }))
  };
}
