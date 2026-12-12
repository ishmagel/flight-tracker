// ICAO 3-letter callsign prefix → IATA 2-letter code
export const ICAO_TO_IATA = {
  // Australian & NZ
  QFA: 'QF', QLK: 'QF', QQK: 'QF', QNK: 'QF', QJE: 'QF', NJS: 'QF',
  VOZ: 'VA',
  JST: 'JQ',
  RXA: 'ZL', REX: 'ZL', PEL: 'ZL',
  SKP: 'QN',
  UTY: 'QQ',
  AWH: 'WP',
  NWH: 'NQ',
  TMN: 'HJ',
  ANZ: 'NZ',
  // Pacific
  FJI: 'FJ',
  ACI: 'SB',
  PAC: 'PX',
  HAL: 'HA',
  // Asian
  SIA: 'SQ',
  TGW: 'TR',
  JSA: '3K',
  CPA: 'CX',
  CRK: 'HX',
  MAS: 'MH',
  MXD: 'OD',
  AXM: 'AK',
  XAX: 'D7',
  THA: 'TG',
  HVN: 'VN',
  VJC: 'VJ',
  BAV: 'QH',
  GIA: 'GA',
  BTK: 'ID',
  PAL: 'PR',
  CEB: '5J',
  KAL: 'KE',
  AAR: 'OZ',
  TWB: 'TW',
  JAL: 'JL',
  ANA: 'NH',
  CAL: 'CI',
  EVA: 'BR',
  CCA: 'CA',
  CSN: 'CZ',
  CES: 'MU',
  CHH: 'HU',
  CXA: 'MF',
  CSC: '3U',
  CSZ: 'SZ',
  AIC: 'AI', AIL: 'AI',
  ALK: 'UL',
  // Middle East
  UAE: 'EK',
  ETD: 'EY',
  QTR: 'QR',
  SVA: 'SV',
  // European
  BAW: 'BA',
  AFR: 'AF',
  DLH: 'LH',
  KLM: 'KL',
  // Americas
  UAL: 'UA',
  DAL: 'DL',
  AAL: 'AA',
  ACA: 'AC',
  LAN: 'LA',
  LPE: 'LP',
  // Cargo
  FDX: 'FX',
  UPS: '5X',
  GTI: '5Y',
  DHK: 'D0',
};

// IATA 2-letter code → short display name
export const AIRLINE_NAMES = {
  QF: 'QANTAS',
  VA: 'VIRGIN AU',
  JQ: 'JETSTAR',
  ZL: 'REX',
  QN: 'SKYTRANS',
  QQ: 'ALLIANCE',
  HJ: 'TASMAN CRG',
  NZ: 'AIR NZ',
  FJ: 'FIJI AIRWY',
  SB: 'AIRCALIN',
  PX: 'AIR NIUGINI',
  HA: 'HAWAIIAN',
  SQ: 'SINGAPORE',
  TR: 'SCOOT',
  '3K': 'JETSTAR AS',
  CX: 'CATHAY',
  HX: 'HK AIRLINE',
  MH: 'MALAYSIA',
  OD: 'BATIK AIR',
  AK: 'AIRASIA',
  D7: 'AIRASIA X',
  TG: 'THAI AIRWY',
  VN: 'VIETNAM',
  VJ: 'VIETJET',
  QH: 'BAMBOO',
  GA: 'GARUDA',
  ID: 'BATIK ID',
  PR: 'PHILIPPINE',
  '5J': 'CEBU PAC',
  KE: 'KOREAN AIR',
  OZ: 'ASIANA',
  TW: "T'WAY AIR",
  JL: 'JAPAN AIR',
  NH: 'ANA',
  CI: 'CHINA AIR',
  BR: 'EVA AIR',
  CA: 'AIR CHINA',
  CZ: 'CHINA STH',
  MU: 'CHINA EAST',
  HU: 'HAINAN',
  MF: 'XIAMEN AIR',
  '3U': 'SICHUAN',
  SZ: 'SHENZHEN',
  AI: 'AIR INDIA',
  UL: 'SRILANKAN',
  EK: 'EMIRATES',
  EY: 'ETIHAD',
  QR: 'QATAR',
  SV: 'SAUDIA',
  BA: 'BRIT AIRWY',
  AF: 'AIR FRANCE',
  LH: 'LUFTHANSA',
  KL: 'KLM',
  UA: 'UNITED',
  DL: 'DELTA',
  AA: 'AMERICAN',
  AC: 'AIR CANADA',
  LA: 'LATAM',
  LP: 'LATAM PERU',
  FX: 'FEDEX',
  '5X': 'UPS',
  '5Y': 'ATLAS AIR',
  D0: 'DHL AIR',
};

export function getIataCode(callsign) {
  if (!callsign) return null;
  const s = callsign.trim().toUpperCase();
  return ICAO_TO_IATA[s.slice(0, 3)] ?? ICAO_TO_IATA[s.slice(0, 2)] ?? null;
}

/**
 * Resolves the best IATA 2-char airline code for a flight object:
 * 1. Mapped ICAO prefix from callsign (handles QFA7583 wet-leased by 5Y, QLK105D with blank airline_iata)
 * 2. Explicit airline_iata from FlightRadar24 (handles airlines not yet in ICAO_TO_IATA)
 * 3. Mapped airline_icao
 * 4. 2-char prefix of flight_num (e.g. QF2105 → QF, 5J40 → 5J)
 */
