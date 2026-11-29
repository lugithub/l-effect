import { Effect, Context, Console, flow, pipe, Option } from 'effect';
import { constant } from 'effect/Function';

// Declaring a service key
class Random extends Context.Service<
  Random,
  { readonly next: Effect.Effect<number> }
>()('MyRandomService') {}

class Logger extends Context.Service<
  Logger,
  {
    readonly log: (message: string) => Effect.Effect<void>;
  }
>()('MyLoggerService') {}

const context = Context.empty().pipe(
  Context.add(Random, { next: Effect.sync(() => Math.random()) }),
  Context.add(Logger, {
    log: message => Effect.sync(() => console.log('Logger', message)),
  }),
);

const contextOption = Context.empty().pipe(
  //   Context.add(Random, { next: Effect.sync(() => Math.random()) }),
  Context.add(Logger, {
    log: message => Effect.sync(() => console.log('Logger', message)),
  }),
);

// one service

// const program = Random.pipe(
//   Effect.flatMap(random => random.next),
//   Effect.flatMap(randomNumber => Console.log(`random number: ${randomNumber}`)),
// );
// export const test = async () =>
//   await Effect.runPromise(
//     Effect.provideService(program(), Random, { next: Effect.succeed(42) }),
//   );

// multiple services

const program2 = flow(
  constant(Random),
  Effect.flatMap(random => random.next),
  Effect.flatMap(randomNumber =>
    flow(
      constant(Logger),
      Effect.flatMap(a => a.log(String(randomNumber))),
    )(),
  ),
);

// export const test = async () =>
//   await Effect.runPromise(Effect.provide(program(), context));

// optional service

const program = flow(
  constant(Effect.serviceOption(Random)),
  Effect.flatMap(
    random =>
      Option.match(random, {
        onNone: constant(Effect.succeed(0)),
        onSome: a => a.next,
      }),
    // Option.isNone(random) ? Effect.succeed(0) : random.value.next,
  ),
  Effect.flatMap(randomNumber =>
    flow(
      constant(Logger),
      Effect.flatMap(a => a.log(String(randomNumber))),
    )(),
  ),
);

export const test = async () =>
  await Effect.runPromise(Effect.provide(program(), contextOption));

// dependency
