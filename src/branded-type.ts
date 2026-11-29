import { Brand } from 'effect';

type ProductId = number & Brand.Brand<'ProductId'>;

type UserId = number & Brand.Brand<'UserId'>;

const getProductById = (id: ProductId) => {
  // Logic to retrieve product
};

// constructor
const UserId = Brand.nominal<UserId>();

const id = UserId(1);

getProductById(id);
