import React, { useEffect } from 'react';
import { BrowserRouter, Link, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BookingPage } from './pages/BookingPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactsPage } from './pages/ContactsPage';
import { LandlordsPage } from './pages/LandlordsPage';
import { AccountPage } from './pages/AccountPage';
import { CreateHauseRequestPage } from './pages/CreateHauseRequestPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<BookingPage />} />
            <Route path="/checkout/:id" element={<CheckoutPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/landlords" element={<LandlordsPage />} />
            <Route path="/create-hause" element={<CreateHauseRequestPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route
              path="*"
              element={
                <div className="page py-20 text-center">
                  <h1 className="text-2xl font-bold">Page not found</h1>
                  <Link to="/" className="btn-primary mt-6">Go to listings</Link>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
