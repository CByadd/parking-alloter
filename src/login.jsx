import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs } from 'firebase/firestore';
// import bg from './bg.svg';
import styles from './loader.module.css';

const Login = ({ setLoggedInUser }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // Loading state
  const navigate = useNavigate();

  // Define the specific ID and its target route
  const SPECIAL_ID = 'admin'; // Replace with the actual ID
  const SPECIAL_ROUTE = '/admin'; // Replace with the actual route

  const handleLogin = async () => {
    setLoading(true); // Start loading when button is clicked
    setError(''); // Clear any previous errors

    try {
      const usersCollection = collection(db, 'Users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const user = usersList.find(
        (cred) => cred.id === id && cred.password === password
      );

      if (user) {
        setLoggedInUser(user);

        if (id === SPECIAL_ID) {
          // Redirect to special page if the ID matches
          navigate(SPECIAL_ROUTE);
        } else {
          const assignedSlot = user.assignedSlot;

          if (assignedSlot) {
            navigate('/slot');
          } else {
            navigate('/selectorbox');
          }
        }
      } else {
        setError('Invalid credentials');
      }
    } catch (error) {
      console.error('Error during login: ', error);
      setError('An error occurred during login.');
    } finally {
      setLoading(false); // Stop loading after the process is complete
    }
  };

  return (
    <div className="login_main_box">
      {/* Show loading spinner if loading is true */}
      {loading && (
        <div className={styles.loading_ring}>
          <div className={styles.lds_ring}>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>
      )}
      {/* <img src={bg} alt="background" className="bg" /> */}
      <h2>Login</h2>
      <input
        type="text"
        placeholder="ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
        disabled={loading} // Disable input while loading
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading} // Disable input while loading
      />
      <button onClick={handleLogin} disabled={loading}>
        {loading ? 'Loading...' : 'Login'} {/* Change button text during loading */}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
};

export default Login;
