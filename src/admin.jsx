import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import * as XLSX from "xlsx";
import { db } from "./firebase";  // assuming firebase.js is where your firebase config is

const Admin = () => {
  const [data, setData] = useState([]);
  

  useEffect(() => {
    const fetchData = async () => {
      const querySnapshot = await getDocs(collection(db, "AllottedSlots"));
      const items = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setData(items);
    };

    fetchData();
  }, []);

  const downloadExcel = (data) => {
    // Flatten the data before exporting
    const flatData = data.map((item) => ({
      id: item.id,
      username: item.username,
      parkingSlotNumber: item.parkingSlot?.number || "N/A",  // Ensure number is present
      parkingSlotName: item.parkingSlot?.name || "N/A",      // Ensure name is present
    }));

    console.log("Data being exported:", flatData); // Log the flattened data to inspect

    const worksheet = XLSX.utils.json_to_sheet(flatData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AllottedSlots");
    XLSX.writeFile(workbook, "allotted_slots.xlsx");
  };

  return (
    <div className="adminbox">
      <div className="navbar">
        <h1>Admin Page</h1>
        <button onClick={() => downloadExcel(data)}>Download as Excel</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Parking Slot</th>
            <th>Parking Name</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.username}</td>
              <td>{item.parkingSlot?.number || "N/A"}</td>
              <td>{item.parkingSlot?.name || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Admin;
