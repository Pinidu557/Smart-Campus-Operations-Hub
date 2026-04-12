import React from "react";
import StudentHomeHero from "../../components/StudentHomeHero";
import StudentServices from "../../components/StudentServices";
import StudentImportantSection from "../../components/StudentImportantSection";
import FAQ from "../../components/FAQ";
import Footer from "../../components/Footer";

const StudentHomePage = () => {
  return (
    <div className="public-page">
      <StudentHomeHero />
      <StudentServices />
      <StudentImportantSection />
      <FAQ />
      <Footer />
    </div>
  );
};

export default StudentHomePage;
