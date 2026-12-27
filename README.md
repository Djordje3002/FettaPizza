# Fetta Pizza

**[Open the pizzeria](https://djordje3002.github.io/FettaPizza/)** · **[Build a Half & Half](https://djordje3002.github.io/FettaPizza/#mix)** · **[See the kitchen](https://djordje3002.github.io/FettaPizza/#story)**

Fetta is an interactive menu for a fictional wood-fired pizzeria. Give the pizza a swipe, pick two recipes, and watch the halves slide together. Your custom pie keeps its exact left and right sides all the way to the bag.

[![A pizzaiolo stretching dough beside the wood-fired oven](assets/images/oven.jpg)](https://djordje3002.github.io/FettaPizza/)

## Four recipes, sixteen combinations

| [![Diavola](assets/images/diavola.webp)](https://djordje3002.github.io/FettaPizza/) | [![Margherita](assets/images/margherita.webp)](https://djordje3002.github.io/FettaPizza/#mix) | [![Funghi](assets/images/funghi.webp)](https://djordje3002.github.io/FettaPizza/#mix) | [![Pistacchio](assets/images/pistacchio.webp)](https://djordje3002.github.io/FettaPizza/#mix) |
|:---:|:---:|:---:|:---:|
| **Diavola** | **Margherita** | **Funghi** | **Pistacchio** |
| Spicy salami & basil | Tomato & fior di latte | Mushrooms & thyme | Mortadella & burrata |
| €15 | €12 | €14 | €17 |

Try **Diavola on the left and Margherita on the right**. The builder averages the two prices, so your pizza costs **€13.50**. Tap either half to cycle its recipe, pick a named option, or shuffle both sides. The shuffle always changes both selections and chooses two different recipes.

## How it moves

- **Menu transitions** combine a rolling pizza, staggered lettering and a new background color for each recipe. Click the arrows, drag horizontally, swipe, or use the left and right arrow keys.
- **Pointer depth** comes from perspective transforms on the pizza and smaller movements on separate ingredient layers. A single animation frame loop interpolates these movements and stops when they settle.
- **The split preview** uses two clipped views of the same transparent images as the menu. Each side can animate independently, and the bag reuses the same technique at thumbnail size.
- **Reduced motion** follows the operating system preference. The same controls work without continuous rotation, parallax or animated transitions.

## Try the checkout

Add a whole pizza and a split pizza, change quantities, then refresh. The browser saves recipe IDs and quantities in local storage when available. Totals are recalculated in euro cents. The demo checkout clears the bag locally. It collects no customer details, takes no payments and sends no orders.

## Run locally

Clone the repository and open `index.html` in a browser, or serve the folder over HTTP.

```sh
git clone https://github.com/Djordje3002/FettaPizza.git
cd FettaPizza
python3 -m http.server 8080
```

Open [localhost:8080](http://localhost:8080). The site uses HTML, CSS and browser JavaScript, with no package install or build step.

### Tests

Run `node --test` with Node.js 20 or newer. The suite covers the menu assets, every ordered pair of recipes, split pricing, quantity changes, totals and invalid saved bags.

## Project guide

| File | What to change |
| --- | --- |
| [index.html](index.html) | Page sections, navigation, inline icons and bag dialog |
| [style.css](style.css) | Typography, responsive layouts, perspective and motion settings |
| [menu.js](menu.js) | Recipe IDs, ingredients, colors, prices in cents and bag calculations |
| [app.js](app.js) | Gesture handling, transitions, builder selections and checkout |
| [assets/images](assets/images) | Generated food imagery, transparent WebP cutouts and the ingredient sprite |
| [assets/fonts](assets/fonts) | Locally served Anton, Caveat, Manrope and Shrikhand with their font licenses |
| [tests/menu.test.js](tests/menu.test.js) | Dependency-free tests for menu and bag logic |

GitHub Pages publishes the root of `main`. Relative asset paths keep the same files working at the project URL and locally.
