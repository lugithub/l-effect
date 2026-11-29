import { Effect, Layer } from 'effect';
import { Config } from './Config';

// Layer<Config, never, never>

export const ConfigLive = Layer.succeed(Config, {
  getConfig: Effect.succeed({
    logLevel: 'INFO',
    connection: 'mysql://username:password@hostname:port/database_name',
  }),
});
