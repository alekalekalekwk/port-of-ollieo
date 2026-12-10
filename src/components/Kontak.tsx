import { site } from '@/data/site';

export default function Kontak() {
  return (
    <>
      <section id="kontak" className="kontak" aria-labelledby="kontak-title">
        <div className="postit">
          <p className="hand-note">punya ide atau mau ngajak magang?</p>
          <h2 id="kontak-title" className="pixel-title">
            Kontak
          </h2>
          <p>Project, magang, atau sekadar ngobrolin game. Biasanya gua balas dalam dua hari.</p>
          <a className="btn" href={`mailto:${site.email}`}>
            Kirim email ke {site.email}
          </a>
        </div>
      </section>

      <footer className="foot">
        <svg className="foot-wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 C 200 0, 400 40, 600 18 S 1000 0, 1200 24" />
        </svg>
        <div className="foot-row">
          <div>
            <p className="foot-name">{site.name}</p>
            <p>
              {site.role}, {site.year}
            </p>
          </div>
          <ul className="foot-links">
            {site.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </>
  );
}
