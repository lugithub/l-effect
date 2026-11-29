import { Effect, flow } from 'effect';
import { catchTag, flatMap, match, succeed } from 'effect/Effect';

const findUser = (
  id: number,
): Effect.Effect<User, NotFoundError | DatabaseError> =>
  id === 1
    ? Effect.succeed({ id: 1, email: 'alice@example.com' })
    : id === 2
      ? Effect.fail(new DatabaseError('Db err'))
      : Effect.fail(new NotFoundError('User not found'));

const getEmail = (user: User): Effect.Effect<string> =>
  Effect.succeed(user.email);

const getUserEmail: (
  self: Effect.Effect<number>,
) => Effect.Effect<string, DatabaseError> = flow(
  flatMap(findUser),
  flatMap(getEmail),
  // match({
  //   onFailure: e => 'unknown@example.com',
  //   onSuccess: a => a,
  // }),
  catchTag('NotFoundError', e => succeed('unknown@example.com')),
);

export const test = getUserEmail;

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