export function resolveAirlineIata(flight) {
  if (!flight || typeof flight !== 'object') return null;
  const fromCallsign = getIataCode(flight.callsign);
  if (fromCallsign) return fromCallsign;

  const rawIata = typeof flight.airline_iata === 'string' ? flight.airline_iata.trim().toUpperCase() : '';
  if (rawIata.length === 2) return rawIata;

  const fromIcao = getIataCode(flight.airline_icao);
  if (fromIcao) return fromIcao;

  const fn = typeof flight.flight_num === 'string' ? flight.flight_num.trim().toUpperCase() : '';
  const m = fn.match(/^([A-Z0-9]{2})\d/);
  return m ? m[1] : null;
}

/** Clean short label for fallback logo box when no airline logo image loads. */
export function getFallbackAirlineLabel(iata, callsign) {
  if (iata) return iata.toUpperCase();
  if (!callsign) return '??';
  const s = callsign.trim().toUpperCase();
  const letters = s.match(/^[A-Z]{2,3}/);
  return letters ? letters[0] : s.slice(0, 3) || '??';
}

// ICAO airport code → display city name (max 12 chars)
export const ICAO_AIRPORTS = {
  // Australia
  YMML: 'MELBOURNE',
  YBBN: 'BRISBANE',
  YPPH: 'PERTH',
  YPAD: 'ADELAIDE',
  YSCB: 'CANBERRA',
  YMHB: 'HOBART',
  YMLT: 'LAUNCESTON',
  YBCG: 'GOLD COAST',
  YBSU: 'SUNSHINE CST',
  YBNA: 'BALLINA',
  YCFS: 'COFFS HARBR',
  YPMQ: 'PORT MACQ',
  YLHI: 'LORD HOWE',
  YSDU: 'DUBBO',
  YWLM: 'NEWCASTLE',
  YARM: 'ARMIDALE',
  YMAY: 'ALBURY',
  YSWG: 'WAGGA WAGGA',
  YTMW: 'TAMWORTH',
  YHBA: 'HERVEY BAY',
  YBCS: 'CAIRNS',
  YBTL: 'TOWNSVILLE',
  YDNQ: 'TOWNSVILLE',
  YPDN: 'DARWIN',
  YAYE: 'ULURU',
  YHID: 'HORN ISLAND',
  // New Zealand
  NZAA: 'AUCKLAND',
  NZCH: 'CHRISTCHURCH',
  NZWN: 'WELLINGTON',
  NZQN: 'QUEENSTOWN',
  // Pacific
  NFFN: 'FIJI',
  NWWW: 'NOUMEA',
  NVVV: 'VANUATU',
  AYPY: 'PORT MORESBY',
  AGGH: 'HONIARA',
  PHNL: 'HONOLULU',
  // Asia – South East
  WSSS: 'SINGAPORE',
  WMKK: 'KUALA LUMPUR',
  VTBS: 'BANGKOK',
  VVTS: 'HO CHI MINH',
  VVNB: 'HANOI',
  RPLL: 'MANILA',
  WADD: 'BALI',
  WIII: 'JAKARTA',
  // Asia – North East
  VHHH: 'HONG KONG',
  RJTT: 'TOKYO',
  RJAA: 'TOKYO NARITA',
  RKSI: 'SEOUL',
  RCTP: 'TAIPEI',
  ZBAA: 'BEIJING',
  ZSPD: 'SHANGHAI',
  ZGGG: 'GUANGZHOU',
  ZUCK: 'CHONGQING',
  ZUUU: 'CHENGDU',
  ZSAM: 'XIAMEN',
  ZLXY: "XI'AN",
  ZUGY: 'GUIYANG',
  ZSHC: 'HANGZHOU',
  // Asia – South
  VIDP: 'DELHI',
  VABB: 'MUMBAI',
  VOMM: 'CHENNAI',
  VOBL: 'BENGALURU',
  VECC: 'KOLKATA',
  VCBI: 'COLOMBO',
  // Middle East
  OMDB: 'DUBAI',
  OMAA: 'ABU DHABI',
  OTHH: 'DOHA',
  OEJN: 'JEDDAH',
  OERK: 'RIYADH',
  OIMM: 'MASHHAD',
  // Africa
  FAOR: 'JOHANNESBURG',
  FACT: 'CAPE TOWN',
  HECA: 'CAIRO',
  // Europe
  EGLL: 'LONDON',
  EGKK: 'LONDON GATW',
  EHAM: 'AMSTERDAM',
  EDDM: 'MUNICH',
  EDDF: 'FRANKFURT',
  LFPG: 'PARIS',
  LIRF: 'ROME',
  LEMD: 'MADRID',
  LEBL: 'BARCELONA',
  LSZH: 'ZURICH',
  LOWW: 'VIENNA',
  LKPR: 'PRAGUE',
  EPWA: 'WARSAW',
  UUEE: 'MOSCOW',
  // North America
  KLAX: 'LOS ANGELES',
  KJFK: 'NEW YORK',
  KSFO: 'SAN FRAN',
  KORD: 'CHICAGO',
  KDFW: 'DALLAS',
  KIAH: 'HOUSTON',
  CYVR: 'VANCOUVER',
  CYYZ: 'TORONTO',
  // South America
  SCEL: 'SANTIAGO',
  SBGR: 'SAO PAULO',
  SAEZ: 'BUENOS AIRES',
};

export function getAirportCity(icao) {
  if (!icao) return null;
  return ICAO_AIRPORTS[icao.toUpperCase()] ?? null;
}
