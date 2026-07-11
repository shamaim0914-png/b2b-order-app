/**
 * mockData.js
 * 카페24 API 키가 없을 때 화면/흐름을 테스트할 수 있도록 제공하는 샘플 데이터입니다.
 * 실제 데이터는 cafe24Client.js가 진짜 API 키가 감지되면 자동으로 대체합니다.
 */
export const mockProducts = [
  {
    product_no: 1001,
    product_name: "1등급 코너 수전 세트 (냉온수 겸용)",
    category: "faucet",
    retail_price: 45000,
    wholesale_price: 29000,
    unit: "1개",
    min_order_qty: 5,
    box_qty: 5,
    stock: 320,
    image: null,
  },
  {
    product_no: 1002,
    product_name: "슬림형 세면대 하부장 (화이트 오크)",
    category: "cabinet",
    retail_price: 128000,
    wholesale_price: 82000,
    unit: "1개",
    min_order_qty: 1,
    box_qty: 1,
    stock: 45,
    image: null,
  },
  {
    product_no: 1003,
    product_name: "샤워헤드 3단 수압조절형",
    category: "accessory",
    retail_price: 19800,
    wholesale_price: 11500,
    unit: "1개",
    min_order_qty: 10,
    box_qty: 10,
    stock: 610,
    image: null,
  },
  {
    product_no: 1004,
    product_name: "절수형 양변기 원피스형",
    category: "sanitaryware",
    retail_price: 210000,
    wholesale_price: 145000,
    unit: "1개",
    min_order_qty: 1,
    box_qty: 1,
    stock: 28,
    image: null,
  },
  {
    product_no: 1005,
    product_name: "욕실 수납 선반 3단 (스테인리스)",
    category: "accessory",
    retail_price: 32000,
    wholesale_price: 19000,
    unit: "1개",
    min_order_qty: 6,
    box_qty: 6,
    stock: 190,
    image: null,
  },
];

export function findMockProduct(productNo) {
  return mockProducts.find((p) => p.product_no === Number(productNo)) || null;
}
