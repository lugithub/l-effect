import { Option, Equivalence } from 'effect';
import { Array, Order } from 'effect';

export const test = () => {
  const items = [Option.some(1), Option.none(), Option.some(2)];

  // Create an order for sorting Option values containing numbers
  const myOrder = Option.makeOrder(Order.Number);

  console.log(Array.sort(myOrder)(items));
  /*
Output:
[
  { _id: 'Option', _tag: 'None' },           // None appears first because it's considered the lowest
  { _id: 'Option', _tag: 'Some', value: 1 }, // Sorted in ascending order
  { _id: 'Option', _tag: 'Some', value: 2 }
]
*/

  const desc = Order.flip(Option.makeOrder(Order.Number));
  console.log(Array.sort(desc)(items));
};

export const test2 = () => {
  const myEquivalence = Option.makeEquivalence(Equivalence.Number);

  console.log(myEquivalence(Option.none(), Option.none())); // true
};
