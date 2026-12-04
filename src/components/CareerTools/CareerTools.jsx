import { Link } from 'react-router-dom';
import { Row, Col, Card } from 'react-bootstrap';
import TiltCard from '../TiltCard/Tilt';
import ToolArt from './ToolArt';
import './careerTool.css';

const tools = [
  { art: 'resume', icon: 'bi-file-earmark-text-fill', title: 'Resume Analyzer', desc: 'Upload your resume and find missing skills.', to: '/resume-analyzer' },
  { art: 'jobs', icon: 'bi-briefcase-fill', title: 'Job Matcher', desc: 'Find jobs that match your skills.', to: '/job-matcher' },
  { art: 'roadmap', icon: 'bi-signpost-split-fill', title: 'Career Roadmap', desc: 'Get a step-by-step learning plan.', to: '/career-roadmap' },
  { art: 'interview', icon: 'bi-mic-fill', title: 'Interview Practice', desc: 'Practice technical and HR questions.', to: '/interview-practice' },
  { art: 'builder', icon: 'bi-file-earmark-person-fill', title: 'Resume Builder', desc: 'Create and download your resume.', to: '/resume-builder' },
  { art: 'history', icon: 'bi-clock-history', title: 'Interview History', desc: 'Review your past answers and feedback.', to: '/interview-history' }
];

const CareerTools = () => {
  return (
    <>
      <h5 className="mb-3">Career Tools</h5>
      <Row xs={1} md={2} lg={3} className="g-3">
        {tools.map((tool) => (
          <Col key={tool.title}>
            <TiltCard>
              <Card as={Link} to={tool.to} className="h-100 text-decoration-none text-reset">
                <div className="tool-banner">
                  <ToolArt name={tool.art} />
                </div>
                <Card.Body>
                  <Card.Title className="tool-title">
                    <i className={`bi ${tool.icon} me-2`} />
                    {tool.title}
                  </Card.Title>
                  <Card.Text className="text-muted mb-0">{tool.desc}</Card.Text>
                </Card.Body>
              </Card>
            </TiltCard>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default CareerTools;