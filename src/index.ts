import { NodeRuntime } from '@effect/platform-node';
import { Console, Schedule, pipe, flow, Fiber, Effect } from 'effect';
import {
  fail,
  succeed,
  suspend,
  catch as catchE,
  andThen,
  flatMap,
  promise,
  repeat,
  scoped,
} from 'effect/Effect';
import { log } from 'effect/Console';
// import { test } from './service.js';
// import { test } from './layer';
// import { program, p2 } from './style';
// import { p5 } from './suspend';
// import { program } from './match';
// import { program } from './generator';
// import { spaced } from 'effect/Schedule';
// import { program3 } from './functor';
// import { program4 } from './monad';
import { program5 } from './firstPipeline';
import { test } from './redacted';
// import { test } from './option';
// import { test } from './hashset';
// import { test } from './datetime';
// import { test } from './chunk';

// NodeRuntime.runMain, Effect.runFork+Fiber.interrupt call finalizer
// NodeRuntime.runMain(program);

// Effect.runSync(program);

// runSyncExit, runPromise, runPromiseExit does not call finalizer
// Effect.runPromiseExit(program);

// const fiber = Effect.runFork(program);
// setTimeout(() => {
//   Effect.runFork(Fiber.interrupt(fiber));
// }, 500);

// const x = fail('my error')
//   .pipe(catchE(e => succeed(`recovered from ${e}`)))
//   .pipe(a => Console.log(a));

// NodeRuntime.runMain(
//   fail('my error')
//     .pipe(catchE(e => succeed(`recovered from ${e}`)))
//     .pipe(andThen(a => Console.log(a))),
// );

// NodeRuntime.runMain(p5(1));

// NodeRuntime.runMain(
//   pipe(
//     program,
//     catchE(e => succeed(`recovered from ${e}`)),

//     flatMap(a => Console.log(a)),
//   ),
// );

// const fetchTransactionAmount = promise(() => Promise.resolve(100));
// NodeRuntime.runMain(
//   program3(fetchTransactionAmount).pipe(flatMap(a => Console.log(a))),
// );
// NodeRuntime.runMain(
//   program4(fetchTransactionAmount).pipe(flatMap(a => Console.log(a))),
// );

// const fetchTransactionAmount = promise(() => Promise.resolve(100));
// const fetchDiscountRate = promise(() => Promise.resolve(5));

// NodeRuntime.runMain(
//   program5([fetchTransactionAmount, fetchDiscountRate]).pipe(
//     flatMap(a => Console.log(a)),
//   ),
// );

// NodeRuntime.runMain(test);

test();
