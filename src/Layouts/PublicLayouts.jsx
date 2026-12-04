import { Outlet } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar/PublicNavbar";
import Footer from "../components/Footer/Footer";

const PublicLayout = () => (
  <div className="d-flex flex-column" style={{ minHeight: "100vh" }}>
    <PublicNavbar />
    <main className="flex-grow-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default PublicLayout;
