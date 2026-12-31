import type { FictionalCompany } from '../types/market';

/**
 * Completely invented fictional companies for the TRADE-O-PHOBIA learning economy.
 * All names, internal simulation codes (SYN-*), and values are 100% synthetic.
 * None represent real listed entities or real-world securities.
 */
export const INITIAL_COMPANIES: FictionalCompany[] = [
  {
    id: 'co-kestrel-photon',
    simCode: 'SYN-KPL',
    name: 'Kestrel Photon Labs',
    industry: 'Technology',
    tagline: 'Optical computing modules for fictional regional data hubs',
    description:
      'An invented hardware laboratory designing low-heat optical processors used by simulated cloud libraries and city sensor grids. Its valuation tends to swing sharply around research milestones and component shortages.',
    foundedYear: 2018,
    headquartersRegion: 'Northport District (Fictional)',
    baselineValue: 185,
    simulatedUnitsOutstanding: 14000000,
    volatilityLevel: 'High',
    educationalNote:
      'High-growth technology businesses often react strongly to changes in expectations. Even a small shift in projected demand can produce larger swings than in steady-demand industries.',
    valueDrivers: [
      'Adoption rate of optical rack upgrades by municipal hubs',
      'Availability of specialized glass wafers in the fictional supply chain',
      'Research spending versus short-term operating surplus',
    ],
    factors: {
      growth: 0.008,
      volatility: 0.055,
      businessPerformance: 1.04,
      demand: 1.08,
      eventModifier: 0,
    },
    currentValue: 185,
    history: [],
  },
  {
    id: 'co-sable-loom',
    simCode: 'SYN-SLD',
    name: 'Sable Loom Digital',
    industry: 'Technology',
    tagline: 'Workflow planning software for small fictional cooperatives',
    description:
      'A fictional subscription software studio serving local workshops, libraries, and studios with simple inventory and scheduling notebooks. Recurring demand keeps its movements steadier than hardware peers.',
    foundedYear: 2015,
    headquartersRegion: 'Canal Quarter (Fictional)',
    baselineValue: 124,
    simulatedUnitsOutstanding: 11000000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Businesses with steady recurring users often experience smoother simulated cycles, though increased competition can still pressure their growth rate.',
    valueDrivers: [
      'Monthly renewal stability across cooperative subscribers',
      'New competing software entrants in the fictional market',
      'Cost of maintaining regional server clusters',
    ],
    factors: {
      growth: 0.005,
      volatility: 0.032,
      businessPerformance: 1.02,
      demand: 1.03,
      eventModifier: 0,
    },
    currentValue: 124,
    history: [],
  },
  {
    id: 'co-helion-drift',
    simCode: 'SYN-HDG',
    name: 'Solenne Tidal Grid',
    industry: 'Energy',
    tagline: 'Coastal tidal turbines and municipal battery storage banks',
    description:
      'An invented coastal energy operator converting steady tidal currents into stored power for island townships. Output depends heavily on seasonal weather and long-term grid maintenance.',
    foundedYear: 2012,
    headquartersRegion: 'Oakhaven Bay (Fictional)',
    baselineValue: 96,
    simulatedUnitsOutstanding: 22000000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Energy companies often balance steady household demand against large upfront maintenance costs and shifting weather or fuel conditions.',
    valueDrivers: [
      'Seasonal turbine output and storage efficiency',
      'Long-term municipal energy usage agreements',
      'Steel and mooring cable repair expenses',
    ],
    factors: {
      growth: 0.003,
      volatility: 0.028,
      businessPerformance: 1.0,
      demand: 1.01,
      eventModifier: 0,
    },
    currentValue: 96,
    history: [],
  },
  {
    id: 'co-bramble-wind',
    simCode: 'SYN-BWR',
    name: 'Vaelor Wind Collective',
    industry: 'Energy',
    tagline: 'High-ridge modular wind arrays serving inland towns',
    description:
      'A fictional inland wind-energy builder deploying lightweight folding turbines in mountain passes. Expansion projects boost potential demand but expose the firm to turbine shipping delays.',
    foundedYear: 2019,
    headquartersRegion: 'Greyridge Plateau (Fictional)',
    baselineValue: 74,
    simulatedUnitsOutstanding: 18500000,
    volatilityLevel: 'High',
    educationalNote:
      'Expanding into new regions creates uncertainty: successful installations lift perceived value, while delays can weigh on sentiment quickly.',
    valueDrivers: [
      'On-time delivery of modular blade assemblies',
      'Regional electricity demand during summer peaks',
      'Financing terms for new ridge construction',
    ],
    factors: {
      growth: 0.006,
      volatility: 0.048,
      businessPerformance: 0.98,
      demand: 1.05,
      eventModifier: 0,
    },
    currentValue: 74,
    history: [],
  },
  {
    id: 'co-marrow-rail',
    simCode: 'SYN-MRL',
    name: 'Cinderline Light Rail',
    industry: 'Mobility',
    tagline: 'Compact electric commuter pods and regional shuttle loops',
    description:
      'A fictional transit builder operating quiet elevated rail loops connecting residential belts with industrial parks. Ridership closely tracks overall economic activity and fuel prices.',
    foundedYear: 2014,
    headquartersRegion: 'Central Valley Ring (Fictional)',
    baselineValue: 112,
    simulatedUnitsOutstanding: 15000000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Mobility companies are often cyclical: when simulated economic activity rises, commuter and freight volumes climb alongside it.',
    valueDrivers: [
      'Daily passenger occupancy across loop stations',
      'Battery pack replacement cycle costs',
      'City permits for extending outer-ring stops',
    ],
    factors: {
      growth: 0.004,
      volatility: 0.036,
      businessPerformance: 1.01,
      demand: 0.99,
      eventModifier: 0,
    },
    currentValue: 112,
    history: [],
  },
  {
    id: 'co-velox-freight',
    simCode: 'SYN-VFR',
    name: 'Alderfin Cargo Craft',
    industry: 'Mobility',
    tagline: 'Autonomous river barges moving regional grain and timber',
    description:
      'An invented water-freight company linking inland farms to coastal depots with low-draft automated vessels. Low port congestion lifts margins, while low water levels slow deliveries.',
    foundedYear: 2017,
    headquartersRegion: 'Riverbend Lock (Fictional)',
    baselineValue: 68,
    simulatedUnitsOutstanding: 12000000,
    volatilityLevel: 'High',
    educationalNote:
      'Logistics firms act as an early mirror of supply chains. Delays in docks or waterways affect both freight firms and the manufacturers that rely on them.',
    valueDrivers: [
      'River channel depth and seasonal transit speed',
      'Cargo booking volume from farms and factories',
      'Automated navigation sensor upkeep',
    ],
    factors: {
      growth: 0.003,
      volatility: 0.05,
      businessPerformance: 0.97,
      demand: 1.02,
      eventModifier: 0,
    },
    currentValue: 68,
    history: [],
  },
  {
    id: 'co-linden-bio',
    simCode: 'SYN-LBD',
    name: 'Lindenfield Diagnostics',
    industry: 'Healthcare',
    tagline: 'Point-of-care screening kits for fictional community clinics',
    description:
      'A fictional medical toolmaker producing reusable benchtop screening readers for neighborhood clinics. Demand remains relatively resilient even during broader simulated downturns.',
    foundedYear: 2011,
    headquartersRegion: 'Meadowbrook Campus (Fictional)',
    baselineValue: 158,
    simulatedUnitsOutstanding: 16000000,
    volatilityLevel: 'Low',
    educationalNote:
      'Essential healthcare services often display lower volatility during broad downturns, though quality recalls or regulatory delays can still affect individual firms.',
    valueDrivers: [
      'Clinic adoption of reusable cartridge readers',
      'Manufacturing quality pass rates during audits',
      'Public health funding cycles across fictional districts',
    ],
    factors: {
      growth: 0.004,
      volatility: 0.022,
      businessPerformance: 1.05,
      demand: 1.02,
      eventModifier: 0,
    },
    currentValue: 158,
    history: [],
  },
  {
    id: 'co-tamsin-care',
    simCode: 'SYN-TCR',
    name: 'Quarryside Care Works',
    industry: 'Healthcare',
    tagline: 'Wearable mobility braces and home rehabilitation aids',
    description:
      'An invented ergonomics company crafting lightweight supportive braces for aging residents and injured craftspeople. New product approvals tend to drive sharp single-round adjustments.',
    foundedYear: 2020,
    headquartersRegion: 'Westgate Terrace (Fictional)',
    baselineValue: 82,
    simulatedUnitsOutstanding: 9000000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Smaller specialized firms can change value noticeably from a single product launch, recall, or partnership announcement.',
    valueDrivers: [
      'Clinical review milestones for next-gen support joints',
      'Raw polymer and aluminum pricing',
      'Hospital physiotherapy ordering schedules',
    ],
    factors: {
      growth: 0.005,
      volatility: 0.039,
      businessPerformance: 1.0,
      demand: 1.0,
      eventModifier: 0,
    },
    currentValue: 82,
    history: [],
  },
  {
    id: 'co-merrin-pantry',
    simCode: 'SYN-MPR',
    name: 'Merrin Pantry Goods',
    industry: 'Consumer Goods',
    tagline: 'Everyday dry staples, teas, and refillable household jars',
    description:
      'A fictional pantry brand stocking neighborhood grocers with low-packaging foods and soaps. Because households buy staples steadily, its simulated movement tends to be calm.',
    foundedYear: 2006,
    headquartersRegion: 'Market Square East (Fictional)',
    baselineValue: 64,
    simulatedUnitsOutstanding: 28000000,
    volatilityLevel: 'Low',
    educationalNote:
      'Everyday consumer staples tend to fluctuate less than discretionary products, though rising ingredient or transport costs can gradually squeeze profitability.',
    valueDrivers: [
      'Household grocery spending patterns',
      'Wholesale grain and glass-jar input prices',
      'Store shelf distribution across outer towns',
    ],
    factors: {
      growth: 0.002,
      volatility: 0.019,
      businessPerformance: 1.03,
      demand: 1.0,
      eventModifier: 0,
    },
    currentValue: 64,
    history: [],
  },
  {
    id: 'co-pelagic-craft',
    simCode: 'SYN-PLF',
    name: 'Ochre & Thread Studio',
    industry: 'Manufacturing',
    tagline: 'Modular ceramic tiles and precision architectural fasteners',
    description:
      'A fictional industrial fabrication firm supplying builders with kiln-fired facade tiles and steel joinery. Heavy machinery uptime and raw material access strongly shape its quarterly output.',
    foundedYear: 2009,
    headquartersRegion: 'Kiln District (Fictional)',
    baselineValue: 89,
    simulatedUnitsOutstanding: 17500000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Manufacturing firms sit in the middle of the supply chain: a bottleneck in raw materials or factory equipment can delay deliveries and lower simulated valuations.',
    valueDrivers: [
      'Kiln energy efficiency and uptime consistency',
      'Lead times for mineral glaze and alloy inputs',
      'Commercial construction orders across districts',
    ],
    factors: {
      growth: 0.003,
      volatility: 0.037,
      businessPerformance: 0.99,
      demand: 1.01,
      eventModifier: 0,
    },
    currentValue: 89,
    history: [],
  },
  {
    id: 'co-verbena-grow',
    simCode: 'SYN-VGC',
    name: 'Verdant Glasshouse Co.',
    industry: 'Agriculture',
    tagline: 'Climate-controlled vertical farms supplying leafy greens',
    description:
      'An invented urban agriculture network growing herbs, berries, and greens indoors under tuned LED arrays. Lower energy costs boost output, while cold snaps raise heating expenses.',
    foundedYear: 2016,
    headquartersRegion: 'Sunridge Flats (Fictional)',
    baselineValue: 54,
    simulatedUnitsOutstanding: 19000000,
    volatilityLevel: 'Moderate',
    educationalNote:
      'Agriculture combines essential food demand with unpredictable external forces like weather, soil health, and power prices.',
    valueDrivers: [
      'Harvest yield per square meter of indoor rack',
      'Regional electricity tariffs for lighting and climate',
      'Fresh-produce demand from urban grocers',
    ],
    factors: {
      growth: 0.003,
      volatility: 0.034,
      businessPerformance: 1.01,
      demand: 1.04,
      eventModifier: 0,
    },
    currentValue: 54,
    history: [],
  },
  {
    id: 'co-stonebridge-civic',
    simCode: 'SYN-SBC',
    name: 'Trellis Civic Works',
    industry: 'Infrastructure',
    tagline: 'Bridge retrofits, water filtration plants, and smart culverts',
    description:
      'A fictional civil engineering contractor maintaining municipal water mains and pedestrian bridges. Long-duration contracts soften short-term swings, keeping volatility low.',
    foundedYear: 2004,
    headquartersRegion: 'Harbor Terrace (Fictional)',
    baselineValue: 138,
    simulatedUnitsOutstanding: 24000000,
    volatilityLevel: 'Low',
    educationalNote:
      'Infrastructure builders often operate on multi-year contracts, which slows dramatic upside spikes while offering steadier resilience in uncertain rounds.',
    valueDrivers: [
      'Completion pace of municipal water upgrade tenders',
      'Cement, timber, and structural steel costs',
      'Long-term civic maintenance budgets',
    ],
    factors: {
      growth: 0.0025,
      volatility: 0.02,
      businessPerformance: 1.02,
      demand: 1.0,
      eventModifier: 0,
    },
    currentValue: 138,
    history: [],
  },
];

export const ALL_INDUSTRIES = [
  'Technology',
  'Energy',
  'Mobility',
  'Healthcare',
  'Consumer Goods',
  'Manufacturing',
  'Agriculture',
  'Infrastructure',
] as const;

export function cloneInitialCompanies(): FictionalCompany[] {
  return INITIAL_COMPANIES.map((company) => ({
    ...company,
    valueDrivers: [...company.valueDrivers],
    factors: { ...company.factors },
    history: [],
  }));
}
