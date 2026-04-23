import React, { useState, useEffect } from "react";
import axios from "axios";
import "../style/AdminFeedback.css";

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/admin-feedback");
      setFeedbacks(response.data);
      
      // Initialize reply texts for each feedback
      const initialReplyTexts = response.data.reduce((acc, feedback) => {
        acc[feedback.id] = feedback.reply || "";
        return acc;
      }, {});
      setReplyText(initialReplyTexts);
    } catch (error) {
      console.error("Error fetching feedbacks", error);
      alert("Failed to fetch feedbacks. Please try again.");
    }
  };

  const handleReply = async (id) => {
    try {
      const feedback = feedbacks.find((fb) => fb.id === id);
      const updatedFeedback = {
        ...feedback,
        reply: replyText[id]
      };

      await axios.put(`http://localhost:8080/api/admin-feedback/${id}`, updatedFeedback);
      fetchFeedbacks();
      
      // Reset reply text for this specific feedback
      setReplyText(prev => ({
        ...prev,
        [id]: ""
      }));
    } catch (error) {
      console.error("Error replying to feedback", error);
      alert("Failed to send reply. Please try again.");
    }
  };

  const handleEdit = async (id, field, value) => {
    try {
      const feedback = feedbacks.find((fb) => fb.id === id);
      const updatedFeedback = {
        ...feedback,
        [field]: value
      };

      await axios.put(`http://localhost:8080/api/admin-feedback/${id}`, updatedFeedback);
      fetchFeedbacks();
    } catch (error) {
      console.error("Error editing feedback", error);
      alert("Failed to edit feedback. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/api/admin-feedback/${id}`);
      fetchFeedbacks();
    } catch (error) {
      console.error("Error deleting feedback", error);
      alert("Failed to delete feedback. Please try again.");
    }
  };

  return (
    <div className="admin-feedback">
      <h1>Baby Vaccine Feedback</h1>
      {feedbacks.map((feedback) => (
        <div key={feedback.id} className="feedback-card">
          <p><strong>Name:</strong> {feedback.adminName}</p>
          <p><strong>Channeling No:</strong> {feedback.channelingno}</p>
          <p><strong>Phone:</strong> {feedback.phoneNumber}</p>
          <p><strong>Comment:</strong> {feedback.feedbackComment}</p>
          
          <p><strong>Current Reply:</strong> {feedback.reply || "No reply yet"}</p>
          
          <textarea
            value={replyText[feedback.id] || ""}
            onChange={(e) => setReplyText(prev => ({
              ...prev,
              [feedback.id]: e.target.value
            }))}
            placeholder="Type your reply here..."
          ></textarea>
          
          <button onClick={() => handleReply(feedback.id)}>Reply</button>
          <button
            onClick={() => {
              const newComment = prompt("Edit Feedback Comment:", feedback.feedbackComment);
              if (newComment !== null && newComment.trim() !== "") {
                handleEdit(feedback.id, "feedbackComment", newComment);
              }
            }}
          >
            Edit
          </button>
          <button onClick={() => handleDelete(feedback.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
};

export default AdminFeedback;