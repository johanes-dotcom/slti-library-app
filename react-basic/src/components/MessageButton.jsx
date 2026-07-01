import { useState } from "react";

const MessageButton = () => {
  const [message, setMessage] = useState("Klik tombol!");

  return (
    <div className="card">
      <h2>Message Button</h2>
      <p>{message}</p>
      <button onClick={() => setMessage("Halo dari React!")}>Tampilkan pesan</button>
    </div>
  );
};

export default MessageButton;

