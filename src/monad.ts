import { Console, flow } from 'effect';
import {
  andThen,
  as,
  fail,
  flatMap,
  succeed,
  tap,
  type Effect,
} from 'effect/Effect';

const applyTax = (rate: number) => (a: number) => succeed(a * (1 + rate));

const applyDiscount =
  (discountRate: number) =>
  (a: number): Effect<number, Error> =>
    discountRate === 0
      ? fail(new Error('Discount rate cannot be zero'))
      : succeed(a - a * discountRate);

export const program4 = flow(
  flatMap(applyDiscount(0.1)),
  tap(a => Console.log('tap', a)),
  flatMap(applyTax(0.06)),

  //   andThen(applyTax(0.06)),
  //   andThen(succeed('0')),
);
