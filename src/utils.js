export const createPageUrl = (page, query = '') => {
  const pageMap = {
    'Home': '/',
    'Properties': '/properties',
    'PropertyDetails': '/property',
    'Contact': '/contact',
    'Agents': '/agents',
    'About': '/about',
    'Locations': '/locations',
    'AgentProfile': '/agent-profile',
    'AgentDashboard': '/agent-dashboard',
    'AgentCRM': '/agent-crm',
    'CompareProperties': '/compare',
    'CompareAgents': '/compare-agents',
    'AdminDashboard': '/admin-dashboard',
    'AdminProperties': '/admin-properties',
    'AdminInquiries': '/admin-inquiries',
    'AdminLeads': '/admin-leads',
    'AdminReviews': '/admin-reviews',
    'AdminTestimonials': '/admin-testimonials'
  };
  
  const url = pageMap[page] || `/${page.toLowerCase()}`;
  return query ? `${url}?${query}` : url;
};

export default createPageUrl;
