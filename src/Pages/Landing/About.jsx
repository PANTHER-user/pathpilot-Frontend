import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";

const About = () => (
  <Container className="py-5" style={{ maxWidth: "44rem" }}>
    <h2 className="mb-3">About PathPilot</h2>
    <p>
      PathPilot is built for students, fresh graduates and job seekers who want
      a clear path from where they are to the job they want.
    </p>

    <h5 className="mt-4">How it works</h5>
    <ol>
      <li>Upload your resume and see your skills and what is missing.</li>
      <li>Find jobs that match your skills.</li>
      <li>Follow a roadmap to fill the gaps.</li>
      <li>Practice interviews and improve with AI feedback.</li>
      <li>Build a clean resume and download it.</li>
    </ol>

    <p className="mt-4">
      Ready to start? <Link to="/register">Create your account</Link>.
    </p>
  </Container>
);

export default About;
