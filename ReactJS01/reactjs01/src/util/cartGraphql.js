import axios from './axios.customize';

const graphqlRequest = async (query, variables = {}) => {
  const res = await axios.post('/v1/graphql', { query, variables });
  if (res?.errors?.length) {
    throw new Error(res.errors[0].message || 'GraphQL error');
  }
  return res?.data;
};

const cartFragment = `
  items { id productId name price quantity selected image }
  totalQuantity
  totalAmount
`;

export const getCartGql = () => graphqlRequest(`
  query {
    cart { ${cartFragment} }
  }
`);

export const addToCartGql = (productId, quantity = 1) => graphqlRequest(`
  mutation AddToCart($productId: ID!, $quantity: Int) {
    addToCart(productId: $productId, quantity: $quantity) { ${cartFragment} }
  }
`, { productId, quantity });

export const updateCartItemGql = (id, quantity) => graphqlRequest(`
  mutation UpdateCart($id: ID!, $quantity: Int!) {
    updateCartItem(id: $id, quantity: $quantity) { ${cartFragment} }
  }
`, { id, quantity });

export const removeCartItemGql = (id) => graphqlRequest(`
  mutation RemoveCart($id: ID!) {
    removeCartItem(id: $id) { ${cartFragment} }
  }
`, { id });

export const selectCartItemsGql = (ids, selected = true) => graphqlRequest(`
  mutation SelectItems($ids: [ID!]!, $selected: Boolean) {
    selectCartItems(ids: $ids, selected: $selected) { ${cartFragment} }
  }
`, { ids, selected });

export const checkoutSelectedGql = (ids = []) => graphqlRequest(`
  mutation Checkout($ids: [ID!]) {
    checkoutSelected(ids: $ids) {
      success
      message
      paidTotal
      itemCount
      cart { ${cartFragment} }
    }
  }
`, { ids });

