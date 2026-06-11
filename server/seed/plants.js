const imagePool = {
  fruit: [
    'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1585059895524-72359e06133a?auto=format&fit=crop&w=900&q=80'
  ],
  spice: [
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1602928298849-325cec8771c0?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=80'
  ],
  farm: [
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80'
  ],
  leaf: [
    'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1598880940080-ff9a29891b85?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1596547609652-9cf5d8c8a852?auto=format&fit=crop&w=900&q=80'
  ]
};

const catalog = [
  ['Red Guava', 'Fruit Plants', 'A productive guava variety with blush-toned flesh, ideal for home orchards and farm plots.'],
  ['Strawberry Guava', 'Fruit Plants', 'Compact, fragrant, and ornamental with sweet berry-like fruits for premium garden spaces.'],
  ['Pink Water Apple', 'Fruit Plants', 'A tropical fruit plant with glossy leaves and crisp pink bell-shaped fruits.'],
  ['White Water Apple', 'Fruit Plants', 'Elegant evergreen plant known for refreshing white wax apples and lush foliage.'],
  ['Green Water Apple', 'Fruit Plants', 'A hardy water apple variety with clean green fruit and strong growth habit.'],
  ['White Apple', 'Fruit Plants', 'A rare fruiting plant selection for collectors and distinctive farm gardens.'],
  ['Kokum', 'Medicinal Plants', 'Western Ghats favorite with culinary and medicinal value, suited to humid garden conditions.'],
  ['All Spice', 'Spice Plants', 'Aromatic spice plant with leaves and berries carrying warm clove, cinnamon, and nutmeg notes.'],
  ['Clove', 'Spice Plants', 'Premium spice tree valued for fragrant flower buds and glossy evergreen foliage.'],
  ['Nutmeg', 'Spice Plants', 'A tropical spice tree producing aromatic nutmeg and mace for long-term farm planting.'],
  ['Rudrakshi', 'Sacred Plants', 'A sacred evergreen tree cherished for spiritual beads and ornamental shade.'],
  ['Ramphal', 'Fruit Plants', 'Custard apple family plant with creamy fruit and a strong tropical character.'],
  ['Lakshman Phal', 'Fruit Plants', 'Rare fruit plant valued by collectors for its striking fruit and medicinal reputation.'],
  ['Hanuman Phal', 'Fruit Plants', 'Distinctive tropical fruit plant with large fruit and lush garden presence.'],
  ['Miracle Fruit', 'Fruit Plants', 'A fascinating berry plant famous for making sour foods taste sweet.'],
  ['Pan Masala', 'Aromatic Plants', 'Fragrant specialty plant with bold leaves and a distinctive garden aroma.'],
  ['Golden Cherry', 'Fruit Plants', 'Bright fruiting plant with ornamental value and attractive golden harvests.'],
  ['Strawberry', 'Fruit Plants', 'Sweet berry plant for pots, raised beds, balconies, and cool climate gardens.'],
  ['Persian Lemon', 'Citrus Plants', 'Juicy, aromatic lemon variety with reliable fruiting and glossy evergreen leaves.'],
  ['Mangosteen', 'Fruit Plants', 'Premium tropical fruit tree known as a queen fruit for patient, careful growers.'],
  ['Baraba', 'Fruit Plants', 'A specialty fruit plant selection for diverse edible landscaping.'],
  ['Peanut Butter Fruit', 'Fruit Plants', 'Rare collector fruit with red berries and a unique peanut-butter-like flavor note.'],
  ['Malaysian Apple', 'Fruit Plants', 'Vigorous tropical tree with crisp red fruits and beautiful flowering.'],
  ['Dalchini', 'Spice Plants', 'Cinnamon plant grown for aromatic bark and elegant evergreen leaves.'],
  ['Elachi', 'Spice Plants', 'Cardamom plant with lush foliage, ideal for shaded, moist garden pockets.'],
  ['Cocoa', 'Farm Plants', 'Tropical farm plant for chocolate lovers, with glossy leaves and ornamental pods.'],
  ['Raspberry', 'Fruit Plants', 'Berry plant for cool gardens, offering delicate fruit and textured foliage.'],
  ['Passion Fruit', 'Climbers', 'Fast-growing vine with exotic flowers and tangy aromatic fruits.'],
  ['Lemon', 'Citrus Plants', 'Classic citrus plant for daily kitchen use, balcony pots, and home gardens.'],
  ['Helli', 'Medicinal Plants', 'Traditional nursery plant valued for regional home garden use.'],
  ['Rose Apple', 'Fruit Plants', 'Fragrant tropical fruit plant with crisp rose-scented fruit and glossy leaves.'],
  ['Betel Leaf', 'Medicinal Plants', 'Aromatic creeper for shaded corners, valued for fresh edible leaves.'],
  ['Basumathi', 'Aromatic Plants', 'Special aromatic plant selection with a fresh natural fragrance.'],
  ['Agarwood', 'Farm Plants', 'Premium forestry plant known for high-value aromatic heartwood over time.'],
  ['Orange', 'Citrus Plants', 'Bright citrus plant with fragrant blooms, glossy leaves, and sweet fruiting potential.'],
  ['Star Fruit', 'Fruit Plants', 'Tropical fruit tree with star-shaped fruits and attractive compound leaves.'],
  ['Dhoopa', 'Sacred Plants', 'Traditional aromatic tree selection suited for farm and sacred landscape planting.'],
  ['Payyani', 'Farm Plants', 'Regional farm plant with strong greenery and nursery-grown resilience.'],
  ['Coffee', 'Farm Plants', 'Chikmagalur favorite with glossy leaves, white blossoms, and red coffee cherries.'],
  ['Silver Oak', 'Farm Plants', 'Tall shade and timber tree often used in coffee estates and farm borders.'],
  ['Butter Fruit', 'Fruit Plants', 'Avocado plant for creamy fruit, shade, and a premium orchard feel.']
];

export const legacySeedNames = [
  'Monstera Deliciosa',
  'Areca Palm',
  'Hibiscus',
  'Aloe Vera',
  'Ficus Bonsai',
  'Echeveria Rosette',
  'Bougainvillea',
  'Tulsi'
];

const categoryImageKey = {
  'Fruit Plants': 'fruit',
  'Spice Plants': 'spice',
  'Farm Plants': 'farm',
  'Medicinal Plants': 'leaf',
  'Sacred Plants': 'farm',
  'Aromatic Plants': 'spice',
  Climbers: 'leaf',
  'Citrus Plants': 'fruit'
};

export const samplePlants = catalog.map(([name, category, description], index) => {
  const key = categoryImageKey[category] || 'leaf';
  const images = imagePool[key];
  return {
    name,
    category,
    description,
    price: 149 + ((index % 9) + 1) * 50,
    imageUrl: images[index % images.length],
    availability: index % 11 === 0 ? 'Limited Stock' : 'Available'
  };
});
