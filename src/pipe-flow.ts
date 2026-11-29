import { flow, pipe } from 'effect';

const increment = (x: number) => x + 1;
const double = (x: number) => x * 2;
const subtractTen = (x: number) => x - 10;

export const result = (a: number) => pipe(a, increment, double, subtractTen);

export const result2 = flow(increment, double, subtractTen);
