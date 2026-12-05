import { Console, Effect, Layer } from 'effect';
import { Service } from 'effect/Context';
import { succeed } from 'effect/Effect';

class Database extends Service<Database, IDatabase>()('Database') {}

class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}
class UserRepo extends Service<UserRepo, IUserRepo>()('UserRepo') {}

let dbId = 0;
const databaseLayer = Layer.succeed(
  Database,
  Database.of({
    queryUser: id => succeed({ id, email: `email ${id}` }),
    close: () => Console.log(`db ${dbId} connected`),
  }),
);

const makeUserRepo = Effect.gen(function* () {
  const db = yield* Database;

  return {
    find: (id: number) => db.queryUser(id),
    close: () => db.close(),
  } satisfies IUserRepo;
});
const userRepoLayer = Layer.effect(UserRepo, makeUserRepo);

const orderRepoLayer = Layer.succeed(
  OrderRepo,
  OrderRepo.of({
    find: (userId: number) => succeed([{ id: 10, userId }]),
  }),
);

const appLayer = Layer.merge(
  orderRepoLayer,
  Layer.provide(userRepoLayer, databaseLayer),
);

//-----------------------------------------------------------------

const program = (id: number) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;
    const repo = yield* UserRepo;
    return yield* Effect.all({
      user: repo.find(id),
      orders: orderRepo.find(id),
    });
  });

const test = Effect.provide(program(100), appLayer);

export default test;

//-----------------------------------------------------------------

interface IDatabase {
  queryUser: (id: number) => Effect.Effect<User, DatabaseError | NotFoundError>;
  close: () => Effect.Effect<void>;
}

interface IOrderRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<Order[], DatabaseError | NotFoundError>;
}

interface Order {
  id: number;
  userId: number;
}

interface IUserRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<User, DatabaseError | NotFoundError>;
  readonly close: () => Effect.Effect<void>;
}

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

//-----------------------------------------------------------------
