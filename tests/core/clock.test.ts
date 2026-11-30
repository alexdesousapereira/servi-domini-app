import { describe, expect, it } from 'vitest';
import { DeviceClock, SimulatedClock } from '../../src/core/clock';
import { addDays, daysBetween, isIsoDate, weekday } from '../../src/core/dates';

describe('datas', () => {
  it('valida AAAA-MM-DD', () => {
    expect(isIsoDate('2026-11-28')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('28/11/2026')).toBe(false);
  });

  it('soma dias atravessando meses e anos', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('dia da semana: 0 = domingo', () => {
    expect(weekday('2026-11-29')).toBe(0);
    expect(weekday('2026-12-25')).toBe(5);
  });

  it('diferença em dias', () => {
    expect(daysBetween('2026-11-28', '2026-12-08')).toBe(10);
  });
});

describe('Clock', () => {
  it('DeviceClock usa a data local do aparelho', () => {
    const c = new DeviceClock(() => new Date(2026, 10, 28, 23, 59));
    expect(c.today()).toBe('2026-11-28');
    expect(c.now()).toBe('2026-11-28T23:59');
  });

  it('SimulatedClock devolve a data escolhida e pode mudar', () => {
    const c = new SimulatedClock('2026-12-25');
    expect(c.today()).toBe('2026-12-25');
    c.set('2027-01-03', '19:00');
    expect(c.now()).toBe('2027-01-03T19:00');
  });

  it('SimulatedClock rejeita data inválida', () => {
    expect(() => new SimulatedClock('2026-13-01')).toThrow();
  });
});
