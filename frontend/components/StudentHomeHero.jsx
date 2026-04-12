import React from "react";
import { Link } from "react-router-dom";
import { CircleArrowRight } from "lucide-react";

const StudentHomeHero = () => {
  return (
    <section className="student-hero-v2">
      <div className="student-hero-v2-content">
        <p className="student-hero-v2-kicker">Welcome to Smart Campus</p>
        <h1>Smart Campus Operations Hub</h1>
        <p className="student-hero-v2-description">
          A unified platform for facility bookings, maintenance tickets, and campus resource management. Streamline university operations with ease.
        </p>
        <Link to="/login" className="student-hero-v2-btn">
          Get Started
          <CircleArrowRight size={26} />
        </Link>
      </div>

      <div className="student-hero-v2-visual">
        <img
          className="student-hero-v2-image"
          src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
          alt="Student learning"
        />
      </div>
    </section>
  );
};

export default StudentHomeHero;
