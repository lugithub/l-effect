import { Console, Effect, Layer, ManagedRuntime } from 'effect';
import { Service } from 'effect/Context';
import { succeed } from 'effect/Effect';

class Database extends Service<Database, IDatabase>()('Database') {}
class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}
class UserRepo extends Service<UserRepo, IUserRepo>()('UserRepo') {}
class UserSvc extends Service<UserSvc, IUserSvc>()('UserSvc') {}

let dbId = 0;
const openDatabase = Effect.gen(function* () {
  const did = dbId++;
  yield* Console.log('Opening database connection');

  return {
    queryUser: id => succeed({ id, email: `email ${id}` }),
    queryOrder: id => succeed([{ id: 1000, userId: id }]),
    close: () => Console.log(`db ${did} closed`),
  } satisfies IDatabase;
});

const makeUserRepo = Effect.gen(function* () {
  const db = yield* Database;
  return {
    find: (id: number) => db.queryUser(id),
  } satisfies IUserRepo;
});

const makeOrderRepo = Effect.gen(function* () {
  const db = yield* Database;
  return {
    find: (id: number) => db.queryOrder(id),
  } satisfies IOrderRepo;
});

const makeUserSvc = Effect.gen(function* () {
  const ur = yield* UserRepo;
  const or = yield* OrderRepo;

  return {
    find: (id: number) =>
      Effect.all(
        { user: ur.find(id), orders: or.find(id) },
        { concurrency: 'unbounded' },
      ),
  } satisfies IUserSvc;
});

const databaseLayer = Layer.effect(
  Database,
  Effect.acquireRelease(openDatabase, db => db.close()),
);
const userRepoLayer = Layer.effect(UserRepo, makeUserRepo);
const orderRepoLayer = Layer.effect(OrderRepo, makeOrderRepo);
const userSvcLayer = Layer.effect(UserSvc, makeUserSvc);

const appLayer = Layer.provide(
  userSvcLayer,
  Layer.provide(Layer.merge(userRepoLayer, orderRepoLayer), databaseLayer),
);

const runtime = ManagedRuntime.make(appLayer);

//-----------------------------------------------------------------

const program = (id: number) =>
  Effect.gen(function* () {
    const svc = yield* UserSvc;
    return yield* svc.find(id);
  });

const results = await Promise.allSettled([
  runtime.runPromise(program(10)),
  runtime.runPromise(program(20)),
]).finally(async () => await Effect.runPromise(runtime.disposeEffect));

// const test = succeed(results).pipe(tap(() => runtime.disposeEffect));

const test = succeed(results);
export default test;

//-----------------------------------------------------------------

interface IDatabase {
  queryUser: (id: number) => Effect.Effect<User, DatabaseError | NotFoundError>;
  queryOrder: (
    id: number,
  ) => Effect.Effect<Order[], DatabaseError | NotFoundError>;
  close: () => Effect.Effect<void>;
}

interface IOrderRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<Order[], DatabaseError | NotFoundError>;
}

interface IUserRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<User, DatabaseError | NotFoundError>;
}

interface IUserSvc {
  find: (
    id: number,
  ) => Effect.Effect<
    { user: User; orders: Order[] },
    DatabaseError | NotFoundError
  >;
}

interface Order {
  id: number;
  userId: number;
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
