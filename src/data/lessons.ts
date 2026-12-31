import type { LearningTopic } from '../types/market';

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'lesson-what-is-market',
    order: 1,
    title: 'What Is a Market?',
    readTime: '3 min',
    summary: 'How buyers, sellers, and changing information continuously set values.',
    body: [
      'A market is simply a structured place where people who want something meet people willing to offer it. Instead of one fixed price printed on a tag, value emerges from ongoing agreement between buyers and sellers.',
      'In TRADE-O-PHOBIA, the entire market is fictional. Every company, industry, and unit value is invented so you can watch how opinions shift when new information arrives—without risking real money.',
      'Prices change because different participants weigh the same facts differently. One participant might focus on a factory delay, while another focuses on steady demand two rounds ahead.',
    ],
    keyTakeaways: [
      'Values emerge from the balance between willing buyers and willing sellers.',
      'Markets continuously re-price as new information appears.',
      'Disagreement about the future is normal in any economy.',
    ],
    neutralExample:
      'When two fictional buyers compete for the same limited units of Kestrel Photon Labs, the agreed unit value rises—even before any factory expands.',
    quiz: [
      {
        id: 'q-mkt-1',
        prompt: 'What primarily moves a fictional company’s value inside a market?',
        options: [
          'A fixed annual decree that never changes',
          'Ongoing balance between buyer demand, seller supply, and new information',
          'Only the number of letters in its name',
        ],
        correctIndex: 1,
        explanation:
          'Markets adjust values continuously as supply, demand, and interpretations of new information change.',
      },
    ],
  },
  {
    id: 'lesson-supply-demand',
    order: 2,
    title: 'Supply and Demand',
    readTime: '4 min',
    summary: 'Explore interactively how scarcity and demand shift equilibrium value.',
    body: [
      'Demand reflects how strongly participants want a good or unit at a given price. Supply reflects how much is available to meet that interest.',
      'When demand rises while supply stays fixed, buyers compete and the simulated value tends to move higher. When supply expands rapidly or demand cools, value tends to drift lower until buyers and sellers reach a new balance.',
      'Use the interactive balance tool below to shift fictional demand and supply and see how the equilibrium point moves.',
    ],
    keyTakeaways: [
      'Rising demand with limited supply pushes equilibrium value upward.',
      'Surplus supply with falling demand pushes equilibrium value downward.',
      'Equilibrium is temporary—new events constantly nudge either side.',
    ],
    neutralExample:
      'When a fictional wafer shortage cuts supply while data-hub demand stays strong, optical hardware values experience upward cost pressure and uncertainty.',
    demoType: 'supply-demand',
    quiz: [
      {
        id: 'q-sd-1',
        prompt: 'If demand rises strongly while available supply falls, what typically happens to equilibrium value?',
        options: [
          'It tends to move upward',
          'It always drops to zero',
          'It stays permanently frozen',
        ],
        correctIndex: 0,
        explanation:
          'More buyers competing for fewer available units typically lifts the equilibrium price until supply and demand rebalance.',
      },
    ],
  },
  {
    id: 'lesson-company-valuation',
    order: 3,
    title: 'What Is a Company Valuation?',
    readTime: '3 min',
    summary: 'Why a unit value alone does not tell the whole size story.',
    body: [
      'A company’s simulated unit value shows the price of a single virtual unit—not the size of the whole business. Total simulated valuation multiplies unit value by the total simulated units outstanding.',
      'That means a fictional company trading at 64 SIM CREDITS per unit with many units can be larger overall than a company trading at 185 SIM CREDITS with fewer units.',
      'Understanding business performance, demand, and sustainability matters more than looking at whether a single unit number looks “high” or “low.”',
    ],
    keyTakeaways: [
      'Total valuation equals unit value multiplied by total units outstanding.',
      'A lower unit value does not automatically mean a smaller or cheaper business.',
      'Context—performance, demand, and industry—explains value far better than price alone.',
    ],
    neutralExample:
      'In this simulation, Merrin Pantry Goods has a lower unit value than Kestrel Photon Labs, yet more total units outstanding.',
    quiz: [
      {
        id: 'q-val-1',
        prompt: 'How is total simulated company valuation calculated in this game?',
        options: [
          'Unit value plus the founding year',
          'Unit value multiplied by total simulated units outstanding',
          'Only the change from the previous round',
        ],
        correctIndex: 1,
        explanation:
          'Valuation measures the whole company by multiplying the single unit value by the total number of simulated units.',
      },
    ],
  },
  {
    id: 'lesson-why-prices-move',
    order: 4,
    title: 'What Causes Values to Move?',
    readTime: '4 min',
    summary: 'Separating baseline drift, business performance, demand, and headline events.',
    body: [
      'Values rarely move for just one reason. In our synthetic engine, each round combines five transparent layers: baseline growth, ordinary volatility, business performance, customer demand, and simulated event modifiers.',
      'Sometimes a positive event occurs during a calm period and lifts a company cleanly. Other times a supply delay overlaps with shifting demand, creating mixed signals.',
      'Learning to ask “what changed?” before reacting helps replace guesswork with structured observation.',
    ],
    keyTakeaways: [
      'Price movement combines company fundamentals, demand, events, and normal noise.',
      'Headline events explain large moves, while small moves often reflect routine volatility.',
      'Two companies in the same sector can react differently to identical news.',
    ],
    neutralExample:
      'Check any company detail page to inspect its live performance, demand, and active event modifiers.',
    quiz: [
      {
        id: 'q-move-1',
        prompt: 'Why might two fictional companies in the same industry move differently in the same round?',
        options: [
          'They have different volatility, performance, demand, and company-specific events',
          'Simulation charts ignore company details completely',
          'Every company in an industry is legally forced to move together',
        ],
        correctIndex: 0,
        explanation:
          'Industry trends influence peers, but each company has its own operational health, demand, volatility, and specific events.',
      },
    ],
  },
  {
    id: 'lesson-diversification',
    order: 5,
    title: 'What Is Diversification?',
    readTime: '4 min',
    summary: 'Compare concentrated versus broadly spread fictional allocations.',
    body: [
      'Diversification means spreading allocations across different fictional companies and industries instead of placing everything into one corner of the economy.',
      'When unrelated industries respond differently to events—for example, a manufacturing delay happening alongside steady healthcare demand—a broadly spread portfolio often experiences smoother swings.',
      'Diversification does not remove every loss, especially during broad market downturns, and it can soften rapid gains when one sector surges. It is a trade-off between concentration and stability.',
    ],
    keyTakeaways: [
      'Spreading across unrelated industries reduces dependence on any single event.',
      'Concentration increases both potential upswings and potential drawdowns.',
      'Diversification helps manage specific shocks, not every market-wide decline.',
    ],
    neutralExample:
      'Try the interactive allocation comparison below to see how a 100% single-sector mix behaves versus a balanced multi-sector mix under identical events.',
    demoType: 'diversification',
    quiz: [
      {
        id: 'q-div-1',
        prompt: 'What is the main limitation of diversification?',
        options: [
          'It cannot guarantee against broad downturns that affect many industries together',
          'It permanently prevents any company value from rising',
          'It only works inside a single fictional company',
        ],
        correctIndex: 0,
        explanation:
          'Diversification cushions single-company and single-industry shocks, though market-wide cycles still influence diversified portfolios.',
      },
    ],
  },
  {
    id: 'lesson-volatility',
    order: 6,
    title: 'What Is Volatility?',
    readTime: '3 min',
    summary: 'Measuring how widely and quickly simulated values swing around their path.',
    body: [
      'Volatility describes the size and frequency of ups and downs—not simply whether a value ends higher or lower. Two companies can start and finish at the same point while taking very different paths.',
      'High-volatility fictional businesses (like Kestrel Photon Labs) experience wider round-to-round swings. Low-volatility businesses (like Merrin Pantry Goods) move within narrower bands.',
      'Understanding volatility helps learners prepare mentally for normal fluctuations instead of mistaking every dip for a permanent collapse.',
    ],
    keyTakeaways: [
      'Volatility measures fluctuation width, not just final direction.',
      'Higher volatility brings larger swings both up and down.',
      'Comparing paths reveals risk that a final return number hides.',
    ],
    neutralExample:
      'Compare the smooth line of a low-volatility consumer staple against the jagged path of a high-volatility hardware lab below.',
    demoType: 'volatility-compare',
    quiz: [
      {
        id: 'q-vol-1',
        prompt: 'If Company A and Company B both gain 10% over a month, which is more volatile?',
        options: [
          'The one that swung widely between -15% and +20% along the way',
          'The one that rose smoothly by roughly 1% each step',
          'They have identical volatility solely because the final total matches',
        ],
        correctIndex: 0,
        explanation:
          'Volatility captures how sharply values fluctuate during the journey, not only the ending number.',
      },
    ],
  },
  {
    id: 'lesson-risk',
    order: 7,
    title: 'What Is Risk and Uncertainty?',
    readTime: '3 min',
    summary: 'Why outcomes are uncertain and how trade-offs shape decisions.',
    body: [
      'In market learning, risk means actual outcomes can turn out meaningfully different from what you expected—including finishing lower than your starting point.',
      'Uncertainty arises because no one knows every future event in advance. Even well-researched fictional companies face surprise recalls, weather shifts, or new competitors.',
      'Focusing on understanding trade-offs—not chasing guaranteed outcomes—is the core habit of financial literacy.',
    ],
    keyTakeaways: [
      'Risk is the possibility of outcomes differing from expectations, including loss.',
      'Unpredictable events make certainty impossible in any open market.',
      'Higher potential reward generally comes paired with greater uncertainty.',
    ],
    neutralExample:
      'A fictional portfolio holding unallocated SIM CREDITS carries lower fluctuation risk during downturns, while holding volatile assets carries wider swings.',
    quiz: [
      {
        id: 'q-risk-1',
        prompt: 'Which statement best describes risk in a market simulation?',
        options: [
          'The chance that actual outcomes turn out differently than expected',
          'A guarantee that every decline recovers immediately next round',
          'Something that only happens in fictional scenarios',
        ],
        correctIndex: 0,
        explanation:
          'Risk reflects uncertainty—the gap between what participants hope will happen and what actually unfolds.',
      },
    ],
  },
  {
    id: 'lesson-portfolio',
    order: 8,
    title: 'What Is a Portfolio?',
    readTime: '3 min',
    summary: 'Viewing virtual credits and allocations together as one connected system.',
    body: [
      'A portfolio is the full collection of holdings and unallocated virtual balance considered together. Instead of judging one asset in isolation, a portfolio asks how all pieces interact.',
      'In TRADE-O-PHOBIA, your virtual portfolio combines your unallocated SIM CREDITS with the current simulated value of every fictional unit you hold.',
      'Tracking industry allocation shows whether your simulated outcome mostly depends on one theme or reflects a broader blend.',
    ],
    keyTakeaways: [
      'A portfolio includes both allocated units and remaining unallocated balance.',
      'Evaluating industry shares reveals hidden concentration.',
      'Adding or reducing units shifts overall risk characteristics.',
    ],
    neutralExample:
      'If 65% of your allocated units sit in Technology, even a small Technology setback can move your entire fictional portfolio noticeably.',
    quiz: [
      {
        id: 'q-pf-1',
        prompt: 'What counts toward your total simulated portfolio value?',
        options: [
          'Only the single largest company you hold',
          'Remaining unallocated SIM CREDITS plus the current simulated value of all units held',
          'The number of badges unlocked',
        ],
        correctIndex: 1,
        explanation:
          'Total portfolio value sums unallocated balance and the current simulated value of every holding.',
      },
    ],
  },
  {
    id: 'lesson-market-cycle',
    order: 9,
    title: 'What Is a Market Cycle?',
    readTime: '4 min',
    summary: 'Explore the recurring rhythm of expansion, peak, slowdown, and recovery.',
    body: [
      'Markets rarely climb in a straight line or fall endlessly. They move through repeating, uneven phases: expansion, peak, slowdown/downturn, and gradual recovery.',
      'Each phase can last a different amount of time, and exact turning points are only unmistakable in hindsight.',
      'Explore the interactive phase guide below to see how demand, sentiment, and volatility shift across a fictional cycle.',
    ],
    keyTakeaways: [
      'Cycles alternate between periods of optimism and caution.',
      'Turning points are hard to time accurately in the moment.',
      'Short-term moves look very different when viewed across a full cycle.',
    ],
    neutralExample:
      'Scenarios 3 and 4 let you experience a simulated downturn followed by a gradual, uneven recovery.',
    demoType: 'market-cycle',
    quiz: [
      {
        id: 'q-cyc-1',
        prompt: 'When are market-cycle turning points easiest to identify accurately?',
        options: [
          'Before they begin, with certainty',
          'Only in hindsight, after the new phase is already underway',
          'Exactly on round 3 of every year',
        ],
        correctIndex: 1,
        explanation:
          'Because short-term swings look noisy in the moment, exact peaks and troughs are usually only clear afterward.',
      },
    ],
  },
  {
    id: 'lesson-past-performance',
    order: 10,
    title: 'Why Past Performance Is Not a Guarantee',
    readTime: '3 min',
    summary: 'Learning why previous winners can slow down—and past laggards can adapt.',
    body: [
      'Seeing a rising chart often creates the urge to assume the same slope will continue forever. Yet conditions change: new competitors enter, costs rise, preferences shift, and supply chains tighten.',
      'In the same way, a simulation run that performed well in one scenario does not predict how future scenarios—or real-world economies—will behave.',
      'Use history to understand how a company behaves under pressure, not as a promise of what happens next.',
    ],
    keyTakeaways: [
      'Yesterday’s trend can change whenever demand, costs, or competition shift.',
      'Simulation results are purely educational and never predict real-world outcomes.',
      'Always evaluate current drivers and uncertainty alongside history.',
    ],
    neutralExample:
      'A fictional company that gained strongly in Scenario 1 (The Growing Industry) may face sharp pullbacks during Scenario 3 (The Market Downturn).',
    quiz: [
      {
        id: 'q-past-1',
        prompt: 'What does a strong simulated gain in one round mean for future rounds?',
        options: [
          'It guarantees the same gain will repeat next round',
          'It records past movement only and does not guarantee future results',
          'It proves the company can never lose value',
        ],
        correctIndex: 1,
        explanation:
          'Past movement reflects past conditions. Changing events and cycles mean future outcomes remain uncertain.',
      },
    ],
  },
];
