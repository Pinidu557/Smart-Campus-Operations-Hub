import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    question: "What is Smart Campus Operations Hub?",
    answer: "Smart Campus Operations Hub is a unified platform for managing university facilities, equipment bookings, and maintenance incidents. It streamlines campus operations with role-based access and real-time notifications."
  },
  {
    question: "How do I book a facility or equipment?",
    answer: "Browse the facilities catalogue, select your desired resource, specify date and time, and submit your booking request. Admins will review and approve or reject based on availability and policies."
  },
  {
    question: "How do I report a maintenance issue?",
    answer: "Create a maintenance ticket with details about the issue, attach up to 3 images as evidence, and specify priority. Technicians will be assigned and you can track the resolution progress."
  },
  {
    question: "What happens if my booking is rejected?",
    answer: "If your booking is rejected, you'll receive a notification with the reason. You can modify your request and resubmit, or choose an alternative time slot."
  },
  {
    question: "How do notifications work?",
    answer: "You'll receive notifications for booking approvals/rejections, ticket status changes, new comments on your tickets, and important announcements. Access them through the notification panel."
  },
  {
    question: "What roles are available in the system?",
    answer: "The system supports USER and ADMIN roles. Users can request bookings and create tickets, while Admins can approve/reject bookings, assign technicians, and manage all operations."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-section">
      <div className="container">
        <h2 className="faq-title">Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <button 
                className="faq-question"
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
              >
                {faq.question}
                {openIndex === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              {openIndex === index && (
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
