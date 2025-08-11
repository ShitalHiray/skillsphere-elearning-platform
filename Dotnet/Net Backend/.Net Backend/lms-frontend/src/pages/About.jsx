import React from 'react';
import { Container, Row, Col, Card, Badge } from 'react-bootstrap';
import { 
  FaGraduationCap, 
  FaUsers, 
  FaLightbulb, 
  FaRocket, 
  FaHeart, 
  FaLinkedin, 
  FaGithub, 
  FaTwitter, 
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhone,
  FaGlobe,
  FaAward,
  FaStar,
  FaCheckCircle
} from 'react-icons/fa';
import './About.css';

// Import images from assets
import shitalImage from '../assets/shital.png';
import deeprajImage from '../assets/Deepraj.jpeg';
import tejasImage from '../assets/Tejas.jpeg';
import gouravImage from '../assets/gourav.jpeg';
import skillsphereImage from '../assets/skillsphere.jpg';

const About = () => {
  const teamMembers = [
    {
      id: 1,
      name: "Shital Hiray",
      role: "Frontend Developer & UI/UX Designer",
      image: shitalImage,
      bio: "Passionate frontend developer with expertise in React.js and modern web technologies. Creates beautiful, responsive user interfaces that enhance user experience.",
      skills: ["React.js", "JavaScript", "CSS3", "UI/UX Design", "Responsive Design"],
      linkedin: "#",
      github: "#",
      email: "shital.hiray@skillsphere.com"
    },
    {
      id: 2,
      name: "Gourav Sahu",
      role: "Backend Developer & Database Architect",
      image: gouravImage,
      bio: "Full-stack developer specializing in ASP.NET Core and database design. Builds scalable, secure backend systems that power modern applications.",
      skills: ["ASP.NET Core", "C#", "SQL Server", "Entity Framework", "API Development"],
      linkedin: "#",
      github: "#",
      email: "gourav.sahu@skillsphere.com"
    },
    {
      id: 3,
      name: "Deepraj More",
      role: "Full-Stack Developer & DevOps Engineer",
      image: deeprajImage,
      bio: "Versatile developer with expertise in both frontend and backend technologies. Implements DevOps practices for seamless deployment and maintenance.",
      skills: ["Full-Stack", "DevOps", "Docker", "CI/CD", "Cloud Services"],
      linkedin: "#",
      github: "#",
      email: "deepraj.more@skillsphere.com"
    },
    {
      id: 4,
      name: "Tejas Patil",
      role: "Project Manager & Business Analyst",
      image: tejasImage,
      bio: "Experienced project manager who bridges the gap between technical requirements and business objectives. Ensures successful project delivery and stakeholder satisfaction.",
      skills: ["Project Management", "Business Analysis", "Agile/Scrum", "Requirements Gathering", "Team Leadership"],
      linkedin: "#",
      github: "#",
      email: "tejas.patil@skillsphere.com"
    }
  ];

  const values = [
    {
      icon: FaGraduationCap,
      title: "Excellence in Education",
      description: "We strive for the highest quality in every course and learning experience we create."
    },
    {
      icon: FaUsers,
      title: "Community First",
      description: "Building a supportive community where learners can grow and succeed together."
    },
    {
      icon: FaLightbulb,
      title: "Innovation",
      description: "Continuously innovating our platform to provide cutting-edge learning solutions."
    },
    {
      icon: FaHeart,
      title: "Passion for Learning",
      description: "We're passionate about making education accessible and engaging for everyone."
    }
  ];

  const achievements = [
    { number: "50,000+", label: "Active Learners", icon: FaUsers },
    { number: "500+", label: "Expert Courses", icon: FaGraduationCap },
    { number: "95%", label: "Success Rate", icon: FaStar },
    { number: "150+", label: "Countries Served", icon: FaGlobe }
  ];

  const timeline = [
    {
      year: "2020",
      title: "Foundation",
      description: "SkillSphere was founded with a vision to democratize education and make quality learning accessible to everyone."
    },
    {
      year: "2021",
      title: "First 10,000 Learners",
      description: "Reached our first major milestone with 10,000 active learners and launched our mobile app."
    },
    {
      year: "2022",
      title: "Global Expansion",
      description: "Expanded to serve learners in over 100 countries and introduced advanced analytics."
    },
    {
      year: "2023",
      title: "AI-Powered Learning",
      description: "Integrated AI-driven personalized learning paths and adaptive assessments."
    },
    {
      year: "2024",
      title: "Future Ready",
      description: "Continuing to innovate with cutting-edge technologies and expanding our course catalog."
    }
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <Container>
          <Row className="align-items-center min-vh-75">
            <Col lg={6} className="hero-content">
              <Badge bg="primary" className="mb-3 px-3 py-2">
                <FaStar className="me-2" />
                About SkillSphere
              </Badge>
              <h1 className="hero-title">
                Empowering Learners <span className="text-gradient">Worldwide</span>
              </h1>
              <p className="hero-subtitle">
                We're a passionate team of developers, designers, and educators 
                dedicated to transforming the way people learn and grow.
              </p>
              <div className="hero-stats">
                <div className="stat-item">
                  <strong>4</strong>
                  <span>Team Members</span>
                </div>
                <div className="stat-item">
                  <strong>4+</strong>
                  <span>Years Experience</span>
                </div>
                <div className="stat-item">
                  <strong>50K+</strong>
                  <span>Learners Served</span>
                </div>
              </div>
            </Col>
            <Col lg={6} className="hero-visual">
              <div className="about-hero-image">
                <img 
                  src={skillsphereImage} 
                  alt="SkillSphere E-Learning Platform" 
                  className="img-fluid rounded-3 shadow-lg"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Mission & Vision */}
      <section className="mission-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Our Mission & Vision</h2>
              <p className="section-subtitle">
                Driving innovation in education through technology and passion
              </p>
            </Col>
          </Row>
          <Row>
            <Col lg={6} className="mb-4">
              <Card className="mission-card h-100">
                <Card.Body className="text-center p-4">
                  <div className="mission-icon mb-3">
                    <FaRocket />
                  </div>
                  <h4>Our Mission</h4>
                  <p>
                    To democratize education by providing high-quality, accessible, 
                    and engaging learning experiences that empower individuals to 
                    achieve their full potential and advance their careers.
                  </p>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} className="mb-4">
              <Card className="vision-card h-100">
                <Card.Body className="text-center p-4">
                  <div className="vision-icon mb-3">
                    <FaLightbulb />
                  </div>
                  <h4>Our Vision</h4>
                  <p>
                    To become the world's leading platform for skill development, 
                    connecting millions of learners with expert instructors and 
                    creating a global community of lifelong learners.
                  </p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Values */}
      <section className="values-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Our Core Values</h2>
              <p className="section-subtitle">
                The principles that guide everything we do
              </p>
            </Col>
          </Row>
          <Row>
            {values.map((value, index) => (
              <Col lg={3} md={6} key={index} className="mb-4">
                <Card className="value-card h-100">
                  <Card.Body className="text-center p-4">
                    <div className="value-icon mb-3">
                      <value.icon />
                    </div>
                    <h5>{value.title}</h5>
                    <p className="text-muted">{value.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Team Section */}
      <section className="team-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Meet Our Amazing Team</h2>
              <p className="section-subtitle">
                The passionate individuals behind SkillSphere's success
              </p>
            </Col>
          </Row>
          <Row>
            {teamMembers.map((member) => (
              <Col lg={3} md={6} key={member.id} className="mb-4">
                <Card className="team-card h-100">
                  <div className="team-image-container">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="team-image"
                    />
                    <div className="team-social">
                      <a href={member.linkedin} className="social-link" title="LinkedIn">
                        <FaLinkedin />
                      </a>
                      <a href={member.github} className="social-link" title="GitHub">
                        <FaGithub />
                      </a>
                      <a href={`mailto:${member.email}`} className="social-link" title="Email">
                        <FaEnvelope />
                      </a>
                    </div>
                  </div>
                  <Card.Body className="text-center p-4">
                    <h5 className="team-name">{member.name}</h5>
                    <p className="team-role text-primary mb-3">{member.role}</p>
                    <p className="team-bio text-muted small mb-3">{member.bio}</p>
                    <div className="team-skills">
                      {member.skills.map((skill, index) => (
                        <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Achievements */}
      <section className="achievements-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title text-white">Our Achievements</h2>
              <p className="section-subtitle text-white">
                Milestones that define our journey
              </p>
            </Col>
          </Row>
          <Row>
            {achievements.map((achievement, index) => (
              <Col lg={3} md={6} key={index} className="text-center mb-4">
                <div className="achievement-card">
                  <div className="achievement-icon mb-3">
                    <achievement.icon />
                  </div>
                  <h3 className="achievement-number">{achievement.number}</h3>
                  <p className="achievement-label">{achievement.label}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Timeline */}
      <section className="timeline-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Our Journey</h2>
              <p className="section-subtitle">
                Key milestones in our growth and development
              </p>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="timeline">
                {timeline.map((item, index) => (
                  <div key={index} className={`timeline-item ${index % 2 === 0 ? 'left' : 'right'}`}>
                    <div className="timeline-content">
                      <div className="timeline-year">{item.year}</div>
                      <h5>{item.title}</h5>
                      <p>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact Section */}
      <section className="contact-section py-5">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Get in Touch</h2>
              <p className="section-subtitle">
                We'd love to hear from you and answer any questions
              </p>
            </Col>
          </Row>
          <Row>
            <Col lg={4} className="mb-4">
              <div className="contact-card text-center">
                <div className="contact-icon mb-3">
                  <FaEnvelope />
                </div>
                <h5>Email Us</h5>
                <p>hello@skillsphere.com</p>
                <p>support@skillsphere.com</p>
              </div>
            </Col>
            <Col lg={4} className="mb-4">
              <div className="contact-card text-center">
                <div className="contact-icon mb-3">
                  <FaPhone />
                </div>
                <h5>Call Us</h5>
                <p>+1 (555) 123-4567</p>
                <p>Mon-Fri: 9AM-6PM EST</p>
              </div>
            </Col>
            <Col lg={4} className="mb-4">
              <div className="contact-card text-center">
                <div className="contact-icon mb-3">
                  <FaMapMarkerAlt />
                </div>
                <h5>Visit Us</h5>
                <p>123 Learning Street</p>
                <p>San Francisco, CA 94105</p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h2 className="cta-title mb-4">
                Ready to Start Your Learning Journey?
              </h2>
              <p className="cta-subtitle mb-4">
                Join thousands of learners who have transformed their careers with SkillSphere
              </p>
              <div className="cta-buttons">
                <a href="/register" className="btn btn-primary btn-lg me-3">
                  Get Started Free
                </a>
                <a href="/courses" className="btn btn-outline-light btn-lg">
                  Browse Courses
                </a>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default About;
