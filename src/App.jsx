import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './login';
import Selector from './selector';
import Slot from './slot';
import Admin from './admin';
import SelectorBox from './selectorBox';

function App() {
  const [loggedInUser, setLoggedInUser,selectedSlot] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login setLoggedInUser={setLoggedInUser} />} />
        <Route path="/selector" element={<Selector loggedInUser={loggedInUser} />} />
        <Route path="/selectorbox" element={<SelectorBox loggedInUser={loggedInUser} />} />
        <Route path="/slot" element={<Slot loggedInUser={loggedInUser} select={selectedSlot}/>} />
        <Route path="/admin" element={<Admin/>} />
        

      </Routes>
    </Router>
  );
}

export default App;
