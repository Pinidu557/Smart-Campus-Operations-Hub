import React, { useEffect, useState } from "react";
import { Layers3, ShieldCheck, Users } from "lucide-react";
import { assets } from "../assets/assets";
import Footer from "../../components/Footer";

const StudentAboutUsPage = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const imageSources = [assets.aboutusImage];

    Promise.all(
      imageSources.map(
        (source) =>
          new Promise((resolve) => {
            const image = new Image();
            image.onload = resolve;
            image.onerror = resolve;
            image.src = source;
          }),
      ),
    ).then(() => {
      if (isMounted) {
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="student-about-loader" aria-live="polite" aria-busy="true">
        <div className="student-about-loader-spinner" />
        {/* <p>Loading about page...</p> */}
      </div>
    );
  }

  return (
    <div className="student-about-care-page">
      <section className="student-about-care-card">
        <div className="student-about-care-content">
          <h1>About Us</h1>
          <p>
            Smart Campus Operations Hub was built to streamline university operations by bringing facility bookings, maintenance ticketing, and resource management into one unified platform.
          </p>
          <p>
            Our goal is to reduce fragmented campus workflows and help university staff and students collaborate faster, communicate clearly, and focus more on learning and campus engagement.
          </p>
        </div>

        <div className="student-about-care-visual">
          <img src={assets.aboutusImage} alt="UniConnect student success" />
          {/* <div className="student-about-care-accent" aria-hidden="true">
            <span />
            <span />
            <span />
          </div> */}
        </div>
      </section>

      <section className="student-about-care-details">
        <div className="student-about-care-block">
          <h2>What Smart Campus Hub offers</h2>
          <ul>
            <li>Facilities and assets catalogue with availability status tracking.</li>
            <li>
              Booking management with approval workflow and conflict prevention.
            </li>
            <li>
              Maintenance ticketing with image attachments and technician updates.
            </li>
            <li>Real-time notifications for approvals, status changes, and announcements.</li>
          </ul>
        </div>

        <div className="student-about-care-block">
          <h2>Our mission</h2>
          <p>
            We are committed to creating a connected campus experience where
            students can access opportunities, resolve daily challenges, and
            collaborate with confidence through one reliable platform.
          </p>
        </div>

        <div className="student-about-care-metrics">
          <article>
            <h3 className="student-about-care-metric-title">
              <Layers3 size={20} />
              Unified Platform
            </h3>
            <p>Facilities, bookings, maintenance, and notifications together.</p>
          </article>
          <article>
            <h3 className="student-about-care-metric-title">
              <Users size={20} />
              Role-Based Access
            </h3>
            <p>Secure access control for users and administrators.</p>
          </article>
          <article>
            <h3 className="student-about-care-metric-title">
              <ShieldCheck size={20} />
              Efficient Workflows
            </h3>
            <p>Streamlined processes for bookings and incident resolution.</p>
          </article>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default StudentAboutUsPage;
