import { Effect, Context, Console, Schedule } from 'effect';
import { fail, succeed, catchTag, tap, flatMap } from 'effect/Effect';
import { flow } from 'effect/Function';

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
      return succeed({
        find: (id: number) =>
          id === 1
            ? succeed([
                { id: 10 + id, amount: 100.2 },
                { id: 10 + id + 1, amount: 101.2 },
              ])
            : id === 2
              ? fail(new DatabaseError(`${id} order db err`))
              : fail(new NotFoundError(`${id} order not found`)),
        close: () => Console.log(`closing order repo ${id}`),
      }).pipe(tap(() => Console.log(`build order repo ${id}`)));
    },
  }),
);

class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}

const openConnection = (): Effect.Effect<
  { userRepo: IUserRepo; orderRepo: IOrderRepo },
  DatabaseError,
  UserRepoFactory | OrderRepoFactory
> =>
  Effect.gen(function* () {
    const factory = yield* UserRepoFactory;
    const repo = yield* factory.build();

    const orderFactory = yield* OrderRepoFactory;
    const orderRepo = yield* orderFactory.build();
    return { userRepo: repo, orderRepo };
  });

const closeConnection = (connection: {
  userRepo: IUserRepo;
  orderRepo: IOrderRepo;
}): Effect.Effect<void> =>
  // connection.close().pipe(tap(() => Console.log('connection closed')));
  flow(
    flatMap(() => Console.log('user connection closed')),
    flatMap(() => connection.orderRepo.close()),
    flatMap(() => Console.log('order connection closed')),
  )(connection.userRepo.close());
// connection.userRepo.close().pipe(flatMap(() => Console.log('connection closed')));

const resource = () => Effect.acquireRelease(openConnection(), closeConnection);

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

const getDashboard = (id: number) =>
  Effect.scoped(
    Effect.flatMap(
      resource(),
      res =>
        Effect.all(
          {
            user: res.userRepo.find(id),
            orders: res.orderRepo.find(id),
          },
          { concurrency: 'unbounded' },
        ),

      // .pipe(
      //   Effect.retry(
      //     Schedule.spaced('5 seconds').pipe(Schedule.upTo({ times: 3 })),
      //   ),
      // ),
    ),
  )
    .pipe(catchTag('NotFoundError', () => succeed(null)))
    .pipe(
      Effect.retry(
        Schedule.spaced('2 seconds').pipe(Schedule.upTo({ times: 3 })),
      ),
    )
    .pipe(Effect.timeout('5 seconds'));

const test = (id: number) => Effect.provide(getDashboard(id), context);

export default test;
