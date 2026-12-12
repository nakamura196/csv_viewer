/** 表の画面の計算部分 (docs/assets/csv-core.js) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../docs/assets/csv-core.js';

const C = globalThis.CsvCore;
const data = [['a', 'male', '10'], ['b', 'female', '20'], ['c', 'male', ''], ['Ｄ', ' male ', '30']];
const texts = C.searchTexts(data, new Set([0, 1, 2]));

test('文字コードを判定する', () => {
  assert.equal(C.decode(new TextEncoder().encode('﻿名前')).text, '名前');
  assert.deepEqual(C.decode(new Uint8Array([0x96, 0xbc, 0x91, 0x4f])), { text: '名前', encoding: 'Shift_JIS' });
  assert.deepEqual(C.decode(new Uint8Array([0x63, 0x61, 0x66, 0xe9])), { text: 'café', encoding: 'Windows-1252' });
});

test('列名の順を保ち、過不足のある行をそろえる', () => {
  assert.deepEqual(C.toTable([['名', '2020', '2019'], ['x'], ['y', '1', '2', '3']]), {
    keys: ['名', '2020', '2019', ''], data: [['x', '', '', ''], ['y', '1', '2', '3']],
  });
});

test('見え方は URL に書いて読み直すと同じになる', () => {
  const v = { cols: new Set([2, 0]), q: 'a&b 名', sort: { col: 1, dir: 'desc' }, filters: new Map([[1, 'x:y'], [2, '']]), facet: 1 };
  const href = C.viewUrl('https://csv.ldas.jp/?lang=ja&u=https%3A%2F%2Fe.com%2Fa.csv&q=old', v, 3);
  assert.match(href, /[?&]cols=1,3(&|$)/);
  assert.equal(new URL(href).searchParams.get('u'), 'https://e.com/a.csv');
  const back = C.parseView(new URL(href).search, 3);
  assert.deepEqual([...back.cols].sort(), [0, 2]);
  assert.deepEqual({ ...back, cols: 0 }, { ...v, cols: 0 });
});

test('既定のままなら何も付けず、使えない番号は無視する', () => {
  assert.equal(C.viewUrl('https://csv.ldas.jp/?u=x', C.defaultView(3), 3), 'https://csv.ldas.jp/?u=x');
  assert.deepEqual(C.parseView('?cols=9,x&sort=0&f=9:a&f=z&facet=-1', 3), C.defaultView(3));
});

test('検索と絞り込み', () => {
  const v = C.defaultView(3);
  v.filters.set(1, 'male');
  assert.deepEqual(C.matchRows(data, texts, v), [0, 2, 3]);
  assert.deepEqual(C.matchRows(data, texts, v, 1), [0, 1, 2, 3]);
  v.q = 'd 30';
  assert.deepEqual(C.matchRows(data, texts, v), [3]);
  assert.deepEqual(C.matchRows(data, C.searchTexts(data, new Set([1])), v), []); // 隠した列には当てない
});

test('内訳を数える', () => {
  const sex = C.facet(data, [0, 1, 2, 3], 1);
  assert.deepEqual(sex.top, [{ value: 'male', count: 3 }, { value: 'female', count: 1 }]);
  const num = C.facet(data, [0, 1, 2, 3], 2);
  assert.deepEqual(num.stats, { min: 10, max: 30, mean: 20 });
  assert.equal(num.unique, true);
  assert.deepEqual(C.facet(data, [0, 1, 2, 3], 0, 1).rest, { kinds: 3, count: 3 });
});

test('セルの中身は文字として出し、http(s) だけをリンクにする', () => {
  assert.equal(C.cellHtml('<img onerror=x>'), '&lt;img onerror=x&gt;');
  assert.equal(C.cellHtml('javascript:alert(1)'), 'javascript:alert(1)');
  assert.match(C.cellHtml('https://e.com/?a="><b>'), /^<a href="https:\/\/e\.com\/\?a=&quot;&gt;&lt;b&gt;" target/);
});
