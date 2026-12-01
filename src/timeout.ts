import { Effect, Schedule } from 'effect';
import { catchTag, succeed } from 'effect/Effect';

class ApiError extends Error {
  readonly _tag = 'ApiError';
}

const fetchData = (id: number): Effect.Effect<Data, ApiError> =>
  Effect.tryPromise({
    try: () => {
      console.log('calling');
      return id === 1
        ? Promise.resolve({ id, email: 'email' + id })
        : Promise.reject(id);
    },
    catch: () => new ApiError(`fetchData ${id} db err`),
  }).pipe(Effect.delay('4 seconds'), Effect.tap(Effect.log('fetchData done')));

const fetchDataSafe = (id: number): Effect.Effect<Data | null, never> =>
  fetchData(id)
    .pipe(Effect.timeout('3 seconds'))
    .pipe(catchTag('ApiError', () => succeed(null)))
    .pipe(catchTag('TimeoutError', () => succeed(null)));

export default fetchDataSafe;

interface Data {
  id: number;
  email: string;
}
