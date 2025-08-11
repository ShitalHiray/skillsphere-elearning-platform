import React from 'react';
import { Container, Row, Col, Button, Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaPlay, FaUsers, FaGraduationCap, FaChartLine, FaStar, 
  FaCheckCircle, FaArrowRight, FaShieldAlt, FaGlobe, FaMobileAlt,
  FaLaptop, FaHeadset, FaCertificate, FaClock, FaUserGraduate,
  FaBook, FaTrophy, FaRocket, FaLightbulb, FaCode, FaPalette,
  FaChartBar, FaLanguage, FaMusic, FaCamera
} from 'react-icons/fa';
import './Home.css';
import skillsphereImage from "../assets/skillsphere.jpg";


const Home = () => {
  const features = [
    {
      icon: <FaGraduationCap />,
      title: "Learn from Experts",
      description: "Access high-quality courses taught by industry professionals and certified instructors."
    },
    {
      icon: <FaRocket />,
      title: "Accelerate Your Career",
      description: "Master in-demand skills that will help you advance in your career and achieve your goals."
    },
    {
      icon: <FaUsers />,
      title: "Join a Community",
      description: "Connect with fellow learners, share experiences, and grow together in a supportive environment."
    }
  ];

  const testimonials = [
    {
      name: "Alex Thompson",
      role: "Software Developer",
      organization: "Tech Solutions Inc.",
      content: "SkillSphere transformed my career. The hands-on projects and expert guidance helped me land my dream job at a top tech company.",
      rating: 5
    },
    {
      name: "Maria Garcia",
      role: "Digital Marketing Specialist",
      organization: "Creative Agency",
      content: "The quality of courses and the supportive community made learning enjoyable and effective. I've gained valuable skills that I use daily.",
      rating: 5
    },
    {
      name: "James Wilson",
      role: "Data Analyst",
      organization: "Finance Corp",
      content: "As a busy professional, I needed flexible learning. SkillSphere's self-paced courses were perfect for my schedule.",
      rating: 5
    }
  ];

  const benefits = [
    {
      icon: <FaLaptop />,
      title: "Learn at Your Own Pace",
      description: "Access courses 24/7 and learn at your own speed with flexible, self-paced learning modules."
    },
    {
      icon: <FaGraduationCap />,
      title: "Earn Certificates",
      description: "Get recognized certificates upon course completion to showcase your new skills to employers."
    },
    {
      icon: <FaHeadset />,
      title: "Interactive Learning",
      description: "Engage with hands-on projects, quizzes, and real-world applications to reinforce your learning."
    },
    {
      icon: <FaChartLine />,
      title: "Track Your Progress",
      description: "Monitor your learning journey with detailed progress tracking and performance analytics."
    },
    {
      icon: <FaMobileAlt />,
      title: "Learn Anywhere",
      description: "Access your courses on any device - desktop, tablet, or mobile - and continue learning on the go."
    },
    {
      icon: <FaShieldAlt />,
      title: "Secure Learning Environment",
      description: "Learn in a safe, secure environment with your data protected by industry-standard security measures."
    }
  ];

  const popularCategories = [
    { name: "Programming", icon: <FaCode />, courses: 150, color: "primary" },
    { name: "Design", icon: <FaPalette />, courses: 120, color: "success" },
    { name: "Business", icon: <FaChartBar />, courses: 200, color: "info" },
    { name: "Languages", icon: <FaLanguage />, courses: 80, color: "warning" },
    { name: "Music", icon: <FaMusic />, courses: 60, color: "danger" },
    { name: "Photography", icon: <FaCamera />, courses: 90, color: "secondary" }
  ];

  const stats = [
    { number: "50,000+", label: "Active Learners", icon: <FaUserGraduate /> },
    { number: "500+", label: "Expert Courses", icon: <FaBook /> },
    { number: "200+", label: "Certified Instructors", icon: <FaGraduationCap /> },
    { number: "95%", label: "Success Rate", icon: <FaTrophy /> }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="hero-content">
              <Badge bg="primary" className="hero-badge mb-3">
                <FaCheckCircle className="me-2" />
                Trusted by 50,000+ learners worldwide
              </Badge>
              <h1 className="hero-title">
                Master Skills That <span className="text-gradient">Matter</span> in Today's World
              </h1>
              <p className="hero-subtitle">
                Join SkillSphere and unlock your potential with expert-led courses, 
                hands-on projects, and a supportive community of learners.
              </p>
              <div className="hero-buttons">
                <Button as={Link} to="/register" variant="primary" size="lg" className="me-3 mb-2">
                  <FaPlay className="me-2" />
                  Start Learning Free
                </Button>
                <Button as={Link} to="/courses" variant="outline-light" size="lg" className="mb-2">
                  Browse Courses
                </Button>
              </div>
              <div className="hero-stats mt-4">
                <div className="stat-item">
                  <strong>50K+</strong>
                  <span>Learners</span>
                </div>
                <div className="stat-item">
                  <strong>500+</strong>
                  <span>Courses</span>
                </div>
                <div className="stat-item">
                  <strong>95%</strong>
                  <span>Success Rate</span>
                </div>
              </div>
            </Col>
            <Col lg={6} className="hero-visual">
              <div className="hero-image-container">
                <div className="floating-card card-1">
                  <FaGraduationCap />
                  <span>Learn</span>
                </div>
                <div className="floating-card card-2">
                  <FaCertificate />
                  <span>Certify</span>
                </div>
                <div className="floating-card card-3">
                  <FaTrophy />
                  <span>Succeed</span>
                </div>
                <div className="main-hero-image">
                 <img src={skillsphereImage} alt="Students learning together" />
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Why Choose SkillSphere?</h2>
              <p className="section-subtitle">
                Experience the difference with our comprehensive learning platform designed for your success
              </p>
            </Col>
          </Row>
          <Row>
            {features.map((feature, index) => (
              <Col lg={4} md={6} key={index} className="mb-4">
                <Card className="feature-card h-100">
                  <Card.Body className="text-center">
                    <div className="feature-icon">
                      {feature.icon}
                    </div>
                    <h5 className="feature-title">{feature.title}</h5>
                    <p className="feature-description">{feature.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Popular Categories Section */}
      <section className="categories-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Explore Popular Categories</h2>
              <p className="section-subtitle">
                Discover courses in trending fields and start your learning journey today
              </p>
            </Col>
          </Row>
          <Row>
            {popularCategories.map((category, index) => (
              <Col lg={4} md={6} key={index} className="mb-4">
                <Card className="category-card h-100">
                  <Card.Body className="text-center">
                    <div className={`category-icon bg-${category.color}`}>
                      {category.icon}
                    </div>
                    <h5 className="category-title">{category.name}</h5>
                    <p className="category-courses">{category.courses} Courses Available</p>
                    <Button as={Link} to={`/courses?category=${category.name.toLowerCase()}`} variant="outline-primary" size="sm">
                      Explore Courses
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Testimonial Section */}
      <section className="testimonial-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">What Our Learners Say</h2>
              <p className="section-subtitle">
                Real stories from real learners who transformed their careers with SkillSphere
              </p>
            </Col>
          </Row>
          <Row>
            {testimonials.map((testimonial, index) => (
              <Col lg={4} md={6} key={index} className="mb-4">
                <Card className="testimonial-card h-100">
                  <Card.Body>
                    <div className="testimonial-rating mb-3">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <FaStar key={i} className="text-warning" />
                      ))}
                    </div>
                    <p className="testimonial-text">
                      "{testimonial.content}"
                    </p>
                    <div className="testimonial-author">
                      <h6 className="author-name">{testimonial.name}</h6>
                      <p className="author-role">{testimonial.role}</p>
                      <small className="author-organization">{testimonial.organization}</small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">Everything You Need to Succeed</h2>
              <p className="section-subtitle">
                Our platform provides all the tools and resources you need to achieve your learning goals
              </p>
            </Col>
          </Row>
          <Row>
            {benefits.map((benefit, index) => (
              <Col lg={4} md={6} key={index} className="mb-4">
                <Card className="benefit-card h-100">
                  <Card.Body>
                    <div className="benefit-icon">
                      {benefit.icon}
                    </div>
                    <h5 className="benefit-title">{benefit.title}</h5>
                    <p className="benefit-description">{benefit.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <Container>
          <Row>
            {stats.map((stat, index) => (
              <Col lg={3} md={6} key={index} className="text-center mb-4">
                <div className="stat-item">
                  <div className="stat-icon">
                    {stat.icon}
                  </div>
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle">
                Get started in just three simple steps
              </p>
            </Col>
          </Row>
          <Row>
            <Col lg={4} className="text-center mb-4">
              <div className="step-card">
                <div className="step-number">1</div>
                <div className="step-icon">
                  <FaUserGraduate />
                </div>
                <h5 className="step-title">Sign Up</h5>
                <p className="step-description">
                  Create your free account and explore our course catalog
                </p>
              </div>
            </Col>
            <Col lg={4} className="text-center mb-4">
              <div className="step-card">
                <div className="step-number">2</div>
                <div className="step-icon">
                  <FaBook />
                </div>
                <h5 className="step-title">Choose Your Course</h5>
                <p className="step-description">
                  Browse through hundreds of courses and enroll in what interests you
                </p>
              </div>
            </Col>
            <Col lg={4} className="text-center mb-4">
              <div className="step-card">
                <div className="step-number">3</div>
                <div className="step-icon">
                  <FaTrophy />
                </div>
                <h5 className="step-title">Learn & Succeed</h5>
                <p className="step-description">
                  Complete your course and earn certificates to advance your career
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <Container>
          <Row className="text-center">
            <Col>
              <h2 className="cta-title">Ready to Start Your Learning Journey?</h2>
              <p className="cta-subtitle">
                Join thousands of learners who have transformed their careers with SkillSphere
              </p>
              <div className="cta-buttons">
                <Button as={Link} to="/register" variant="light" size="lg" className="me-3 mb-2">
                  <FaPlay className="me-2" />
                  Get Started Free
                </Button>
                <Button as={Link} to="/courses" variant="outline-light" size="lg" className="mb-2">
                  Browse Courses
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Footer */}
      <footer className="footer">
        <Container>
          <Row>
            <Col lg={4} className="mb-4">
              <h5 className="footer-title">Skill Sphere E-Learning Platform</h5>
              <p className="footer-description">
                Your premier e-learning platform for acquiring new skills and advancing your career.
              </p>
              <div className="social-links">
                <a href="#" className="social-link"><FaGlobe /></a>
                <a href="#" className="social-link"><FaUsers /></a>
                <a href="#" className="social-link"><FaChartLine /></a>
              </div>
            </Col>
            <Col lg={2} md={6} className="mb-4">
              <h6 className="footer-heading">Platform</h6>
              <ul className="footer-links">
                <li><Link to="/courses">Browse Courses</Link></li>
                <li><Link to="/register">Create Account</Link></li>
                <li><Link to="/login">Sign In</Link></li>
                <li><Link to="/about">About Us</Link></li>
              </ul>
            </Col>
            <Col lg={2} md={6} className="mb-4">
              <h6 className="footer-heading">Support</h6>
              <ul className="footer-links">
                <li><a href="#">Help Center</a></li>
                <li><a href="#">Contact Us</a></li>
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
              </ul>
            </Col>
            <Col lg={4} className="mb-4">
              <h6 className="footer-heading">Newsletter</h6>
              <p className="footer-description">
                Stay updated with the latest courses and learning tips.
              </p>
              <div className="newsletter-form">
                <input type="email" placeholder="Enter your email" className="form-control mb-2" />
                <Button variant="primary" size="sm">
                  Subscribe
                </Button>
              </div>
            </Col>
          </Row>
          <hr className="footer-divider" />
          <Row className="footer-bottom">
            <Col>
              <p className="footer-copyright">
                © 2024 Skill Sphere E-Learning Platform. All rights reserved.
              </p>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
};

export default Home;
