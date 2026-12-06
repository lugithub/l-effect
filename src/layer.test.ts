import { Cause, Effect, Exit, Layer, Option } from 'effect';
import { Service } from 'effect/Context';
import { fail, map, succeed } from 'effect/Effect';
import { vi, expect, it } from 'vitest';

class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}
class UserRepo extends Service<UserRepo, IUserRepo>()('UserRepo') {}
class UserSvc extends Service<UserSvc, IUserSvc>()('UserSvc') {}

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

const userRepoLayer = Layer.succeed(UserRepo, {
  find: (id: number) =>
    id === 404
      ? fail(new NotFoundError(`${id} not found`))
      : succeed({ id, email: `email ${id}` }),
} satisfies IUserRepo);
const orderRepoLayer = Layer.succeed(OrderRepo, {
  find: (id: number) => succeed([{ id: 100 + id, userId: id }]),
} satisfies IOrderRepo);
const userSvcLayer = Layer.effect(UserSvc, makeUserSvc);

const appLayer = Layer.provide(
  userSvcLayer,
  Layer.merge(userRepoLayer, orderRepoLayer),
);

//-----------------------------------------------------------------

const program = (id: number) =>
  Effect.gen(function* () {
    const svc = yield* UserSvc;

    return yield* svc.find(id);
  });

const successTest = Effect.exit(Effect.provide(program(10), appLayer));
const failureTest = Effect.exit(Effect.provide(program(404), appLayer));

const getErrors = <A, E>(result: Exit.Exit<A, E>): E[] =>
  Option.match(Exit.getCause(result), {
    onNone: () => [],
    onSome: cause =>
      cause.reasons.filter(Cause.isFailReason).map(reason => reason.error),
  });

// const test = Effect.all([successTest, failureTest]).pipe(
//   map(a => assert.equal(getErrors(a[1])[0]?._tag, 'NotFoundError')),
// );

it('aaa', () => {
  const test = Effect.gen(function* () {
    const [success, failure] = yield* Effect.all([successTest, failureTest]);

    expect(Exit.isSuccess(success)).toBe(true);
    expect(Exit.isFailure(failure)).toBe(true);
    expect(getErrors(failure)[0]?._tag).toEqual('NotFoundError');
  });
  Effect.runSync(test);
});

//-----------------------------------------------------------------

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
