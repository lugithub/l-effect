// Generator<YieldType, ReturnType, NextType>
function* example(): Generator<number, number, number> {
  const x = 100;
  console.log('run 1');
  yield 1;
  console.log('resume from 1');
  yield 2;
  console.log('resume from 2');
  yield 3;
  console.log('resume from 3');
  console.log('x', x);
  return 0;
}

const generator = example();
generator.next();
generator.next();
console.log(generator.next());
console.log(generator.next());

// for (const value of example()) {
//   console.log(value);
// }

// const my = (f: () => Generator<number, void, number>) => {
//   const it = f();
//   const a1 = it.next();
//   const a2 = it.next();
//   return String(a1.value) + String(a2.value);
// };

// console.log(my(example));
