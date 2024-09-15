import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import bg from './bg.svg';
import styles from './loader-selector.module.css';

const Selector = ({ loggedInUser }) => {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [parkingData, setParkingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false); // Animation state
  const navigate = useNavigate();
  

  useEffect(() => {
    const fetchParkingData = async () => {
      try {
        const parkingCollection = collection(db, 'parkingSlots');
        const allottedCollection = collection(db, 'AllottedSlots');

        // Fetch parking slots
        const parkingSnapshot = await getDocs(parkingCollection);
        const parkingList = parkingSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Fetch allotted slots and check if the user has one already
        const allottedSnapshot = await getDocs(allottedCollection);
        const allottedList = allottedSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const userAllotted = allottedList.find(user => user.id === loggedInUser.id);
        if (userAllotted) {
          setSelectedSlot(userAllotted.parkingSlot);
        }

        setParkingData(parkingList);
      } catch (error) {
        console.error('Error fetching parking data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchParkingData();
  }, [loggedInUser.id]);

  const handleSlotGeneration = async () => {
    if (selectedSlot) return;



    try {
      const availableSlots = parkingData.filter(slot => !slot.assigned);

      if (availableSlots.length === 0) {
        alert('No available slots left.');
        setAnimating(false); // Stop animation
        return;
      }

      const randomIndex = Math.floor(Math.random() * availableSlots.length);
      const selected = availableSlots[randomIndex];

      setSelectedSlot(selected);

      const slotDoc = doc(db, 'parkingSlots', selected.id);
      await updateDoc(slotDoc, {
        assigned: true,
        user: loggedInUser.id
      });

      const allottedCollection = collection(db, 'AllottedSlots');
      await addDoc(allottedCollection, {
        id: loggedInUser.id,
        username: loggedInUser.username,
        parkingSlot: selected
      });

      const userDoc = doc(db, 'users', loggedInUser.id);
      await updateDoc(userDoc, {
        assignedSlot: selected
      });

      navigate('/slot');
    } catch (error) {
      console.error('Error generating slot:', error);
    } finally {
      setAnimating(false); // Stop animation
    }


    
  };

  return (
    <div className="selector_main_con">
      <img src={bg} alt="img" className="bg" />

      
      {loading ? (
        <div className={styles.loading_ring}>
          <div className={styles.lds_ring}>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>
      ) : selectedSlot ? (
        <>
        <h4>{loggedInUser.username}</h4>
          <h2>Your Generated Parking Lot</h2>
          <p>
            <a>{selectedSlot.name}</a> <a>(No: {selectedSlot.number})</a>
          </p>
        </>
      ) : (
        <>
        <h4>{loggedInUser.username}</h4>
          <h3>Generate a Parking Slot</h3>
          
          <span>
            <img
              src="https://cdn-icons-png.flaticon.com/128/15561/15561506.png"
              alt="img"
            />
            <button 
             
              onClick={handleSlotGeneration} 
             
            >
             Generate
            </button>
          </span>
        </>
      )}
    </div>
  );
};

export default Selector;
