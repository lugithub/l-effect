import { Redacted, Effect } from 'effect';

// Create a redacted API key
const API_KEY = Redacted.make('1234567890', { label: '*' });

export const test = () => {
  console.log(API_KEY);
  console.log(Redacted.value(API_KEY));
};
