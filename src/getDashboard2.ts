import { Option, Exit, Effect, Context, Console, pipe, Cause } from 'effect';
import { fail, succeed, tap, map, exit, flatMap } from 'effect/Effect';

const getDashboard = (id: number) =>
  Effect.scoped(
    pipe(
      resource(),
      Effect.flatMap(res =>
        Effect.all(
          {
            user: res.userRepo.find(id).pipe(exit),
            orders: res.orderRepo.find(id).pipe(exit),
          },
          { concurrency: 'unbounded' },
        ),
      ),

      flatMap(({ user, orders }) => {
        const x = getErrors(user);
        const y = getErrors(orders);

        return [...x, ...y].find(a => a._tag === 'NotFoundError') !== void 0
          ? succeed(null)
          : [...x, ...y].find(a => a._tag === 'DatabaseError') !== void 0
            ? fail([...x, ...y])
            : succeed({
                user: getSuccess(user),
                order: getSuccess(orders),
              });
      }),
    ),
  );

const getErrors = <A, E>(result: Exit.Exit<A, E>): E[] =>
  Option.match(Exit.getCause(result), {
    onNone: () => [],
    onSome: cause =>
      cause.reasons.filter(Cause.isFailReason).map(reason => reason.error),
  });

const getSuccess = <A, E>(result: Exit.Exit<A, E>): A | undefined =>
  Option.match(Exit.getSuccess(result), {
    onNone: () => void 0,
    onSome: a => a,
  });

// Declaring a service key
class UserRepoFactory extends Context.Service<
  UserRepoFactory,
  IRepoFactory<IUserRepo>
>()('UserRepoFactory') {}

class OrderRepoFactory extends Context.Service<
  OrderRepoFactory,
  IRepoFactory<IOrderRepo>
>()('OrderRepoFactory') {}

let userRepoConnectionId = 0;
let orderRepoConnectionId = 0;
const context = Context.empty().pipe(
  Context.add(UserRepoFactory, {
    build: () => {
      const id = userRepoConnectionId++;
      return succeed({
        find: (id: number) =>
          id === 1
            ? succeed({ id, email: `email ${id}` })
            : id === 2
              ? fail(new DatabaseError(`${id} db err`))
              : fail(new NotFoundError(`${id} not found`)),
        close: () => Console.log(`closing repo ${id}`),
      }).pipe(tap(() => Console.log(`build repo ${id}`)));
    },
  }),
  Context.add(OrderRepoFactory, {
    build: () => {
      const id = orderRepoConnectionId++;
      // return fail(new DatabaseError(`${id} order: build err`));
      return succeed({
        find: (id: number) =>
          id === 1
            ? succeed([
                { id: 10 + id, amount: 100.2 },
                { id: 10 + id + 1, amount: 101.2 },
              ])
            : id === 2
              ? fail(new DatabaseError(`${id} order: db err`))
              : fail(new NotFoundError(`${id} order: not found`)),
        close: () => Console.log(`closing order repo ${id}`),
      }).pipe(tap(() => Console.log(`build order repo ${id}`)));
    },
  }),
);

class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}

const resource = () =>
  Effect.gen(function* () {
    const factory = yield* UserRepoFactory;
    const userRepo = yield* Effect.acquireRelease(factory.build(), userRepo =>
      userRepo.close(),
    );

    const orderFactory = yield* OrderRepoFactory;
    const orderRepo = yield* Effect.acquireRelease(
      orderFactory.build(),
      orderRepo => orderRepo.close(),
    );

    return { userRepo, orderRepo };
  });

interface IRepoFactory<TRepo> {
  readonly build: () => Effect.Effect<TRepo, DatabaseError>;
}

interface IUserRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<User, DatabaseError | NotFoundError>;
  readonly close: () => Effect.Effect<void>;
}

interface IOrderRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<Order[], DatabaseError | NotFoundError>;
  readonly close: () => Effect.Effect<void>;
}

interface User {
  id: number;
  email: string;
}

interface Order {
  id: number;
  amount: number;
}

class NotFoundError extends Error {
  readonly _tag = 'NotFoundError';
}

const test = (id: number) => Effect.provide(getDashboard(id), context);

export default test;
