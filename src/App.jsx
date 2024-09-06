import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './login';
import Selector from './selector';
import Slot from './slot';
import Admin from './admin';

function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login setLoggedInUser={setLoggedInUser} />} />
        <Route path="/selector" element={<Selector loggedInUser={loggedInUser} />} />
        <Route path="/slot" element={<Slot loggedInUser={loggedInUser} />} />
        <Route path="/admin" element={<Admin/>} />

      </Routes>
    </Router>
  );
}

export default App;
