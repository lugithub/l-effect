import { Console, Effect, Layer } from 'effect';
import { constant, flow } from 'effect/Function';
import { Logger } from './Logger';
import { ConfigLive } from './ConfigLive';
import { LoggerLive } from './LoggerLive';
import { Config } from './Config';
import { Database } from './Database';
import { DatabaseLive } from './DatabaseLive';

// const program = flow(
//   constant(Config),
//   Effect.flatMap(a => a.getConfig),
//   Effect.flatMap(b => Console.log(b)),
// );

// export const test = async () =>
//   await Effect.runPromise(Effect.provide(program(), ConfigLive));

// const program = flow(
//   constant(Logger),
//   Effect.flatMap(a => a.log('hio')),
// );

// export const test = async () =>
//   await Effect.runPromise(
//     Effect.provide(program(), Layer.provide(LoggerLive, ConfigLive)),
//   );

const AppConfigLive = Layer.merge(ConfigLive, LoggerLive)
  .pipe(Layer.provide(ConfigLive))
  .pipe(
    Layer.tap(ctx => Console.log(`layer acquisition succeeded with:\n${ctx}`)),
  );

const program = flow(
  constant(Database),
  Effect.flatMap(a => a.query('SELECT * FROM users')),
  Effect.flatMap(b => Console.log(b)),
);

export const test = Effect.provide(
  program(),
  Layer.provide(DatabaseLive, AppConfigLive),
);
