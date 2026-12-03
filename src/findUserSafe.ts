import { Effect, Context, Console, Schedule } from 'effect';
import { fail, succeed, catchTag, tap, flatMap } from 'effect/Effect';

// Declaring a service key
class UserRepository extends Context.Service<UserRepository, IRepoFactory>()(
  'MyConnectionService',
) {}

let connectionId = 0;
const context = Context.empty().pipe(
  Context.add(UserRepository, {
    build: () => {
      const id = connectionId++;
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
);

class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}

const openConnection = (): Effect.Effect<
  IRepo,
  DatabaseError,
  UserRepository
> =>
  Effect.gen(function* () {
    const factory = yield* UserRepository;
    const repo = yield* factory.build();
    return repo;
  });

const closeConnection = (connection: IRepo): Effect.Effect<void> =>
  // connection.close().pipe(tap(() => Console.log('connection closed')));
  connection.close().pipe(flatMap(() => Console.log('connection closed')));

const resource = () => Effect.acquireRelease(openConnection(), closeConnection);

interface IRepoFactory {
  readonly build: () => Effect.Effect<IRepo, DatabaseError>;
}

interface IRepo {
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

const findUserSafe = (id: number) =>
  Effect.scoped(
    Effect.flatMap(
      resource(),
      res => res.find(id),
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

const test = (id: number) => Effect.provide(findUserSafe(id), context);

export default test;
