import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { cartProps, Actions } from './cart.interface';


export const useCartStore = create(
    persist<Actions & {cartItems: cartProps[]}>(
        (set,get) => ({
            cartItems: [],
            addToCart:(cartItem: cartProps) => {
                const cartItems = get().getCart();
                const existingItem = cartItems.find(item => item.productId === cartItem.productId && item.variantId === cartItem.variantId);
                if (existingItem) {
                    // Update the quantity of the existing item
                    set({ 
                        cartItems: cartItems.map(item => 
                            item.productId === cartItem.productId  && item.variantId === cartItem.variantId
                                ? { ...item, quantity: item.quantity + cartItem.quantity }
                                : item
                        ) 
                    });
                    // Need to create the cart component and let it reflect the changes
                } else {
                    const newItem = {
                        ...cartItem,
                        dateCreated: new Date().toISOString(),
                    };
                    // Need to create the cart component and let it reflect the changes
                    set({ cartItems: [...cartItems, newItem] });
                }
            },

            // Keyed by variant id so sizes of the same product are tracked separately
            updateItemQuantity(variantId, quantity) {
                if(quantity < 1){
                    get().removeItem(variantId);
                    return;
                }

                set({ cartItems: get().getCart().map(item =>
                    item.variantId === variantId
                        ? { ...item, quantity: quantity }
                        : item
                ) });
            },

            removeItem: (id: string) => {
                // use variant id to remove the item from the cart
                const cartItems = get().getCart();
                const updatedCart = cartItems.filter(item => item.variantId !== id);
                set({cartItems: updatedCart});
            },

            clearCart: () => {
                set({ cartItems: [] });
            },

            getCart: () => {
                return get().cartItems;
            },




        }),{
            name: 'cart-storage',
            // changed cart storage to session storage due to high flunctuation of cart prices and exchange rates
            storage: createJSONStorage(() => sessionStorage),
        }
)
)

