import { pipe, flow, Match, Console } from 'effect';
import { log } from 'effect/Console';
import { spaced } from 'effect/Schedule';
import {
  addFinalizer,
  andThen,
  map,
  scoped,
  flatMap,
  repeat,
  type Effect,
  succeed,
} from 'effect/Effect';

// match by type
const result = (a: string | number | boolean) =>
  Match.value(a).pipe(
    Match.when(Match.number, n => `number: ${n}`),
    Match.when(Match.string, s => `string: ${s}`),
    Match.when(Match.boolean, s => s),
    // Ensure all possible cases are covered
    Match.exhaustive,
  );

export const program = flow(() => succeed(result(true)), flatMap(Console.log));
