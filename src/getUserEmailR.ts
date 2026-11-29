import { Context, Effect, Layer } from 'effect';
import { fail, succeed } from 'effect/Effect';

interface User {
  id: number;
  email: string;
}
class NotFoundError extends Error {
  readonly _tag = 'NotFoundError';
}
class UserRepository extends Context.Service<
  UserRepository,
  {
    readonly findById: (id: number) => Effect.Effect<User, NotFoundError>;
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
      : Effect.fail(new NotFoundError()),
});
export const UserRepositoryLive2 = Layer.effect(
  UserRepository,
  succeed({
    findById: (id: number) =>
      id === 1
        ? Effect.succeed({
            id: 1,
            email: 'alice@example.com',
          })
        : Effect.fail(new NotFoundError()),
  })
);

const getUserEmail = (id: number) =>
  Effect.gen(function* () {
    const repo = yield* UserRepository;
    const u = yield* repo.findById(id);
    return u.email;
  });

export default getUserEmail;
