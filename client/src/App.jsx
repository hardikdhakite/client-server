import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [statusMessage, setStatusMessage] = useState("");
  const [users, setUsers] = useState([]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  async function fetchUsers() {
    try {
      const response = await fetch("http://localhost:5050/users");

      const result = await response.json();

      if (response.ok) {
        setUsers(result.data);
      }
    } catch (error) {
      console.log("Failed to fetch users:", error);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const response = await fetch("http://localhost:5050/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setStatusMessage(result.message);

        setFormData({
          name: "",
          email: "",
          message: "",
        });

        fetchUsers();
      } else {
        setStatusMessage(result.message || "Something went wrong");
      }
    } catch (error) {
      setStatusMessage("Failed to connect to backend");
      console.log(error);
    }
  }

  return (
    <main>
      <h1>Client Server Form</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Message</label>
          <textarea
            name="message"
            placeholder="Enter message"
            value={formData.message}
            onChange={handleChange}
          ></textarea>
        </div>

        <button type="submit">Submit</button>
      </form>

      {statusMessage && <p>{statusMessage}</p>}

      <section>
        <h2>Saved Users</h2>

        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          users.map((user) => (
            <article key={user._id}>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <p>{user.message}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

export default App;