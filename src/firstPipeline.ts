import { flow, pipe } from 'effect';
import {
  all,
  fail,
  flatMap,
  map,
  promise,
  succeed,
  type Effect,
} from 'effect/Effect';
const addServiceCharge = (amount: number) => amount + 1;

const applyDiscount = (
  total: number,
  discountRate: number,
): Effect<number, Error> =>
  discountRate === 0
    ? fail(new Error('Discount rate cannot be zero'))
    : succeed(total - (total * discountRate) / 100);

export const program5 = flow(
  (a: [Effect<number>, Effect<number>]) => all(a),

  flatMap(([transactionAmount, discountRate]: [number, number]) =>
    applyDiscount(transactionAmount, discountRate),
  ),

  map(addServiceCharge),

  map(finalAmount => `Final amount to charge: ${finalAmount}`),
);
