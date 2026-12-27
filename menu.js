'use strict';

// Euro cents keep both split prices and bag totals exact.
const Fetta = (() => {
  const recipes = [
    {id:'diavola', name:'Diavola', price:1500, color:'#ce2d1a', note:'Hot stuff!',
      description:'Spicy salami, San Marzano tomatoes, fior di latte and fresh basil.'},
    {id:'margherita', name:'Margherita', price:1200, color:'#206048', note:'The classic!',
      description:'San Marzano tomatoes, fior di latte, fresh basil and extra virgin olive oil.'},
    {id:'funghi', name:'Funghi', price:1400, color:'#793d54', note:'Extra earthy!',
      description:'Roasted mushrooms, garlic cream, shaved parmesan and fresh thyme.'},
    {id:'pistacchio', name:'Pistacchio', price:1700, color:'#51622a', note:'So creamy!',
      description:'Pistachio pesto, mortadella, burrata and crushed pistachios.'}
  ];
  const recipe = id => recipes.find(pizza => pizza.id === id);
  const money = cents => '€' + (cents / 100).toFixed(cents % 100 ? 2 : 0);
  const price = key => {
    const ids = key.split('/');
    return ids.reduce((sum,id) => sum + recipe(id).price, 0) / ids.length;
  };
  const label = key => key.split('/').map(id => recipe(id).name).join(' + ');
  function change(bag, key, delta) {
    const updated = {...bag};
    const quantity = (bag[key] || 0) + delta;
    if (quantity > 0) updated[key] = Math.min(99,quantity);
    else delete updated[key];
    return updated;
  }
  function restore(input) {
    try {
      const bag = JSON.parse(input);
      if (!bag || Array.isArray(bag) || typeof bag !== 'object') return {};
      return Object.fromEntries(Object.entries(bag).filter(([key,qty]) => {
        const ids = key.split('/');
        return ids.length <= 2 && ids.every(recipe) && Number.isInteger(qty) && qty > 0 && qty <= 99;
      }));
    } catch { return {}; }
  }
  function summarize(bag) {
    return Object.entries(bag).reduce((sum,[key,qty]) => ({
      count:sum.count + qty, total:sum.total + price(key) * qty
    }), {count:0,total:0});
  }
  return {recipes,recipe,money,price,label,change,restore,summarize};
})();
if (typeof module !== 'undefined') module.exports = Fetta;
