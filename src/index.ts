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
  catchTag,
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

// import test from './layer.succeed';
// import test from './getDashboard2';
// import test from './getDashboard';
// import test from './findUserSafe';
// import test from './acquireRelease';
// import test from './timeout';
// import test from './retry';
// import test from './concurrency1000';
// import test from './concurrency';
import { getUserEmail } from './getUserEmail3';
// import getUserEmail, { context, UserRepositoryLive, UserRepositoryLive2 } from './getUserEmailR';
// import { test } from './getUserOrderTotal';
// import { test } from './getUserEmail';
// import { test } from './redacted';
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

// NodeRuntime.runMain(test(succeed(0)).pipe(flatMap(Console.log)));
// NodeRuntime.runMain(test(succeed(1)).pipe(flatMap(Console.log)));
// NodeRuntime.runMain(test(succeed(2)).pipe(flatMap(Console.log)));

// NodeRuntime.runMain(test(1).pipe(flatMap(Console.log)));

// const program = Effect.provide(getUserEmail(1), context);
// const program = Effect.provide(getUserEmail(1), UserRepositoryLive);
// const program = Effect.provide(getUserEmail(1), UserRepositoryLive2);

// NodeRuntime.runMain(program.pipe(flatMap(Console.log)));
// NodeRuntime.runMain(Effect.provide(getUserEmail(2), context).pipe(flatMap(Console.log)));

// NodeRuntime.runMain(getUserEmail(2).pipe(flatMap(Console.log)));

// NodeRuntime.runMain(test(1).pipe(flatMap(Console.log)));

// const userIds: number[] = Array.from({ length: 1000 }, (_, i) => i + 1);
// NodeRuntime.runMain(test(userIds).pipe(flatMap(Console.log)));

// NodeRuntime.runMain(test(2).pipe(flatMap(Console.log)));

// NodeRuntime.runMain(test('host-a')('get user').pipe(flatMap(Console.log)));
// NodeRuntime.runMain(test('host-b')('get user').pipe(flatMap(Console.log)));

// NodeRuntime.runMain(test(1).pipe(flatMap(Console.log)));
// NodeRuntime.runMain(test(2).pipe(flatMap(Console.log)));
// NodeRuntime.runMain(test(3).pipe(flatMap(Console.log)));

// import test from './layer.effect';
// import test from './layer.provide';
// import test from './layer.merge';
// import test from './layer.merge.2';
// import test from './layer.shared';
// import test from './layer.test';
import test from './layer.2.test';

// NodeRuntime.runMain(test.pipe(flatMap(Console.log)));
test();
