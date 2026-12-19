import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const pages = {
  about: {
    title: "About Hop-Inn",
    intro: "Shared auto travel, built for Indian streets.",
    sections: [
      { title: "Our purpose", text: "Hop-Inn brings passengers and local auto drivers together around shared routes and city events. Our aim is to make everyday travel more affordable and help fill empty seats." },
      { title: "Early-stage development", text: "Hop-Inn is being developed and tested. Ride availability depends on participating drivers; coverage across the cities shown on this site is not guaranteed. Native Android and iOS apps are planned, not yet available." },
      { title: "Passengers and drivers", text: "Passengers can request rides and explore events. Drivers have a separate sign-in and registration flow, with a dashboard for routes and ride requests. One account cannot be both a driver and a passenger." },
      { title: "City events", text: "Explore local events before planning your journey. Listings marked as curated demo showtimes are examples, not confirmed schedules; check with the venue before travelling." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "This notice describes how the current Hop-Inn web app uses information.",
    sections: [
      { title: "Information you provide", text: "Hop-Inn stores account and profile details, ride requests and history, and emergency contacts you choose to save in the Lovable Cloud backend. Driver registration also stores vehicle and permit details. Driver and passenger accounts are kept separate." },
      { title: "Sign-in and browser storage", text: "Google sign-in shares account information with our authentication service. Phone verification uses Twilio to deliver verification messages. Sign-in session information is stored in your browser to keep you signed in. The driver dashboard also saves declined request identifiers locally." },
      { title: "Location, maps and safety", text: "With your permission, your device location supports nearby matching, driver tracking and safety alerts. Ride pickup, destination and driver location details may be stored and shared with relevant ride participants. Google Maps receives map and place-search requests. Safety alerts use Twilio to send messages, which may include your location, to the contacts you select. Alerts do not guarantee delivery or emergency assistance." },
      { title: "Ride assistant", text: "Messages you send to the ride assistant are processed through Lovable's AI service to generate replies. Do not enter passwords, payment details or other sensitive information in the chat." },
      { title: "Visitor analytics", text: "Lovable's visitor analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. It records pages visited, where visitors came from, country, browser, operating system and device type, time on page, page speed, errors, and clicks on links and buttons. Detailed data is kept for 90 days and daily summaries for a year." },
      { title: "When analytics records", text: "We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you." },
      { title: "Necessary hosting cookie", text: "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days." },
      { title: "Questions about your information", text: "Contact hello@hopinn.in with questions about your account information or a request to access, correct or delete it. This notice describes the current app and should be reviewed as the service develops." },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: "Please read these terms before using Hop-Inn. The service is in early-stage development and testing.",
    sections: [
      { title: "Using Hop-Inn", text: "Provide accurate account information and use the service lawfully and respectfully. Do not impersonate another person or misuse ride requests, driver details or safety tools." },
      { title: "Separate accounts", text: "An account is either a passenger account or a driver account, never both. Drivers sign in or register through the driver flow and must provide accurate vehicle and permit information." },
      { title: "Rides and fares", text: "Submitting a request does not guarantee a driver or a completed ride. Availability, travel times and fare estimates can change. Confirm the fare and trip arrangements with your driver before travelling." },
      { title: "Events and planned features", text: "Check event details with the venue or organiser. Curated demo showtimes are not confirmed schedules. Cities displayed on the site do not promise service coverage, and planned mobile apps are not yet available." },
      { title: "Safety", text: "Safety alerts depend on connectivity and message delivery and are not a replacement for emergency services. In an emergency in India, call 112. Use your judgement before sharing a ride or personal information." },
      { title: "Questions and changes", text: "Contact hello@hopinn.in with questions about these terms. These early-stage terms should receive legal review before a public service launch; material changes will be reflected on this page." },
    ],
  },
};

const Index = ({ page = "about" }: { page?: keyof typeof pages }) => {
  const content = pages[page];
  const { pathname } = useLocation();
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${content.title} | Hop-Inn`;
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, [content.title, pathname]);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container max-w-3xl px-4 py-12 md:py-16">
        <h1 className="mb-4 text-3xl font-bold md:text-4xl">{content.title}</h1>
        <p className="mb-10 text-lg text-muted-foreground">{content.intro}</p>
        <div className="space-y-8">
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-xl font-semibold">{section.title}</h2>
              <p className="leading-relaxed">{section.text}</p>
              {section.title === "Visitor analytics" && (
                <p className="mt-3 leading-relaxed">Lovable collects this data for us. <a className="underline underline-offset-4" href="https://lovable.dev/privacy">Lovable's privacy policy</a> explains how it handles it.</p>
              )}
            </section>
          ))}
        </div>
        <div className="mt-10 space-y-3 border-t border-border pt-6">
          <p>Contact: <a href="mailto:hello@hopinn.in" className="underline underline-offset-4">hello@hopinn.in</a></p>
          <p>Website: <a href="https://hop-inn-ride-buddy.lovable.app/" className="break-words underline underline-offset-4">hop-inn-ride-buddy.lovable.app</a></p>
          <nav aria-label="Information pages" className="flex flex-wrap gap-x-6 gap-y-3">
            <Link to="/about" aria-current={page === "about" ? "page" : undefined} className="underline underline-offset-4">About</Link>
            <Link to="/privacy" aria-current={page === "privacy" ? "page" : undefined} className="underline underline-offset-4">Privacy Policy</Link>
            <Link to="/terms" aria-current={page === "terms" ? "page" : undefined} className="underline underline-offset-4">Terms of Service</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
