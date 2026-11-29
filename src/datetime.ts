import { DateTime, Effect } from 'effect';

export const test = Effect.gen(function* () {
  const a = yield* DateTime.now;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short',
  });
  console.log(formatter.format(a.epochMilliseconds));

  return a;
});
