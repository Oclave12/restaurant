import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cart from './Cart';

const API = process.env.REACT_APP_API || "http://localhost:4000";

export default function Menu({ tableToken }) {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const SITE_ID = null; // not used in demo

  useEffect(() => {
    // fetch menu for demo: site id 1 unknown so call endpoint that lists all or seeded site
    axios.get(`${API}/api/sites`).catch(()=>{}); // ignore
    // For demo call site id from seed: fetch site list to get the seeded site id
    axios.get(`${API}/api/sites`)
    .then(r => {
      // if API lists sites (not implemented), you can get siteId
    })
    .catch(()=>{});
    // fallback: fetch menu from known site id: we'll try to find any site by hitting menu with seeded site id
    const attempt = async () => {
      try {
        // try site id from seed printed earlier: "Perazim Test Site"
        // We'll attempt to fetch a menu for the first site by probing /api/sites/:id/menu is implemented
      } catch(e) {}
    }
    attempt();
  }, []);

  // For simplicity we show a few hardcoded menu items if API not available
  const demoItems = [
    { id: 'demo-chicken', name:'Chicken Rice', description:'Tasty', price:8.0 },
    { id: 'demo-mango', name:'Mango Juice', description:'Fresh', price:3.0 }
  ];

  function addToCart(item) {
    setCart(prev => {
      const found = prev.find(p=>p.menuItemId===item.id);
      if(found) return prev.map(p => p.menuItemId===item.id ? {...p, qty:p.qty+1}:p);
      return [...prev, { menuItemId:item.id, name:item.name, price:item.price, qty:1, notes:'' }];
    });
  }

  async function placeOrder() {
    if(!tableToken) return alert('No table token provided (scan QR)');
    try {
      const res = await axios.post(`${API}/api/orders`, { token: tableToken, items: cart.map(c=>({ menuItemId: c.menuItemId, qty:c.qty, notes:c.notes })) });
      alert('Order placed! Total: ' + res.data.total);
      setCart([]);
    } catch(err) {
      console.error(err);
      alert('Order failed: ' + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div>
      <div>
        {(menu.length?menu:demoItems).map(it => (
          <div key={it.id} className="menu-item">
            <div>
              <div style={{fontWeight:600}}>{it.name}</div>
              <div style={{fontSize:12}}>{it.description}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontWeight:700}}>${it.price.toFixed(2)}</div>
              <button className="button" onClick={()=>addToCart(it)} style={{marginTop:8}}>Add</button>
            </div>
          </div>
        ))}
      </div>

      <Cart cart={cart} setCart={setCart} placeOrder={placeOrder} />
    </div>
  );
}
