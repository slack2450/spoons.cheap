export type PubTier = 'rebel' | 'national' | 'above' | 'london' | 'airport';

export type PubSummaryRef = {
  ref: string;
  name: string;
  town: string;
};

export type RoundSummary = {
  drinks: string[];
  pubs: number;
  minPrice: number;
  minPub: PubSummaryRef;
  medianPrice: number;
  maxPrice: number;
  maxPub: PubSummaryRef;
};

export type IconicDrink = {
  key: string;
  name: string;
  serving: string;
  units: number;
  pubs: number;
  minPrice: number;
  minPub: PubSummaryRef;
  medianPrice: number;
  maxPrice: number;
  maxPub: PubSummaryRef;
  spread: number;
  ratio: number;
  yoyPct: number | null;
};

export type MenuShiftDrink = {
  name: string;
  before: number;
  after: number;
};

export type SpiritCut = {
  name: string;
  before: number;
  after: number;
  pct: number;
};

export type RankedPubRow = {
  ref: string;
  name: string;
  town: string;
  index: number;
  guinness: number | null;
  carling: number | null;
  roundCost: number | null;
};

export type HikerPubRow = {
  ref: string;
  name: string;
  town: string;
  yoyPct: number;
  index: number;
};

export type WalkHack = {
  distM: number;
  walkMin: number;
  pctPricier: number;
  cheapRef: string;
  cheapName: string;
  cheapTown: string;
  cheapIndex: number;
  priceyRef: string;
  priceyName: string;
  priceyTown: string;
  priceyIndex: number;
};

export type CityRow = {
  city: string;
  pubs: number;
  medianIndex: number;
  minIndex: number;
  maxIndex: number;
  medianCarling: number | null;
  medianGuinness: number | null;
  medianRound: number | null;
  cheapestRef: string;
  dearestRef: string;
};

export type Carling5Row = {
  ref: string;
  name: string;
  town: string;
  carling: number;
  index: number;
};

export type MenuSizeRow = {
  ref: string;
  name: string;
  town: string;
  menuSize: number;
  index: number;
};

export type RarestPubRow = {
  ref: string;
  name: string;
  town: string;
  exclusives: number;
  sample: string[];
};

export type RarestDrink = {
  name: string;
  pubs: number;
  others: string[];
};

export type RareDrinkItem = {
  name: string;
  pubs: number;
};

export type NearbyPubDiff = {
  ref: string;
  name: string;
  town: string;
  distM: number;
  walkMin: number;
  pctDiff: number;
};

export type BestValueDrink = {
  name: string;
  serving?: string;
  price: number;
  units: number;
  ppu: number;
};

export type CheapestPint = {
  name: string;
  price: number;
  units: number;
};

export type BargainItem = {
  n: string;
  p: number;
};

export type PriceMoveItem = {
  n: string;
  b: number;
  a: number;
  d: number;
};

export type BestDrinkCategory = 'beer' | 'cider' | 'wine' | 'shots';

export type PubCarpet = {
  w: number;
  h: number;
  colors: string[];
  label?: string;
};

export type PubFloor = {
  w: number;
  h: number;
  colors: string[];
  material?: string;
};

export type WrappedPub = {
  ref: string;
  name: string;
  town: string;
  county: string;
  postcode: string;
  isLondon?: boolean;
  lat: number | null;
  lng: number | null;
  index: number;
  pintsIndex: number;
  rank: number;
  strictlyCheaper: number;
  strictlyPricier: number;
  tiedCount: number;
  cheaperThanPct: number;
  pricierThanPct: number;
  tier: PubTier;
  yoyPct: number | null;
  menuSize: number;
  menuRank: number;
  sub2: boolean;
  cheapestPint: CheapestPint | null;
  u2Count: number;
  u2Pints: BargainItem[];
  u3Count: number;
  u3Pints: BargainItem[];
  u4DblCount: number;
  u4Doubles: BargainItem[];
  roundCost: number | null;
  roundBefore?: number | null;
  roundDiff?: number | null;
  costMilestone?: string | null;
  priceMoves?: PriceMoveItem[];
  best: BestValueDrink | null;
  bestByCat?: Partial<Record<BestDrinkCategory, BestValueDrink>>;
  rarest?: RarestDrink | null;
  rarestList?: RareDrinkItem[];
  exclusiveCount?: number;
  drinks: Record<string, number>;
  cheaperNear?: NearbyPubDiff;
  pricierNear?: NearbyPubDiff;
  carpet?: PubCarpet;
  noCarpet?: boolean;
  noCarpetNote?: string;
  floor?: PubFloor;
};

export type WrappedMeta = {
  year: number;
  baselineWindow: string;
  currentWindow: string;
  latestDate: string;
  pubCount: number;
  matchedYoyPubCount: number;
  nationalYoyPct: number;
  sub2PubCount: number;
  peroni5Count: number;
  carling5Count: number;
  exclusiveDrinkCount?: number;
  exclusivePubCount?: number;
  carpetCount?: number;
  noCarpetCount?: number;
  tierCounts: Record<PubTier, number>;
};

export type WrappedDataset = {
  meta: WrappedMeta;
  roundSummary: RoundSummary | null;
  drinkPubCounts?: Record<string, number>;
  iconicDrinks: IconicDrink[];
  newDrinks: MenuShiftDrink[];
  goneDrinks: MenuShiftDrink[];
  spiritCuts: SpiritCut[];
  cheapestPubs: RankedPubRow[];
  dearestPubs: RankedPubRow[];
  biggestHikers: HikerPubRow[];
  walkHacks: WalkHack[];
  cities: CityRow[];
  carling5Club: Carling5Row[];
  biggestMenus: MenuSizeRow[];
  smallestMenus: MenuSizeRow[];
  rarestPubs?: RarestPubRow[];
  pubs: WrappedPub[];
};
