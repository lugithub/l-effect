import { Effect, Array } from 'effect';
// import { map } from 'effect/Array';

const getUser = (id: number): Effect.Effect<User, DatabaseError> =>
  Effect.tryPromise({
    try: () =>
      id <= 1000
        ? Promise.resolve({ id, email: 'email' + id })
        : Promise.reject(id),
    catch: () => new DatabaseError(`getUser ${id} db err`),
  }).pipe(
    Effect.delay('1000 millis'),
    Effect.tap(Effect.log(`getUser ${id} done`)),
  );

const getUsers = (ids: number[]): Effect.Effect<User[], DatabaseError> =>
  Effect.all(Array.map(getUser)(ids), {
    concurrency: 10,
  });

export default getUsers;

class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}

interface User {
  id: number;
  email: string;
}
