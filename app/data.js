// Seed data for Maple House: the Rivera family, a realistic household month.
// All figures are in US dollars. Two months are pre-loaded so month
// navigation has real data to switch between.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#14532d' },
  { id: 'groceries', label: 'Groceries', color: '#1e7a46' },
  { id: 'utilities', label: 'Utilities', color: '#2a7f9e' },
  { id: 'transport', label: 'Transport', color: '#c98a1b' },
  { id: 'dining', label: 'Dining out', color: '#b45309' },
  { id: 'entertainment', label: 'Entertainment', color: '#7c3aed' },
  { id: 'health', label: 'Health', color: '#be185d' },
  { id: 'kids', label: 'Kids & school', color: '#0f766e' },
  { id: 'other', label: 'Other', color: '#64748b' },
];

export const MONTH_BUDGETS = {
  housing: 1900, groceries: 720, utilities: 310, transport: 380,
  dining: 260, entertainment: 150, health: 220, kids: 340, other: 200,
};

export const GOALS_SEED = [
  { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essentials, kept in a high-yield savings account.' },
  { id: 'g2', name: 'Summer road trip', target: 2400, saved: 1620, note: 'Two weeks driving the coast — gas, motels, and ice cream stops.' },
  { id: 'g3', name: 'New water heater', target: 1800, saved: 640, note: 'The old one is 14 years old. Replace before it floods the basement.' },
];

export const BILLS_SEED = [
  { id: 'b1', name: 'Mortgage — Maple Bank', amount: 1850, dueDay: 1, autopay: true },
  { id: 'b2', name: 'Electric — City Power', amount: 132, dueDay: 8, autopay: true },
  { id: 'b3', name: 'Internet — NorthLink Fiber', amount: 79, dueDay: 12, autopay: true },
  { id: 'b4', name: 'Water & sewer', amount: 64, dueDay: 15, autopay: false },
  { id: 'b5', name: 'Car insurance — SafeDrive', amount: 148, dueDay: 18, autopay: true },
  { id: 'b6', name: 'Phones — two lines', amount: 96, dueDay: 21, autopay: true },
  { id: 'b7', name: 'Gym — Riverside Fitness', amount: 54, dueDay: 25, autopay: false },
  { id: 'b8', name: 'Streaming bundle', amount: 22, dueDay: 28, autopay: true },
];

function tx(id, date, payee, category, amount, kind, note) {
  return { id, date, payee, category, amount, kind, note: note || '' };
}

export const MONTHS_SEED = {
  '2026-11': {
    label: 'November 2026',
    income: [
      tx('n-i1', '2026-11-01', 'Maya Rivera — salary', 'income', 4650, 'income', 'Marketing manager, after tax'),
      tx('n-i2', '2026-11-01', 'Daniel Rivera — salary', 'income', 3200, 'income', 'Electrician, after tax'),
    ],
    spending: [
      tx('n1', '2026-11-01', 'Maple Bank — mortgage', 'housing', 1850, 'expense', 'Monthly mortgage payment'),
      tx('n2', '2026-11-02', 'GreenMart groceries', 'groceries', 186, 'expense', 'Weekly shop — produce, pantry, dairy'),
      tx('n3', '2026-11-03', 'City Power', 'utilities', 132, 'expense', 'October electricity bill'),
      tx('n4', '2026-11-05', 'Shell — gas', 'transport', 52, 'expense', 'Fill-up, Daniel\u2019s truck'),
      tx('n5', '2026-11-06', 'Corner Bistro', 'dining', 64, 'expense', 'Friday dinner out with the kids'),
      tx('n6', '2026-11-08', 'GreenMart groceries', 'groceries', 174, 'expense', 'Weekly shop'),
      tx('n7', '2026-11-09', 'NorthLink Fiber', 'utilities', 79, 'expense', 'Internet, monthly'),
      tx('n8', '2026-11-10', 'Riverside Pharmacy', 'health', 38, 'expense', 'Allergy medicine for Leo'),
      tx('n9', '2026-11-12', 'School lunch program', 'kids', 120, 'expense', 'November lunches, both kids'),
      tx('n10', '2026-11-13', 'Cinema — family night', 'entertainment', 46, 'expense', 'Two adults, two kids, popcorn'),
      tx('n11', '2026-11-14', 'GreenMart groceries', 'groceries', 158, 'expense', 'Weekly shop'),
      tx('n12', '2026-11-15', 'Water & sewer', 'utilities', 64, 'expense', 'Monthly water bill'),
      tx('n13', '2026-11-16', 'Metro transit pass', 'transport', 96, 'expense', 'Maya\u2019s monthly pass'),
      tx('n14', '2026-11-18', 'Pizza Friday', 'dining', 42, 'expense', 'Takeout for the family'),
      tx('n15', '2026-11-19', 'SafeDrive insurance', 'transport', 148, 'expense', 'Car insurance premium'),
      tx('n16', '2026-11-20', 'GreenMart groceries', 'groceries', 169, 'expense', 'Weekly shop, Thanksgiving prep'),
      tx('n17', '2026-11-21', 'Bookshop — kids\u2019 books', 'kids', 34, 'expense', 'Two chapter books for Sofia'),
      tx('n18', '2026-11-22', 'Dentist — checkup', 'health', 85, 'expense', 'Leo\u2019s six-month checkup'),
      tx('n19', '2026-11-24', 'Thanksgiving groceries', 'groceries', 96, 'expense', 'Turkey, sides, and pie supplies'),
      tx('n20', '2026-11-25', 'Hardware store', 'other', 57, 'expense', 'Furnace filter and light bulbs'),
    ],
  },
  '2026-10': {
    label: 'October 2026',
    income: [
      tx('o-i1', '2026-10-01', 'Maya Rivera — salary', 'income', 4650, 'income', 'Marketing manager, after tax'),
      tx('o-i2', '2026-10-01', 'Daniel Rivera — salary', 'income', 3200, 'income', 'Electrician, after tax'),
      tx('o-i3', '2026-10-15', 'Daniel — weekend job', 'income', 420, 'income', 'Saturday wiring job for a neighbor'),
    ],
    spending: [
      tx('o1', '2026-10-01', 'Maple Bank — mortgage', 'housing', 1850, 'expense', 'Monthly mortgage payment'),
      tx('o2', '2026-10-03', 'GreenMart groceries', 'groceries', 192, 'expense', 'Weekly shop'),
      tx('o3', '2026-10-05', 'City Power', 'utilities', 148, 'expense', 'September electricity bill'),
      tx('o4', '2026-10-07', 'Shell — gas', 'transport', 58, 'expense', 'Fill-up'),
      tx('o5', '2026-10-09', 'Corner Bistro', 'dining', 71, 'expense', 'Anniversary dinner, just the two of us'),
      tx('o6', '2026-10-10', 'GreenMart groceries', 'groceries', 165, 'expense', 'Weekly shop'),
      tx('o7', '2026-10-12', 'NorthLink Fiber', 'utilities', 79, 'expense', 'Internet, monthly'),
      tx('o8', '2026-10-14', 'Soccer fees — Leo', 'kids', 95, 'expense', 'Fall season registration'),
      tx('o9', '2026-10-16', 'Pumpkin patch', 'entertainment', 52, 'expense', 'Family outing, pumpkins included'),
      tx('o10', '2026-10-17', 'GreenMart groceries', 'groceries', 181, 'expense', 'Weekly shop'),
      tx('o11', '2026-10-19', 'Water & sewer', 'utilities', 61, 'expense', 'Monthly water bill'),
      tx('o12', '2026-10-21', 'Metro transit pass', 'transport', 96, 'expense', 'Maya\u2019s monthly pass'),
      tx('o13', '2026-10-23', 'Pizza Friday', 'dining', 44, 'expense', 'Takeout for the family'),
      tx('o14', '2026-10-24', 'GreenMart groceries', 'groceries', 172, 'expense', 'Weekly shop'),
      tx('o15', '2026-10-26', 'SafeDrive insurance', 'transport', 148, 'expense', 'Car insurance premium'),
      tx('o16', '2026-10-27', 'Halloween costumes', 'kids', 68, 'expense', 'Two costumes, thrifted and patched'),
      tx('o17', '2026-10-29', 'Riverside Pharmacy', 'health', 44, 'expense', 'Vitamins and bandages'),
      tx('o18', '2026-10-30', 'Hardware store', 'other', 73, 'expense', 'Rake, leaf bags, and a new hose'),
    ],
  },
};

export const MONTH_KEYS = Object.keys(MONTHS_SEED).sort();
