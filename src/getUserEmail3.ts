import { Context, Effect, Layer, pipe } from 'effect';
import { catchTag, fail, map, succeed } from 'effect/Effect';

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
class UserRepository extends Context.Service<
  UserRepository,
  {
    readonly findById: (id: number) => Effect.Effect<User, NotFoundError | DatabaseError>;
  }
>()('UserRepository') {}

export const context = Context.empty().pipe(
  Context.add(UserRepository, {
    findById: (id: number) =>
      id === 1
        ? succeed({ id, email: 'myemail@f.com' })
        : fail(new NotFoundError(`user ${id} not found`)),
  })
);

export const UserRepositoryLive = Layer.succeed(UserRepository, {
  findById: (id: number) =>
    id === 1
      ? Effect.succeed({
          id: 1,
          email: 'alice@example.com',
        })
      : id === 2
        ? Effect.fail(new NotFoundError())
        : Effect.fail(new DatabaseError()),
});

export const getUserEmail = (id: number): Effect.Effect<string, DatabaseError> =>
  Effect.provide(
    Effect.gen(function* () {
      const r = yield* UserRepository;
      const email = yield* pipe(
        r.findById(id),
        map(a => a.email),
        catchTag('NotFoundError', () => succeed('unknown@example.com'))
      );
      return email;
    }),
    UserRepositoryLive
  );
