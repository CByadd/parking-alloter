import { useState, useEffect } from 'react';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs } from 'firebase/firestore';

const Slot = ({ loggedInUser }) => {
  const [userSlot, setUserSlot] = useState(null);
  const [error, setError] = useState('');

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

  return (
    <div>
      <h2>Your Parking Slot</h2>
      {error && <p>{error}</p>}
      {userSlot ? (
        <p>Slot: {userSlot.name} (No: {userSlot.number})</p>
      ) : (
        <p>No slot assigned yet.</p>
      )}
    </div>
  );
};

export default Slot;
