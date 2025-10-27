import React, { useEffect, useState } from 'react';
import Menu from './components/Menu';
import Cart from './components/Cart';

const API = process.env.REACT_APP_API || "http://localhost:4000";

function App(){
  // We expect the table token to be passed in the URL as ?t=TOKEN
  const params = new URLSearchParams(window.location.search);
  const t = params.get('t');
  const [siteId, setSiteId] = useState(null);

  useEffect(() => {
    // In real implementation we might decode token to get siteId (server does)
    // For demo we do nothing here
  }, []);

  return (
    <div className="container">
      <h1>Menu (Table)</h1>
      {!t && <div style={{padding:10, background:'#fee', borderRadius:6}}>No table token found - for demo use <strong>?t=demo-token</strong></div>}
      <Menu tableToken={t} />
    </div>
  );
}

export default App;
