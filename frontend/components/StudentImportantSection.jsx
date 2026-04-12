import React from "react";
import { assets } from "../src/assets/assets";

const StudentImportantSection = () => {
  return (
    <section
      className="student-important"
      aria-label="Why Smart Campus Operations Hub is important"
    >
      <div className="student-important-content">
        <p className="student-important-kicker">Why Smart Campus Matters</p>
        <h2>Streamline University Operations Efficiently</h2>
        <p className="student-important-description">
          Smart Campus Operations Hub centralizes facility management, booking workflows, and maintenance tracking in one secure platform. From booking lecture halls to reporting equipment faults, everything is managed with role-based access and real-time notifications.
        </p>
      </div>

      <div className="student-important-visual">
        <img
          src={assets.lapgirl3}
          alt="Student using a laptop"
          className="student-important-image"
        />
      </div>
    </section>
  );
};

export default StudentImportantSection;
