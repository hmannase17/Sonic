import Header from "./header";
import Footer from "./footer";
import "../styles/infoPage.css";

export default function InfoPage({ title, children }) {
  return (
    <div className="info-page">
      <Header />

      <main className="info-page-content">
        <h1>{title}</h1>

        <div className="info-page-body">
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
}
