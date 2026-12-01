import { Effect, Schedule } from 'effect';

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
  }).pipe(Effect.delay('200 millis'), Effect.tap(Effect.log('fetchData done')));

const fetchDataWithRetry = (id: number): Effect.Effect<Data, ApiError> =>
  fetchData(id).pipe(
    Effect.retry(
      Schedule.spaced('2 seconds').pipe(Schedule.upTo({ times: 3 })),
    ),
  );

export default fetchDataWithRetry;

interface Data {
  id: number;
  email: string;
}
