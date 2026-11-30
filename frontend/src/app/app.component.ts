import { AfterViewInit, Component, HostListener, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { COMPANY } from './company.config';
import { GlobeComponent } from './globe.component';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LottiePlayerComponent } from './lottie-player.component';

type Service = { number: string; title: string; copy: string; deliverables: string[]; icon: string; animation: string };
@Component({
  selector: 'orb-root',
  standalone: true,
  imports: [CommonModule, FormsModule, GlobeComponent, LottiePlayerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private revealContext?: gsap.Context;
  private clockTimer?: number;
  readonly company = COMPANY;
  private readonly http = inject(HttpClient);
  menuOpen = false;
  activeSection = 'home';
  scrolled = false;
  scrollProgress = 0;
  selectedService = 'Software Development';
  projectStage = 'Planning';
  timeline = '1–3 months';
  faqOpen = -1;
  chatInput = '';
  chatMessages = [{ from: 'bot', text: 'Hello. I can help you explore how software and AI could support your next idea. What are you looking to build?' }];
  sending = false;
  formStatus = '';
  formError = '';
  form = { name: '', email: '', company: '', country: '', service: '', budget: '', message: '', website: '' };

  readonly services: Service[] = [
    { number: '01', title: 'Software Development', icon: '⌘', animation: 'software-development.lottie', copy: 'Purpose-built digital products engineered around your workflows, users and long-term goals.', deliverables: ['Web platforms & portals', 'APIs and integrations', 'Modernisation & architecture'] },
    { number: '02', title: 'App Development', icon: '▣', animation: 'app-development.lottie', copy: 'Intuitive mobile experiences that connect customers, teams and services wherever they are.', deliverables: ['iOS & Android apps', 'Cross-platform experiences', 'App APIs & dashboards'] },
    { number: '03', title: 'AI Application Development', icon: '✳', animation: 'ai-applications.lottie', copy: 'Practical AI capabilities embedded into products to make complex work feel simpler.', deliverables: ['AI-powered applications', 'LLM & RAG experiences', 'Intelligent workflows'] },
    { number: '04', title: 'AI Bot Development', icon: '◉', animation: 'ai-bots.lottie', copy: 'Helpful conversational interfaces that answer questions and move work forward.', deliverables: ['Customer support bots', 'Internal knowledge assistants', 'Task-oriented agents'] },
    { number: '05', title: 'AI Integrations', icon: '⤳', animation: 'ai-integrations.lottie', copy: 'Connect AI capabilities with the systems and data your business already relies on.', deliverables: ['Third-party AI APIs', 'Business system connections', 'Workflow automation'] },
    { number: '06', title: 'Software Maintenance', icon: '↻', animation: 'software-maintenance.lottie', copy: 'Keep existing software dependable, secure and ready for what comes next.', deliverables: ['Issue resolution', 'Performance improvements', 'Ongoing technical support'] },
    { number: '07', title: 'End-to-End Development & Maintenance', icon: '◇', animation: 'end-to-end.lottie', copy: 'One engineering partner from first discovery through launch, iteration and long-term care.', deliverables: ['Discovery to deployment', 'Full-stack delivery', 'Continuous improvement'] }
  ];
  readonly process = [
    ['01','Discover','Understand your users, goals, constraints and success criteria.','Scope, priorities and a delivery roadmap.'],
    ['02','Design','Shape the experience, architecture and technical direction.','User flows, wireframes and an agreed plan.'],
    ['03','Develop','Build in focused increments with clear progress reviews.','Working software and implementation notes.'],
    ['04','Test','Review functionality, responsiveness and accessibility.','A release candidate and known-issue summary.'],
    ['05','Deploy','Prepare environments and coordinate a controlled release.','Deployment and handover documentation.'],
    ['06','Maintain','Improve, support and evolve the product over time.','A support plan and improvement backlog.']
  ];
  activeDelivery = 'Discover';
  readonly deliveryPhases = [
    { number: '01', name: 'Discover', title: 'Align on the problem before the solution.', copy: 'Create a shared understanding of users, business goals, constraints and what success should mean.', items: ['Stakeholder and user discussions', 'Current-state and requirements review', 'Scope, assumptions and priorities', 'Success measures and delivery roadmap'] },
    { number: '02', name: 'Design', title: 'Make the experience and architecture tangible.', copy: 'Turn priorities into a coherent experience and a technical direction that can be reviewed before implementation.', items: ['User journeys and information structure', 'Wireframes or interface direction', 'Architecture and integration planning', 'Data, access and risk considerations'] },
    { number: '03', name: 'Develop', title: 'Build in visible, reviewable increments.', copy: 'Deliver working capabilities in manageable increments with clear communication around progress and decisions.', items: ['Frontend and backend implementation', 'API and third-party integrations', 'Code review and technical documentation', 'Incremental demonstrations and feedback'] },
    { number: '04', name: 'Validate', title: 'Check the product against agreed expectations.', copy: 'Review functionality and experience across supported devices and workflows before release.', items: ['Functional and regression testing', 'Responsive and browser checks', 'Accessibility review', 'Issue triage and release readiness'] },
    { number: '05', name: 'Launch', title: 'Prepare a controlled handover and release.', copy: 'Coordinate release preparation with the environments, access and operational information the project requires.', items: ['Environment and configuration review', 'Deployment coordination', 'Release notes and known limitations', 'Handover and knowledge transfer'] },
    { number: '06', name: 'Improve', title: 'Keep learning after the first release.', copy: 'Use feedback and operational priorities to plan maintenance and the next useful improvements.', items: ['Maintenance and issue prioritisation', 'Performance and reliability improvements', 'Feature roadmap refinement', 'Ongoing technical guidance'] }
  ];
  get deliveryPhase() { return this.deliveryPhases.find(phase => phase.name === this.activeDelivery) ?? this.deliveryPhases[0]; }
  readonly tech: Record<string, string[]> = {
    Frontend: ['Angular','TypeScript','JavaScript','HTML','SCSS','RxJS','Three.js'],
    Backend: ['Java','Spring Boot','REST APIs','Node.js','Python','PostgreSQL','Redis'],
    Mobile: ['Android','Kotlin','Flutter','Responsive UX','App APIs'],
    AI: ['LLM integration','AI agents','RAG workflows','Chatbots','Embeddings','Automation'],
    'Cloud & DevOps': ['Docker','CI/CD','GitHub Actions','AWS','Azure','Linux','Monitoring']
  };
  readonly techTabs = Object.keys(this.tech);
  activeTech = 'Frontend';
  readonly clockCities = [
    { city: 'Bengaluru', zone: 'Asia/Kolkata', time: '' },
    { city: 'Dubai', zone: 'Asia/Dubai', time: '' },
    { city: 'London', zone: 'Europe/London', time: '' },
    { city: 'Frankfurt', zone: 'Europe/Berlin', time: '' },
    { city: 'New York', zone: 'America/New_York', time: '' },
    { city: 'San Francisco', zone: 'America/Los_Angeles', time: '' },
    { city: 'Singapore', zone: 'Asia/Singapore', time: '' },
    { city: 'Tokyo', zone: 'Asia/Tokyo', time: '' }
  ];
  readonly faqs = [
    ['What kinds of businesses do you work with?','Startups, small and mid-size businesses, and enterprise teams. Scope and delivery are shaped around each project.'],
    ['Can you take a project from idea to launch?','Yes. Engagements can include discovery, design, frontend and backend development, testing, deployment planning and ongoing maintenance.'],
    ['Do you build AI applications and bots?','Yes. We develop AI-enabled applications, conversational assistants and integrations with existing business systems.'],
    ['Which technologies do you use?','The right stack depends on the product. Our core engineering toolkit includes Angular, Java and Spring Boot, with cloud and AI technologies where they add value.'],
    ['How do you estimate project cost?','We first understand requirements, constraints and delivery expectations. A proposal can then define scope and commercial terms.'],
    ['Can you maintain an existing application?','Yes. We can review its architecture, understand current needs and agree a maintenance or improvement plan.'],
    ['How do you work across time zones?','Working hours, review points and communication channels are agreed during kickoff for clear distributed collaboration.'],
    ['Can we discuss confidentiality?','Yes. Confidentiality requirements can be discussed before project information is shared and reflected in the appropriate agreement.']
  ];

  ngAfterViewInit(): void {
    this.updateClocks();
    this.clockTimer = window.setInterval(() => this.updateClocks(), 60_000);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    this.revealContext = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.service-card, .process-card, .why-grid article, .faq-item').forEach((element) => {
        gsap.fromTo(element, { y: 22, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.65, ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true }
        });
      });
    });
  }

  ngOnDestroy(): void {
    if (this.clockTimer !== undefined) window.clearInterval(this.clockTimer);
    this.revealContext?.revert();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled = window.scrollY > 30;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    this.scrollProgress = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
    const sections = ['home','services','ai-solutions','process','engagement','principles','delivery','technology','global','faq','contact'];
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 150 && el.getBoundingClientRect().bottom > 150) {
        this.activeSection = id;
        break;
      }
    }
  }
  updateClocks(): void {
    for (const clock of this.clockCities) {
      clock.time = new Intl.DateTimeFormat('en-IN', { timeZone: clock.zone, hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date());
    }
  }
  get plannerSummary(): string {
    return `Service: ${this.selectedService}\nProject stage: ${this.projectStage}\nPreferred timeline: ${this.timeline}`;
  }
  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    this.menuOpen = false;
  }
  chooseEngagement(model: string): void {
    this.form.message = 'I am interested in discussing a ' + model.toLowerCase() + ' engagement. Please help me understand the next steps.';
    this.form.service = model === 'Maintenance retainer' ? 'Software Maintenance' : 'End-to-End Development & Maintenance';
    this.scrollTo('contact');
  }
  discuss(service: string): void {
    this.form.service = service;
    this.scrollTo('contact');
  }
  sendChat(prompt?: string): void {
    const message = (prompt ?? this.chatInput).trim();
    if (!message) return;
    this.chatMessages = [...this.chatMessages, { from: 'you', text: message }];
    this.chatInput = '';
    const lower = message.toLowerCase();
    let reply = 'A useful first step is to define the users, the main problem to solve and the systems this needs to connect with. Orbyntra can help shape that into a practical delivery plan.';
    if (lower.includes('ai') || lower.includes('bot')) reply = 'An AI solution can combine a clear user experience, a secure integration layer and the right model or knowledge sources. We would start with a focused use case and measurable acceptance criteria.';
    else if (lower.includes('app') || lower.includes('mobile')) reply = 'For an app, we would map the key user journeys, decide on native or cross-platform delivery, then plan the API and release approach.';
    else if (lower.includes('cost') || lower.includes('price')) reply = 'Pricing depends on scope, integrations and delivery expectations. Share a short brief and we can discuss an appropriate proposal—there are no one-size-fits-all prices.';
    this.chatMessages = [...this.chatMessages, { from: 'bot', text: reply }];
  }
  submitContact(): void {
    this.formError = '';
    this.formStatus = '';
    if (!this.form.name.trim() || !this.form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email) || !this.form.message.trim()) {
      this.formError = 'Please enter your name, a valid email address and a short project message.';
      return;
    }
    if (this.form.website.trim()) { this.formStatus = 'Thank you.'; return; }
    const payload = { ...this.form };
    if (!this.company.contactEndpoint) {
      this.formError = 'The enquiry service is not connected yet. Please email us directly at ' + this.company.contactEmail + '.';
      return;
    }
    this.sending = true;
    this.http.post<{ message?: string }>(this.company.contactEndpoint, payload).subscribe({
      next: (response: { message?: string }) => { this.formStatus = response?.message || 'Your enquiry has been sent successfully. We will be in touch soon.'; this.form = { name:'',email:'',company:'',country:'',service:'',budget:'',message:'',website:'' }; this.sending = false; },
      error: () => { this.formError = 'We could not submit the enquiry. Please try again or email us directly.'; this.sending = false; }
    });
  }
}