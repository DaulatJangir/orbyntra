export const COMPANY = {
  name: 'Orbyntra',
  tagline: 'Engineering software and AI for a connected world.',
  headquarters: 'Bengaluru, India',
  contactEmail: 'jangirdaulat20@gmail.com',
  contactEndpoint: window.location.hostname === 'localhost' ? 'http://localhost:8080/api/contact' : '',
  destinations: ['Dubai','Riyadh','London','Frankfurt','Amsterdam','New York','San Francisco','Toronto','São Paulo','Johannesburg','Singapore','Tokyo','Sydney']
} as const;