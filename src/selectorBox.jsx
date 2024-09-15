import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
// import bg from './bg.svg';
import styles from './loader-selector.module.css';

const SelectorBox = ({ loggedInUser }) => {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [parkingData, setParkingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmLoading, setConfirmLoading] = useState(false); // Loading state for confirmation
  const [showModal, setShowModal] = useState(false); // For modal visibility
  const [slotToAssign, setSlotToAssign] = useState(null); // Hold the slot being confirmed
  const [isSlotConfirmed, setIsSlotConfirmed] = useState(false); // Track slot confirmation
  const navigate = useNavigate();

  useEffect(() => {
    const fetchParkingData = async () => {
      try {
        const parkingCollection = collection(db, 'parkingSlots');
        const allottedCollection = collection(db, 'AllottedSlots');

        // Fetch parking slots
        const parkingSnapshot = await getDocs(parkingCollection);
        const parkingList = parkingSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Fetch allotted slots and check if the user has one already
        const allottedSnapshot = await getDocs(allottedCollection);
        const allottedList = allottedSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const userAllotted = allottedList.find((user) => user.id === loggedInUser.id);
        if (userAllotted) {
          setSelectedSlot(userAllotted.parkingSlot);
        }

        // Shuffle parking slots for random arrangement
        setParkingData(shuffleArray(parkingList));
      } catch (error) {
        console.error('Error fetching parking data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchParkingData();
  }, [loggedInUser.id]);

  const shuffleArray = (array) => {
    // Shuffle the array randomly
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const handleSlotSelection = (slot) => {
    if (slot.assigned) return;

    // Open modal to confirm selection
    setSlotToAssign(slot);
    setShowModal(true);
  };
  const confirmSelection = async () => {
    if (slotToAssign) {
      setConfirmLoading(true); // Start loading for confirmation
      await assignSlotToUser(slotToAssign);
      setShowModal(false);
      setConfirmLoading(false); // Stop loading after assignment
      setIsSlotConfirmed(true); // Set slot as confirmed
  
      // Redirect to the /slot page with the assigned slot
      navigate(`/slot`, { state: { assignedSlot: slotToAssign } });
    }
  };

  const assignSlotToUser = async (slot) => {
    try {
      const slotDoc = doc(db, 'parkingSlots', slot.id);
      await updateDoc(slotDoc, {
        assigned: true,
        user: loggedInUser.id,
      });

      const allottedCollection = collection(db, 'AllottedSlots');
      await addDoc(allottedCollection, {
        id: loggedInUser.id,
        username: loggedInUser.username,
        parkingSlot: slot,
      });

      const userDoc = doc(db, 'Users', loggedInUser.id);
      await updateDoc(userDoc, {
        assignedSlot: slot,
      });

      setSelectedSlot(slot); // Update the state with the selected slot
    } catch (error) {
      console.error('Error assigning slot:', error);
    }
  };

  return (
    <div className="selector_main_con">
      {/* <img src={bg} alt="img" className="bg" /> */}

      {loading || confirmLoading ? (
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
          <h4 className='slusername'>{loggedInUser.username}</h4>
          <h2 className='slinfo'>Your Parking Slot</h2>
          <p className='slno'>
          {selectedSlot.number}
          
            
          </p>
        </>
      ) : (
        <>
          <h4>{loggedInUser.username}</h4>
          <h3>Select a Parking Slot</h3>
          <a className='note'>Note: That All availabe Parking Slots are Arranged Using an Random Algorithm, It is Up to you What Parking Slot is going to be Alloted, Every time The page is Reopened or Refreshed the Arrangement is shuffled Once Again. So, the Allotment of the Parking Slots are turly Random</a>
          <div className={styles.slotContainer}>
            {parkingData.map((slot) => (
              <button
                key={slot.id}
                className={`${styles.slotButton} ${slot.assigned ? styles.assigned : ''}`}
                onClick={() => handleSlotSelection(slot)}
                disabled={slot.assigned || selectedSlot !== null} // Disable all buttons after assignment
              >
                {slot.assigned ? 'Slot Taken' : 'Select Slot'}
              </button>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h4>Confirmation</h4>
            <a>
              Are you sure you want to select this Slot?
            </a>
           <span className={styles.modalbutton_con}>
           <button onClick={confirmSelection}>Yes</button>
           <button onClick={() => setShowModal(false)}>No</button>
           </span>
          </div>
        </div>
      )}

      {/* Display this div after confirmation */}
      {isSlotConfirmed && (
        <div className={styles.confirmationMessage}>
          <p>Slot has been successfully assigned! Your slot is  </p>
        </div>
      )}
    </div>
  );
};

export default SelectorBox;
