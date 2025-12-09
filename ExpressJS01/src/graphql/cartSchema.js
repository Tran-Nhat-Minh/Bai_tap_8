const { buildSchema } = require('graphql');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  selectCartItems,
  checkoutCart
} = require('../services/cartService');

const schema = buildSchema(`
  type CartItem {
    id: ID!
    productId: ID!
    name: String!
    price: Float!
    quantity: Int!
    selected: Boolean!
    image: String
  }

  type Cart {
    items: [CartItem!]!
    totalQuantity: Int!
    totalAmount: Float!
  }

  type CheckoutResult {
    success: Boolean!
    message: String!
    paidTotal: Float!
    itemCount: Int!
    cart: Cart!
  }

  type Query {
    cart: Cart!
  }

  type Mutation {
    addToCart(productId: ID!, quantity: Int = 1): Cart!
    updateCartItem(id: ID!, quantity: Int!): Cart!
    removeCartItem(id: ID!): Cart!
    selectCartItems(ids: [ID!]!, selected: Boolean = true): Cart!
    checkoutSelected(ids: [ID!]): CheckoutResult!
  }
`);

const root = {
  cart: (_args, context) => {
    const userId = context?.user?._id || "guest";
    return getCart(userId);
  },
  addToCart: async ({ productId, quantity }, context) => {
    const userId = context?.user?._id || "guest";
    return addToCart(userId, productId, quantity);
  },
  updateCartItem: ({ id, quantity }, context) => {
    const userId = context?.user?._id || "guest";
    return updateCartItem(userId, id, quantity);
  },
  removeCartItem: ({ id }, context) => {
    const userId = context?.user?._id || "guest";
    return removeCartItem(userId, id);
  },
  selectCartItems: ({ ids, selected }, context) => {
    const userId = context?.user?._id || "guest";
    return selectCartItems(userId, ids, selected);
  },
  checkoutSelected: ({ ids }, context) => {
    const userId = context?.user?._id || "guest";
    return checkoutCart(userId, ids);
  }
};

module.exports = {
  cartSchema: schema,
  cartRoot: root
};

