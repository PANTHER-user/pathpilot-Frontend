import { Container, Row, Col, Card } from "react-bootstrap";
import { FEATURES } from "./FeaturesData";

const Features = () => (
  <Container className="py-5">
    <h2 className="mb-4">Features</h2>
    <Row xs={1} md={2} className="g-3">
      {FEATURES.map((f) => (
        <Col key={f.title}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <Card.Title>
                <i className={`bi ${f.icon} me-2 text-primary`} />
                {f.title}
              </Card.Title>
              <Card.Text className="text-muted">{f.short}</Card.Text>
              <ul className="mb-0">
                {f.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  </Container>
);

export default Features;
