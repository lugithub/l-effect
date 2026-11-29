import { Effect, flow } from 'effect';
import { catchTag, fail, flatMap, match, succeed } from 'effect/Effect';
import { map } from 'effect/Array';
import { sumAll } from 'effect/Number';

class NotFoundError extends Error {
  readonly _tag = 'NotFoundError';
}
class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}
const findUser: (id: number) => Effect.Effect<User, NotFoundError> = (id: number) =>
  id === 1 || id === 2
    ? succeed({ id, email: id + 'alice@example.com' })
    : fail(new NotFoundError('User not found'));

const getOrders: (userId: number) => Effect.Effect<Order[], DatabaseError> = (id: number) =>
  id === 1 || id === 3
    ? succeed([{ amount: 29.07 }, { amount: 1 }])
    : fail(new DatabaseError('Db err'));

const calculateTotal: (orders: Order[]) => Effect.Effect<number> = flow(
  (orders: Order[]) => map(a => a.amount)(orders),
  sumAll,
  succeed
);

const getUserOrderTotal = (id: number) =>
  Effect.gen(function* () {
    const user = yield* findUser(id);
    const orders = yield* getOrders(user.id);
    const total = yield* calculateTotal(orders);
    return total;
  });

export const test = getUserOrderTotal;

interface User {
  id: number;
  email: string;
}
interface Order {
  amount: number;
}
