import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs } from 'firebase/firestore';

const Slot = ({ loggedInUser }) => {
  const [userSlot, setUserSlot] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate(); // Use navigate hook

  useEffect(() => {
    const fetchSlotData = async () => {
      try {
        const parkingCollection = collection(db, 'parkingSlots');
        const parkingSnapshot = await getDocs(parkingCollection);
        const parkingList = parkingSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Find the slot assigned to the logged-in user
        const assignedSlot = parkingList.find(slot => slot.assignedTo === loggedInUser.id);
        setUserSlot(assignedSlot);
      
      } catch (error) {
        console.error('Error fetching slot data: ', error);
        setError('An error occurred while fetching slot data.');
      }
    };

    fetchSlotData();
  }, [loggedInUser.id]);

  const handleButtonClick = () => {
    navigate('/selectorbox'); // Navigate to another page on button click
  };

  return (
    <div className='slotcontainer'>
      <h2>Confirmation Successful!</h2>
      <h3>Your Parking Slot has been successfully Registered in the Database</h3>
      <button onClick={handleButtonClick}>View</button>
    </div>
  );
};

export default Slot;
