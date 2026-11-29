import { Equal, Hash, HashSet } from 'effect';

// Define a custom class that implements the Equal interface
class Person implements Equal.Equal {
  constructor(
    readonly id: number,
    readonly name: string,
    readonly age: number,
  ) {}

  // Two Person instances are equal if their id, name, and age match
  [Equal.symbol](that: Equal.Equal): boolean {
    if (that instanceof Person) {
      return (
        Equal.equals(this.id, that.id) &&
        Equal.equals(this.name, that.name) &&
        Equal.equals(this.age, that.age)
      );
    }
    return false;
  }

  // Hash code is based on the id (must match the equality logic)
  [Hash.symbol](): number {
    return Hash.hash(this.id);
  }
}

export const test = () => {
  // Add two different instances with the same content
  const set = HashSet.empty().pipe(
    HashSet.add(new Person(1, 'Alice', 30)),
    HashSet.add(new Person(1, 'Alice', 40)),
  );

  // Only one instance is kept
  console.log(HashSet.size(set));
  HashSet.size(set); // => 1

  console.log(HashSet.has(new Person(1, 'Alice', 40))(set));
};
