import { Context, Effect } from 'effect';

export class Database extends Context.Service<
  Database,
  Readonly<{ query: (sql: string) => Effect.Effect<unknown> }>
>()('Database') {}
