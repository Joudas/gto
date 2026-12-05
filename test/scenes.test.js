import { describe, it, expect } from 'vitest';
import { createSceneManager } from '../src/core/scenes.js';

function recorder(name, log) {
  return {
    enter: (params) => log.push([name, 'enter', params]),
    exit: () => log.push([name, 'exit']),
    update: (dt) => log.push([name, 'update', dt]),
    render: (ctx) => log.push([name, 'render', ctx]),
    pointerDown: (x, y) => log.push([name, 'pointerDown', x, y]),
    keyDown: (code) => log.push([name, 'keyDown', code]),
  };
}

describe('createSceneManager', () => {
  it('starts with no active scene', () => {
    expect(createSceneManager({}).name).toBeNull();
  });

  it('enters a scene with params and exits the previous one', () => {
    const log = [];
    const manager = createSceneManager({ a: recorder('a', log), b: recorder('b', log) });
    manager.go('a', { x: 1 });
    manager.go('b');
    expect(manager.name).toBe('b');
    expect(log).toEqual([
      ['a', 'enter', { x: 1 }],
      ['a', 'exit'],
      ['b', 'enter', {}],
    ]);
  });

  it('sends update, render and input only to the active scene', () => {
    const log = [];
    const manager = createSceneManager({ a: recorder('a', log), b: recorder('b', log) });
    manager.go('b');
    log.length = 0;
    manager.update(0.016);
    manager.render('ctx');
    manager.pointerDown(10, 20);
    manager.keyDown('KeyP');
    expect(log).toEqual([
      ['b', 'update', 0.016],
      ['b', 'render', 'ctx'],
      ['b', 'pointerDown', 10, 20],
      ['b', 'keyDown', 'KeyP'],
    ]);
  });

  it('accepts scenes that omit optional hooks', () => {
    const manager = createSceneManager({ empty: {} });
    manager.go('empty');
    expect(() => {
      manager.update(1);
      manager.render(null);
      manager.pointerDown(0, 0);
      manager.keyDown('Space');
      manager.go('empty');
    }).not.toThrow();
  });

  it('throws on an unknown scene name', () => {
    expect(() => createSceneManager({}).go('nope')).toThrow('Unknown scene: nope');
  });
});
