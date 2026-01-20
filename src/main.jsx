import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import Layout from '@/Layout';
import Home from '@/Pages/Home';
import About from '@/Pages/About';
import Properties from '@/Pages/Properties';
import PropertyDetails from '@/Pages/PropertyDetails';
import Locations from '@/Pages/Locations';
import AgentsList from '@/Pages/AgentsList';
import AgentProfile from '@/Pages/AgentProfile';
import CompareProperties from '@/Pages/CompareProperties';
import CompareAgents from '@/Pages/CompareAgents';
import Contact from '@/Pages/Contact';
import Login from '@/Pages/Login';
import Register from '@/Pages/Register';
import AgentDashboard from '@/Pages/AgentDashboard';
import AdminDashboard from '@/Pages/AdminDashboard';
import AdminProperties from '@/Pages/AdminProperties';
import AdminInquiries from '@/Pages/AdminInquiries';
import AdminLeads from '@/Pages/AdminLeads';
import AdminReviews from '@/Pages/AdminReviews';
import AdminTestimonials from '@/Pages/AdminTestimonials';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout currentPageName="Home"><Home /></Layout>} />
      <Route path="/about" element={<Layout currentPageName="About"><About /></Layout>} />
      <Route path="/properties" element={<Layout currentPageName="Properties"><Properties /></Layout>} />
      <Route path="/property/:id" element={<Layout currentPageName="PropertyDetails"><PropertyDetails /></Layout>} />
      <Route path="/locations" element={<Layout currentPageName="Locations"><Locations /></Layout>} />
      <Route path="/agents" element={<Layout currentPageName="Agents"><AgentsList /></Layout>} />
      <Route path="/agent/:id" element={<Layout currentPageName="AgentProfile"><AgentProfile /></Layout>} />
      <Route path="/compare/properties" element={<Layout currentPageName="Compare Properties"><CompareProperties /></Layout>} />
      <Route path="/compare/agents" element={<Layout currentPageName="Compare Agents"><CompareAgents /></Layout>} />
      <Route path="/contact" element={<Layout currentPageName="Contact"><Contact /></Layout>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/agent-dashboard" element={<Layout currentPageName="AgentDashboard"><AgentDashboard /></Layout>} />
      <Route path="/admin" element={<Layout currentPageName="Admin Dashboard"><AdminDashboard /></Layout>} />
      <Route path="/admin/properties" element={<Layout currentPageName="Admin Properties"><AdminProperties /></Layout>} />
      <Route path="/admin/inquiries" element={<Layout currentPageName="Admin Inquiries"><AdminInquiries /></Layout>} />
      <Route path="/admin/leads" element={<Layout currentPageName="Admin Leads"><AdminLeads /></Layout>} />
      <Route path="/admin/reviews" element={<Layout currentPageName="Admin Reviews"><AdminReviews /></Layout>} />
      <Route path="/admin/testimonials" element={<Layout currentPageName="Admin Testimonials"><AdminTestimonials /></Layout>} />
      {/* Fallback */}
      <Route path="*" element={<Layout currentPageName="Home"><Home /></Layout>} />
    </Routes>
  );
}

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
