import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase'; // Import Firestore instance
import { collection, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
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
        const assignedSlotsCollection = collection(db, 'AssignedParkingSlots'); // New collection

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

        // Fetch already assigned slots from the new collection
        const assignedSnapshot = await getDocs(assignedSlotsCollection);
        const assignedSlots = assignedSnapshot.docs.map((doc) => doc.data().parkingSlot);

        // Remove already assigned slots from available parking slots
        const availableSlots = parkingList.filter(
          (slot) => !assignedSlots.includes(slot.number) && !slot.assigned
        );

        // Shuffle parking slots for random arrangement
        setParkingData(shuffleArray(availableSlots));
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
      // Update the parkingSlots collection
      const slotDoc = doc(db, 'parkingSlots', slot.id);
      await updateDoc(slotDoc, {
        assigned: true,
        user: loggedInUser.id,
      });

      // Add to the AllottedSlots collection
      const allottedCollection = collection(db, 'AllottedSlots');
      await addDoc(allottedCollection, {
        id: loggedInUser.id,
        username: loggedInUser.username,
        parkingSlot: slot,
      });

      // Add to the new AssignedParkingSlots collection
      const assignedSlotsCollection = collection(db, 'AssignedParkingSlots');
      await addDoc(assignedSlotsCollection, {
        userId: loggedInUser.id,
        parkingSlot: slot.number, // Register only the slot number
      });

      // Update the user with assigned slot
      const userDoc = doc(db, 'users', loggedInUser.id);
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
          <p className='slno'>{selectedSlot.number}</p>
        </>
      ) : (
        <>
          <h4>{loggedInUser.username}</h4>
          <h3>Select a Parking Slot</h3>
          <a className='note'>
            Note: All available Parking Slots are arranged using a random algorithm. It is up to you which Parking Slot will be allotted. Once the Slot has been Confirmed by the user that respective Slot will be Removed from the List Down below. Every time the page is reopened or refreshed, the arrangement of Slot is shuffled once again. So, the allotment of the Parking Slots is truly random.
          </a>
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
            <a>Are you sure you want to select this Slot?</a>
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
          <p>Slot has been successfully assigned! Your slot is {selectedSlot.number}</p>
        </div>
      )}
    </div>
  );
};

export default SelectorBox;
