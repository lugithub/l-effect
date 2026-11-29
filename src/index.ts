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
import { test } from './getUserOrderTotal';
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

NodeRuntime.runMain(test(1).pipe(flatMap(Console.log)));
NodeRuntime.runMain(
  test(2).pipe(
    catchTag('DatabaseError', () => succeed('user 2 db error')),
    flatMap(Console.log)
  )
);
NodeRuntime.runMain(
  test(3).pipe(
    catchTag('NotFoundError', () => succeed('user 3 not found')),
    flatMap(Console.log)
  )
);
