import { faker } from '@faker-js/faker';

const database = { products: [] };

for (let i = 1; i <= 300; i++) {
  database.products.push({
    id: i,
    name: faker.commerce.productName(),
    description: faker.lorem.sentences(),
    price: faker.commerce.price(),
    imageUrl: 'https://source.unsplash.com/1600x900/?product',
    quantity: faker.number.int({ min: 0, max: 100 })
  });
}

console.log(JSON.stringify(database));