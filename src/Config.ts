import { Effect, Context } from 'effect';

// service key

export class Config extends Context.Service<
  Config,
  Readonly<{
    getConfig: Effect.Effect<
      Readonly<{
        logLevel: string;
        connection: string;
      }>
    >;
  }>
>()('Config') {}
