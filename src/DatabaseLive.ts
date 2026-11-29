import { Effect, Layer, Console } from 'effect';
import { constant, flow } from 'effect/Function';
import { Config } from './Config';
import { Logger } from './Logger';
import { Database } from './Database';

const x = flow(
  constant(Config),
  Effect.flatMap(a => a.getConfig),
  Effect.flatMap(b =>
    flow(
      constant(Logger),

      Effect.flatMap(a =>
        Effect.succeed({
          query: flow(
            (sql: string) => a.log(`${sql}`),
            Effect.flatMap(() =>
              Effect.succeed({ result: `Results from ${b.connection}` }),
            ),
          ),
        }),
      ),
    )(),
  ),
)();

const y = Effect.gen(function* () {
  const config = yield* Config;
  const logger = yield* Logger;
  return {
    query: (sql: string) =>
      Effect.gen(function* () {
        yield* logger.log(`Executing query: ${sql}`);
        const { connection } = yield* config.getConfig;
        return { result: `Results from ${connection}` };
      }),
  };
});

export const DatabaseLive = Layer.effect(Database, x);
