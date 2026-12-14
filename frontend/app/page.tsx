import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <Navbar>
      <section className="welcome-panel" aria-labelledby="welcome-title">
        <h1 id="welcome-title">Hello World!</h1>
      </section>
      <div className="section-grid">
        <section id="about" className="content-card" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <p>About placeholder</p>
        </section>
        <section id="blogs" className="content-card" aria-labelledby="blogs-title">
          <h2 id="blogs-title">Blogs</h2>
          <p>Blogs placeholder</p>
        </section>
      </div>
    </Navbar>
  );
}
