import { pipe, flow } from 'effect';
import { log } from 'effect/Console';
import { spaced } from 'effect/Schedule';
import {
  addFinalizer,
  andThen,
  catch as catchE,
  map,
  scoped,
  flatMap,
  repeat,
  type Effect,
  suspend,
  succeed,
  fail,
} from 'effect/Effect';

export const p5 = flow(
  (a: number) =>
    suspend(() => (a === 0 ? succeed('my data') : fail('my error'))),

  catchE(e => succeed(`recovered from ${e}`)),

  flatMap(a => log(a)),
);
