import { Effect } from 'effect';
import { Console } from 'effect';
import { succeed, tap } from 'effect/Effect';

class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';
}

interface Connection {
  readonly query: (sql: string) => Effect.Effect<string, DatabaseError>;
  readonly close: () => Effect.Effect<void>;
}

const openConnection = (
  host: string,
): Effect.Effect<Connection, DatabaseError> =>
  Effect.tryPromise({
    try: () =>
      host === 'host-a'
        ? Promise.resolve({
            query: (sql: string) => succeed(`${sql} succeed`),
            close: () => succeed(void 0),
          })
        : Promise.reject(),
    catch: () => new DatabaseError(`${host} db err`),
  });

const closeConnection = (connection: Connection): Effect.Effect<void> =>
  connection.close().pipe(tap(() => Console.log('connection closed')));

const resource = (host: string) =>
  Effect.acquireRelease(openConnection(host), closeConnection);

const queryDatabase =
  (host: string) =>
  (sql: string): Effect.Effect<string, DatabaseError> =>
    Effect.scoped(Effect.flatMap(resource(host), res => res.query(sql)));

export default queryDatabase;
