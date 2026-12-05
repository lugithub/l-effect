import { Console, Effect, Layer } from 'effect';
import { Service } from 'effect/Context';
import { succeed } from 'effect/Effect';

class Database extends Service<Database, IDatabase>()('Database') {}

class UserRepo extends Service<UserRepo, IUserRepo>()('UserRepo') {}

interface IDatabase {
  queryUser: (id: number) => Effect.Effect<User, DatabaseError | NotFoundError>;
  close: () => Effect.Effect<void>;
}

let dbId = 0;
const databaseLayer = Layer.succeed(
  Database,
  Database.of({
    queryUser: id => succeed({ id, email: `email ${id}` }),
    close: () => Console.log(`db ${dbId} connected`),
  }),
);

const makeUserRepo = Effect.gen(function* () {
  const db = yield* Database;

  return {
    find: (id: number) => db.queryUser(id),
    close: () => db.close(),
  } satisfies IUserRepo;
});
const userRepoLayer = Layer.effect(UserRepo, makeUserRepo);

interface IUserRepo {
  readonly find: (
    id: number,
  ) => Effect.Effect<User, DatabaseError | NotFoundError>;
  readonly close: () => Effect.Effect<void>;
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

//-----------------------------------------------------------------

const program = (id: number) =>
  Effect.gen(function* () {
    const repo = yield* UserRepo;
    return yield* repo.find(id);
  });

const test = Effect.provide(
  program(100),
  Layer.provide(userRepoLayer, databaseLayer),
);

export default test;
