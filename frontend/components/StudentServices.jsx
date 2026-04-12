import React from "react";
import { Building2, Calendar, Wrench, Bell } from "lucide-react";

const services = [
  {
    title: "Facilities & Assets",
    description: "Browse lecture halls, labs, and equipment with availability status.",
    icon: Building2,
    iconClass: "service-icon-blue",
  },
  {
    title: "Booking Management",
    description: "Request bookings with approval workflow and conflict prevention.",
    icon: Calendar,
    iconClass: "service-icon-gold",
  },
  {
    title: "Maintenance Tickets",
    description: "Report incidents with attachments and track technician resolutions.",
    icon: Wrench,
    iconClass: "service-icon-red",
  },
  {
    title: "Notifications",
    description: "Stay updated on approvals, status changes, and announcements.",
    icon: Bell,
    iconClass: "service-icon-purple",
  },
];

const StudentServices = () => {
  return (
    <section className="student-services" aria-label="Services we provide">
      <h2 className="student-services-title">Services We Provide</h2>
      <div className="student-services-grid">
        {services.map(({ title, description, icon: Icon, iconClass }) => (
          <article key={title} className="student-service-card">
            <Icon className={`student-service-icon ${iconClass}`} size={38} />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default StudentServices;
