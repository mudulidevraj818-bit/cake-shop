// One catalogue is shared by the shop page and the order API.
// New flavors are suggestions; the bakery confirms availability and prices.
export const SIZES = Object.freeze([
  '6 inch (serves 6–8)',
  '8 inch (serves 10–12)',
  '10 inch (serves 16–20)',
]);

export const CAKES = Object.freeze([
  {
    id: 'strawberry', name: 'Strawberry Daydream', category: 'Fruit',
    description: 'Vanilla sponge, whipped mascarpone, and ripe berries.',
    price: 38, icon: '🍓', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'chocolate', name: 'Midnight Chocolate', category: 'Chocolate',
    description: 'Deep cocoa layers, silky ganache, and flaky sea salt.',
    price: 42, icon: '🍫', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'lemon', name: 'Sunday Lemon', category: 'Fruit',
    description: 'Bright lemon curd, tender vanilla cake, and soft cream.',
    price: 36, icon: '🍋', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85',
  },
  { id: 'vanilla-cloud', name: 'Vanilla Cloud', category: 'Classic', description: 'A gentle vanilla flavor idea with a soft, celebratory finish.', price: null, icon: '☁️', suggestion: true },
  { id: 'red-velvet', name: 'Red Velvet', category: 'Classic', description: 'A cocoa-kissed red velvet flavor idea for a special table.', price: null, icon: '❤️', suggestion: true },
  { id: 'black-forest', name: 'Black Forest', category: 'Chocolate', description: 'A chocolate and cherry flavor idea inspired by the classic.', price: null, icon: '🍒', suggestion: true },
  { id: 'pineapple-sunshine', name: 'Pineapple Sunshine', category: 'Fruit', description: 'A bright pineapple flavor idea for a cheerful celebration.', price: null, icon: '🍍', suggestion: true },
  { id: 'butterscotch-crunch', name: 'Butterscotch Crunch', category: 'Classic', description: 'A buttery caramel flavor idea with a little crunch.', price: null, icon: '✨', suggestion: true },
  { id: 'coffee-walnut', name: 'Coffee & Walnut', category: 'Specialty', description: 'A coffee and walnut flavor idea with a cozy finish.', price: null, icon: '☕', suggestion: true },
  { id: 'blueberry-lemon', name: 'Blueberry Lemon', category: 'Fruit', description: 'A blueberry and lemon flavor idea with a fresh, bright feel.', price: null, icon: '🫐', suggestion: true },
  { id: 'mango-cream', name: 'Mango Cream', category: 'Fruit', description: 'A sunny mango flavor idea to ask about when mangoes are in season.', price: null, icon: '🥭', suggestion: true },
  { id: 'carrot-walnut', name: 'Carrot & Walnut', category: 'Specialty', description: 'A gently spiced carrot and walnut flavor idea.', price: null, icon: '🥕', suggestion: true },
  { id: 'coconut-vanilla', name: 'Coconut Vanilla', category: 'Classic', description: 'A mellow coconut and vanilla flavor idea.', price: null, icon: '🥥', suggestion: true },
  { id: 'cookies-cream', name: 'Cookies & Cream', category: 'Chocolate', description: 'A chocolate cookie and cream flavor idea.', price: null, icon: '🍪', suggestion: true },
  { id: 'biscoff-caramel', name: 'Biscoff Caramel', category: 'Specialty', description: 'A spiced biscuit and caramel flavor idea.', price: null, icon: '🍯', suggestion: true },
  { id: 'festive-spice', name: 'Festive Spice', category: 'Seasonal', description: 'A warm spiced cake idea for the holiday season.', price: null, icon: '🎄', suggestion: true, seasonal: true },
  { id: 'mocha-hazelnut', name: 'Mocha Hazelnut', category: 'Chocolate', description: 'A coffee, chocolate, and hazelnut flavor idea.', price: null, icon: '🌰', suggestion: true },
  { id: 'raspberry-white-chocolate', name: 'Raspberry & White Chocolate', category: 'Specialty', description: 'A raspberry and white chocolate flavor idea.', price: null, icon: '🍰', suggestion: true },
]);

export const OCCASIONS = Object.freeze([
  'Birthday', 'Anniversary', 'Holiday gathering', 'Just because',
]);

export const DESIGNS = Object.freeze([
  'Classic finish', 'Birthday', 'Anniversary', 'Festive / seasonal', 'Custom — discuss with baker',
]);
