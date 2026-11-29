import { program } from './style';
import { pipe, flow, Effect } from 'effect';
import { as, map } from 'effect/Effect';
import { constant } from 'effect/Function';

const addServiceCharge = (amount: number) => amount + 1;

const addTax = (taxRate: number) => (amount: number) => amount * (1 + taxRate);

export const program3 = flow(
  map(addServiceCharge),
  map(addTax(0.06)),

  //   as('end'),
  map(constant('end')),
);

// const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100));
// const finalAmount = pipe(fetchTransactionAmount, Effect.map(addServiceCharge));
