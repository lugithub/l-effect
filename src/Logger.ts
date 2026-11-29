import { Effect, Context } from 'effect';

export class Logger extends Context.Service<
  Logger,
  Readonly<{ log: (message: string) => Effect.Effect<void> }>
>()('Logger') {}
