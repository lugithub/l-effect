import { Console, Effect, Layer } from 'effect';
import { Service } from 'effect/Context';
import { fail, succeed, tap } from 'effect/Effect';

let userRepoConnectionId = 0;
const userRepoFactory = {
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
};

const program = Effect.gen(function* () {
  const f = yield* UserRepoFactory;
  const repo = yield* f.build();
  return repo;
});

// Declaring a service key
class UserRepoFactory extends Service<
  UserRepoFactory,
  IRepoFactory<IUserRepo>
>()('UserRepoFactory') {}
const userRepoFactoryLayer = Layer.succeed(
  UserRepoFactory,
  UserRepoFactory.of(userRepoFactory),
);

const test = Effect.provide(program, userRepoFactoryLayer);

export default test;

interface IRepoFactory<TRepo> {
  readonly build: () => Effect.Effect<TRepo, DatabaseError>;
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
