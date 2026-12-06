import { Effect, Fiber, Layer } from 'effect';
import { Service } from 'effect/Context';
import { fail, succeed } from 'effect/Effect';
import { vi, expect, it } from 'vitest';

class Database extends Service<Database, IDatabase>()('Database') {}
class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}
class UserRepo extends Service<UserRepo, IUserRepo>()('UserRepo') {}
class UserSvc extends Service<UserSvc, IUserSvc>()('UserSvc') {}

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

const userRepoLayer = Layer.effect(UserRepo, makeUserRepo);
const orderRepoLayer = Layer.effect(OrderRepo, makeOrderRepo);
const userSvcLayer = Layer.effect(UserSvc, makeUserSvc);

it('closes the database after program completes', () => {
  const closeSpy = vi.fn();
  const openFakeDatabase = Effect.gen(function* () {
    return {
      queryUser: id => succeed({ id, email: `email ${id}` }),
      queryOrder: id => succeed([{ id: 1000, userId: id }]),
      close: () => Effect.sync(closeSpy),
    } satisfies IDatabase;
  });
  const fakeDatabaseLayer = Layer.effect(
    Database,
    Effect.acquireRelease(openFakeDatabase, db => db.close()),
  );

  const fakeAppLayer = Layer.provide(
    userSvcLayer,
    Layer.provide(
      Layer.merge(userRepoLayer, orderRepoLayer),
      fakeDatabaseLayer,
    ),
  );

  //-----------------------------------------------------------------

  const program = (id: number) =>
    Effect.gen(function* () {
      const svc = yield* UserSvc;

      return yield* svc.find(id);
    });

  const test = Effect.provide(program(10), fakeAppLayer);
  Effect.runSync(test);

  expect(closeSpy).toHaveBeenCalledTimes(1);
});

it('closes the database after program fails', () => {
  const closeSpy = vi.fn();
  const openFakeDatabase = Effect.gen(function* () {
    return {
      queryUser: id => fail(new NotFoundError(`${id} not found`)),
      queryOrder: id => succeed([{ id: 1000, userId: id }]),
      close: () => Effect.sync(closeSpy),
    } satisfies IDatabase;
  });
  const fakeDatabaseLayer = Layer.effect(
    Database,
    Effect.acquireRelease(openFakeDatabase, db => db.close()),
  );
  const fakeAppLayer = Layer.provide(
    userSvcLayer,
    Layer.provide(
      Layer.merge(userRepoLayer, orderRepoLayer),
      fakeDatabaseLayer,
    ),
  );

  //-----------------------------------------------------------------

  const program = (id: number) =>
    Effect.gen(function* () {
      const svc = yield* UserSvc;
      return yield* svc.find(id);
    });

  const test = Effect.provide(program(10), fakeAppLayer);
  Effect.runSyncExit(test);

  expect(closeSpy).toHaveBeenCalledTimes(1);
});

it('closes the database after program interrupt', async () => {
  const closeSpy = vi.fn();
  const openFakeDatabase = Effect.gen(function* () {
    return {
      queryUser: id => Effect.never,
      queryOrder: id => succeed([{ id: 1000, userId: id }]),
      close: () => Effect.sync(closeSpy),
    } satisfies IDatabase;
  });
  const fakeDatabaseLayer = Layer.effect(
    Database,
    Effect.acquireRelease(openFakeDatabase, db => db.close()),
  );
  const fakeAppLayer = Layer.provide(
    userSvcLayer,
    Layer.provide(
      Layer.merge(userRepoLayer, orderRepoLayer),
      fakeDatabaseLayer,
    ),
  );

  //-----------------------------------------------------------------

  const program = (id: number) =>
    Effect.gen(function* () {
      const svc = yield* UserSvc;
      return yield* svc.find(id);
    });

  const test = Effect.provide(program(10), fakeAppLayer);
  const fiber = Effect.runFork(test);
  await Effect.runPromise(Fiber.interrupt(fiber));

  expect(closeSpy).toHaveBeenCalledTimes(1);
});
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
