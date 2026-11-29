import { Chunk } from 'effect';

let a = [1, 2, 3];

// when a is an array, fromIterable doesn't clone

const chunk = Chunk.fromIterable(a);

const chunkUnsafe = Chunk.fromArrayUnsafe(a);

export const test = () => {
  console.log(Chunk.toReadonlyArray(chunk)); // => [1, 2, 3])

  a[0] = 100;

  console.log(Chunk.toReadonlyArray(chunk)); // => [100, 2, 3])
  console.log(Chunk.toReadonlyArray(chunkUnsafe)); // => [100, 2, 3])
};
