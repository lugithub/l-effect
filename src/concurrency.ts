import { Effect } from 'effect';

const getUser = (id: number): Effect.Effect<User, DatabaseError> =>
  Effect.tryPromise({
    try: () =>
      id === 1
        ? Promise.resolve({ id, email: 'email' + id })
        : Promise.reject(id),
    catch: () => new DatabaseError(`getUser ${id} db err`),
  }).pipe(Effect.delay('200 millis'), Effect.tap(Effect.log('getUser done')));

const getOrders = (id: number): Effect.Effect<Order[], DatabaseError> =>
  Effect.tryPromise({
    try: () =>
      id === 1
        ? Promise.resolve([{ amount: 10 }, { amount: 20 }])
        : Promise.reject(id),
    catch: () => new DatabaseError(`getOrders ${id} db err`),
  }).pipe(
    Effect.delay('3000 millis'),
    Effect.tap(Effect.log('getOrders done')),
  );

const getPermissions = (id: number): Effect.Effect<string[], DatabaseError> =>
  Effect.tryPromise({
    try: () =>
      id === 1 ? Promise.resolve(['read', 'export']) : Promise.reject(id),
    catch: () => new DatabaseError(`getPermissions ${id} db err`),
  }).pipe(
    Effect.delay('100 millis'),
    Effect.tap(Effect.log('getPermissions done')),
  );

const getDashboard = (
  id: number,
): Effect.Effect<UserDashboard, DatabaseError> =>
  Effect.all(
    {
      user: getUser(id),
      orders: getOrders(id),
      permissions: getPermissions(id),
    },
    { concurrency: 'unbounded' },
  );

export default getDashboard;

interface User {
  id: number;
  email: string;
}

class NotFoundError extends Error {
  readonly _tag = 'NotFoundError';
}
class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}
interface Order {
  amount: number;
}
interface UserDashboard {
  user: User;
  orders: Order[];
  permissions: string[];
}
