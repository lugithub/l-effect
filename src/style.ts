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

export const program = pipe(
  addFinalizer(() => log('Application is about to exit!')),
  andThen(() => log('Application started!')),
  andThen(log('Application running...')),
  andThen(
    repeat(log('still alive...'), {
      schedule: spaced('1 second'),
    }),
  ),
  scoped,
);

// monad
export const p2 = flow(
  () => addFinalizer(() => log('Application is about to exit!')),
  flatMap(() => log('Application started!')),
  flatMap(() =>
    repeat(log('still alive...'), {
      schedule: spaced('1 second'),
    }),
  ),
  scoped,
);

// functor

// data/self last
export const p3 = flow(map((a: string) => a.length));

// data/self first
export const p4 = (a: Effect<string, never, never>) =>
  map(a, (a: string) => a.length);
