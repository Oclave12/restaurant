import React from 'react';

export default function Cart({ cart, setCart, placeOrder }) {
  const subtotal = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  const tax = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);

  function changeQty(id, delta) {
    setCart(prev => prev.map(it => it.menuItemId===id ? {...it, qty: Math.max(1, it.qty+delta)} : it));
  }

  return (
    <div className="cart">
      <h3>Your Cart</h3>
      {cart.length===0 && <div>No items yet</div>}
      {cart.map(it => (
        <div key={it.menuItemId} style={{display:'flex', justifyContent:'space-between', margin:'6px 0'}}>
          <div>{it.name} x {it.qty}</div>
          <div>
            <button onClick={()=>changeQty(it.menuItemId, -1)}>-</button>
            <button onClick={()=>changeQty(it.menuItemId, +1)}>+</button>
          </div>
        </div>
      ))}
      <div style={{marginTop:8}}>Subtotal: ${subtotal.toFixed(2)}</div>
      <div>Tax: ${tax.toFixed(2)}</div>
      <div style={{fontWeight:700}}>Total: ${total.toFixed(2)}</div>
      <div style={{marginTop:10}}>
        <button className="button" onClick={placeOrder} disabled={cart.length===0}>Pay & Place Order</button>
      </div>
    </div>
  );
}
