// campaign.js — the road of five duels. Each rival is a personality the
// intent planner (opponent-ai.js) reads, a themed deck, and a line of
// table talk. The last desk belongs to the Ledger King himself.

export const CAMPAIGN = [
  {
    name: 'BRAMBLE IMP', title: 'Keeper of the First Hedge', suit: 'thorn', life: 16,
    personality: 'aggressive', portrait: 'imp',
    taunt: '"Sign here. Bleed there. Mind the thorns!"',
    deck: ['briar-scout', 'briar-scout', 'briar-scout', 'hedge-knight', 'hedge-knight',
           'cinder-imp', 'cinder-imp', 'root-tithe', 'sap-siphon', 'ford-sprite',
           'ash-duelist', 'thorn-matron', 'briar-scout', 'hedge-knight', 'root-tithe',
           'cinder-imp', 'sap-siphon', 'green-mercy'],
  },
  {
    name: 'THE TIDEWARDEN', title: 'Warden of the Drowned Ford', suit: 'tide', life: 18,
    personality: 'combo', portrait: 'wave',
    taunt: '"Every crossing is entered in my book. Yours is overdue."',
    deck: ['ford-sprite', 'ford-sprite', 'undertow-nun', 'undertow-nun', 'silt-oracle',
           'silt-oracle', 'drowned-choir', 'still-water', 'second-current', 'briar-scout',
           'hedge-knight', 'ford-sprite', 'undertow-nun', 'drowned-choir', 'silt-oracle',
           'still-water', 'sap-siphon', 'leviathan-note'],
  },
  {
    name: 'THE GILT AUDITOR', title: 'Inspector of Impossible Sums', suit: 'gilt', life: 20,
    personality: 'counter', portrait: 'auditor',
    taunt: '"I have reviewed your ledger. It does not balance."',
    deck: ['coin-golem', 'coin-golem', 'auditor', 'auditor', 'golden-seal', 'ash-duelist',
           'kiln-warden', 'undertow-nun', 'silt-oracle', 'hedge-knight', 'vault-seraph',
           'coin-golem', 'auditor', 'flash-ledger', 'still-water', 'pyre-herald',
           'golden-seal', 'vault-seraph'],
  },
  {
    name: 'THORN MATRON', title: 'Pruner of Champions', suit: 'thorn', life: 22,
    personality: 'defensive', portrait: 'matron',
    taunt: '"Come closer, dear. You need pruning."',
    deck: ['briar-scout', 'hedge-knight', 'hedge-knight', 'root-tithe', 'root-tithe',
           'thorn-matron', 'thorn-matron', 'green-mercy', 'green-mercy', 'sap-siphon',
           'ford-sprite', 'undertow-nun', 'worldroot', 'briar-scout', 'hedge-knight',
           'root-tithe', 'thorn-matron', 'sap-siphon'],
  },
  {
    name: 'THE LEDGER KING', title: 'Final Desk of the Four Ledgers', suit: 'gilt', life: 26,
    personality: 'boss', portrait: 'crown',
    taunt: '"All debts end at my desk. Yours ends tonight."',
    deck: ['coin-golem', 'auditor', 'vault-seraph', 'ledger-king', 'golden-seal',
           'pyre-herald', 'magma-tithe', 'drowned-choir', 'leviathan-note', 'thorn-matron',
           'worldroot', 'auditor', 'vault-seraph', 'flash-ledger', 'still-water',
           'sap-siphon', 'coin-golem', 'ledger-king'],
  },
];

export function rivalForDuel(index) { return CAMPAIGN[index]; }
export const FINAL_DUEL = CAMPAIGN.length - 1;
