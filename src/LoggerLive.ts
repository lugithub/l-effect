import { Effect, Layer, Console } from 'effect';
import { constant, flow } from 'effect/Function';
import { Config } from './Config';
import { Logger } from './Logger';

const x = Effect.gen(function* () {
  const config = yield* Config;
  return {
    log: (message: string) =>
      Effect.gen(function* () {
        const { logLevel } = yield* config.getConfig;
        console.log(`[${logLevel}] ${message}`);
      }),
  };
});

const y = flow(
  constant(Config),
  Effect.flatMap(a => a.getConfig),
  Effect.flatMap(b =>
    Effect.succeed({
      log: (message: string) => Console.log(`[${b.logLevel}] ${message}`),
    }),
  ),
)();

// Layer<Logger, never, Config>

export const LoggerLive = Layer.effect(
  Logger,

  y,
);
