'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const {recipes, money, price, change, restore, summarize, label} = require('../menu.js');

test('every menu entry has a unique ID and a local pizza image', () => {
  assert.equal(new Set(recipes.map(p => p.id)).size,recipes.length);
  for (const p of recipes) {
    assert.ok(existsSync(join(__dirname,'../assets/images',p.id + '.webp')));
    assert.ok(Number.isInteger(p.price) && p.price > 0);
    assert.equal(price(p.id),p.price);
  }
});

test('every pair costs the average of its two whole pizzas', () => {
  for (const a of recipes) for (const b of recipes) {
    const key = a.id + '/' + b.id;
    assert.equal(price(key),(a.price + b.price) / 2);
    assert.equal(label(key),a.name + ' + ' + b.name);
    assert.equal(price(key),price(b.id + '/' + a.id));
    assert.ok(Number.isInteger(price(key)));
  }
  assert.equal(money(price('diavola/margherita')),'€13.50');
  assert.equal(money(price('funghi')),'€14');
});

test('bag counts whole pizzas, keeps side order and removes zero quantities', () => {
  const original = {diavola:1,'margherita/diavola':1};
  const more = change(change(original,'diavola/margherita',1),'diavola',1);
  assert.deepEqual(summarize(more),{count:4,total:5700});
  assert.deepEqual(summarize(original),{count:2,total:2850});
  assert.deepEqual(change(more,'diavola',-99),{'diavola/margherita':1,'margherita/diavola':1});
  assert.deepEqual(change({funghi:1},'funghi',-1),{});
  assert.deepEqual(change({funghi:99},'funghi',1),{funghi:99});
});

test('saved bags ignore broken data and unrelated keys', () => {
  for (const raw of [null,'false','3','{','[]','"empty"']) assert.deepEqual(restore(raw),{});
  const stored = JSON.stringify({unknown:1,funghi:100,'funghi/':1,'diavola/funghi/pistacchio':1,
    'funghi/diavola':2,'pistacchio':0,'diavola':-1,'margherita':0.5});
  assert.deepEqual(restore(stored),{'funghi/diavola':2});
});
