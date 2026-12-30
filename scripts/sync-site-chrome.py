#!/usr/bin/env python3
"""Uskladi navbar i footer sa index na svim HTML stranicama."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SKIP_LINK = """  <a href="#main-content" class="skip-link">Skoči na glavni sadržaj</a>

"""

NAVBAR_OSTALO = """  <!-- ==================== NAVBAR ==================== -->
  <nav class="navbar navbar-dark navbar-expand-lg" role="navigation" aria-label="Glavna navigacija">
    <div class="container site-container">
      <a class="navbar-brand" href="../index.html">
        <img src="../assets/slike/grb-sb.png" alt="Grb Slavonski Brod"> Grad Slavonski Brod
      </a>
      <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav"
        aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ml-auto">
          <li class="nav-item">
            <a class="nav-link" href="../index.html">
              <i class="fa fa-home" aria-hidden="true"></i> Home
            </a>
          </li>
          <li class="nav-item dropdown">
            <button class="btn btn-outline-warning dropdown-toggle" type="button"
              id="dropdownAtrakcije" data-toggle="dropdown"
              aria-haspopup="true" aria-expanded="false">
              Atrakcije
            </button>
            <div class="dropdown-menu" aria-labelledby="dropdownAtrakcije">
              <a class="dropdown-item" href="atrakcije.html">Sve atrakcije</a>
              <div class="dropdown-divider" style="border-top: 1px solid #ffc107;"></div>
              <a class="dropdown-item" href="tvrdava.html">Tvrđava Brod</a>
              <a class="dropdown-item" href="industrijski-park.html">Industrijski park</a>
              <a class="dropdown-item" href="kuca-tambure.html">Kuća Tambure</a>
              <a class="dropdown-item" href="franjevacki-samostan.html">Franjevački samostan</a>
              <a class="dropdown-item" href="kuca-brlicevih.html">Kuća Brlićevih</a>
              <a class="dropdown-item" href="muzej.html">Muzej Brodskog Posavlja</a>
              <a class="dropdown-item" href="korzo.html">Korzo</a>
              <a class="dropdown-item" href="setaliste-pokraj-save.html">Šetalište pokraj Save</a>
            </div>
          </li>
          <li class="nav-item dropdown">
            <button class="btn btn-outline-warning dropdown-toggle" type="button"
              id="dropdownTradicije" data-toggle="dropdown"
              aria-haspopup="true" aria-expanded="false">
              Tradicije
            </button>
            <div class="dropdown-menu" aria-labelledby="dropdownTradicije">
              <a class="dropdown-item" href="tradicija.html">Sve tradicije</a>
              <div class="dropdown-divider" style="border-top: 2px solid #ffc107;"></div>
              <a class="dropdown-item" href="tradicionalne-pjesme.html">Tradicionalne pjesme</a>
              <a class="dropdown-item" href="tradicionalna-kuhinja.html">Tradicionalna kuhinja</a>
              <a class="dropdown-item" href="slavonski-obicaji.html">Slavonski običaji</a>
              <a class="dropdown-item" href="manifestacije.html">Manifestacije</a>
              <a class="dropdown-item" href="narodne-nosnje.html">Narodne nošnje</a>
            </div>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="o-gradu-v2.html">O gradu</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="smjestaj.html">Smještaj</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="kontakt.html">Kontakt</a>
          </li>
        </ul>
      </div>
    </div>
  </nav>
"""

FOOTER_OSTALO = """  <!-- ==================== FOOTER ==================== -->
  <footer class="footer">
    <div class="container site-container">
      <div class="footer-columns">

        <div class="footer-column">
          <h5>Kontakt</h5>
          <ul>
            <li>Slavonski Brod</li>
            <li>Telefon: 099/782-790</li>
            <li>Email: sbturizam@gmail.com</li>
          </ul>
        </div>

        <div class="footer-column">
          <h5>Mediji</h5>
          <div class="footer-icons">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <i class="fa fa-instagram fa-lg" aria-hidden="true"></i>
            </a>
            <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <i class="fa fa-twitter fa-lg" aria-hidden="true"></i>
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <i class="fa fa-facebook-official fa-lg" aria-hidden="true"></i>
            </a>
          </div>
        </div>

        <div class="footer-column">
          <h5>Korisni linkovi</h5>
          <a class="nav-link" href="../index.html">Home</a>
          <a class="nav-link" href="atrakcije.html">Atrakcije</a>
          <a class="nav-link" href="tradicija.html">Tradicije</a>
          <a class="nav-link" href="smjestaj.html">Smještaj</a>
          <a class="nav-link" href="o-gradu-v2.html">O gradu</a>
          <a class="nav-link" href="kontakt.html">Kontakt</a>
        </div>

      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; <span data-current-year></span> Grad Slavonski Brod. Sva prava pridržana.</p>
    </div>
  </footer>
"""

FOOTER_ROOT = """  <!-- ==================== FOOTER ==================== -->
  <footer class="footer">
    <div class="container site-container">
      <div class="footer-columns">

        <div class="footer-column">
          <h5>Kontakt</h5>
          <ul>
            <li>Slavonski Brod</li>
            <li>Telefon: 099/782-790</li>
            <li>Email: sbturizam@gmail.com</li>
          </ul>
        </div>

        <div class="footer-column">
          <h5>Mediji</h5>
          <div class="footer-icons">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <i class="fa fa-instagram fa-lg" aria-hidden="true"></i>
            </a>
            <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <i class="fa fa-twitter fa-lg" aria-hidden="true"></i>
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <i class="fa fa-facebook-official fa-lg" aria-hidden="true"></i>
            </a>
          </div>
        </div>

        <div class="footer-column">
          <h5>Korisni linkovi</h5>
          <a class="nav-link" href="index.html">Home</a>
          <a class="nav-link" href="./stranice/atrakcije.html">Atrakcije</a>
          <a class="nav-link" href="./stranice/tradicija.html">Tradicije</a>
          <a class="nav-link" href="./stranice/smjestaj.html">Smještaj</a>
          <a class="nav-link" href="./stranice/o-gradu-v2.html">O gradu</a>
          <a class="nav-link" href="./stranice/kontakt.html">Kontakt</a>
        </div>

      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; <span data-current-year></span> Grad Slavonski Brod. Sva prava pridržana.</p>
    </div>
  </footer>
"""

SITE_CHROME_LINK_ROOT = '  <link rel="stylesheet" href="./css/site-chrome.css">\n'
SITE_CHROME_LINK_OSTALO = '  <link rel="stylesheet" href="../css/site-chrome.css">\n'

SKIP_RE = re.compile(
    r'\s*<a href="#main-content" class="skip-link">[^<]*</a>\s*',
    re.IGNORECASE,
)
NAV_RE = re.compile(
    r'(?:<!--\s*={3,}\s*NAVBAR\s*={3,}\s*-->\s*)?'
    r'<nav class="navbar navbar-dark navbar-expand-lg"[\s\S]*?</nav>',
    re.IGNORECASE,
)
FOOTER_RE = re.compile(
    r'(?:<!--\s*={3,}\s*FOOTER\s*={3,}\s*-->\s*)?'
    r'<footer class="footer"[\s\S]*?</footer>',
    re.IGNORECASE,
)
STRAY_FOOTER_RE = re.compile(r'\s*</div>\s*</footer>\s*(?=</body>)', re.IGNORECASE)


def ensure_site_chrome_link(text: str, link_line: str) -> str:
    if "site-chrome.css" in text:
        return text
    return re.sub(r"</head>", link_line + "</head>", text, count=1, flags=re.IGNORECASE)


def ensure_site_chrome_script(text: str, script_src: str) -> str:
    script_line = f'  <script src="{script_src}"></script>\n'
    if "site-chrome.js" in text:
        return text
    return re.sub(r"</body>", script_line + "</body>", text, count=1, flags=re.IGNORECASE)


def ensure_site_page_class(text: str) -> str:
    match = re.search(r"<body([^>]*)>", text, flags=re.IGNORECASE)
    if not match:
        return text
    body_attrs = match.group(1)
    class_match = re.search(r'\bclass="([^"]*)"', body_attrs, flags=re.IGNORECASE)
    if class_match:
        classes = class_match.group(1)
        if "site-page" not in classes.split():
            body_attrs = body_attrs[:class_match.start(1)] + classes + " site-page" + body_attrs[class_match.end(1):]
    else:
        body_attrs += ' class="site-page"'
    return text[:match.start()] + "<body" + body_attrs + ">" + text[match.end():]


def process_ostalo(path: Path) -> bool:
    original = path.read_text(encoding="utf-8")
    has_skip_link = SKIP_RE.search(original) is not None
    text = SKIP_RE.sub("\n", original)
    nav_block = (SKIP_LINK if has_skip_link else "") + NAVBAR_OSTALO
    if not NAV_RE.search(text):
        print(f"WARN {path.name}: navbar not found")
        return False
    text, n = NAV_RE.subn(nav_block, text, count=1)
    if n != 1:
        print(f"WARN {path.name}: navbar count {n}")
    text, n = FOOTER_RE.subn(FOOTER_OSTALO, text, count=1)
    if n != 1:
        print(f"WARN {path.name}: footer count {n}")
    text = STRAY_FOOTER_RE.sub("\n", text)
    text = ensure_site_chrome_link(text, SITE_CHROME_LINK_OSTALO)
    text = ensure_site_chrome_script(text, "../js/site-chrome.js")
    text = ensure_site_page_class(text)
    if text != original:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def process_pocetna(path: Path) -> bool:
    original = path.read_text(encoding="utf-8")
    text, n = FOOTER_RE.subn(FOOTER_ROOT, original, count=1)
    if n != 1:
        print(f"WARN {path.name}: footer count {n}")
    text = ensure_site_chrome_link(text, SITE_CHROME_LINK_ROOT)
    text = ensure_site_chrome_script(text, "./js/site-chrome.js")
    text = ensure_site_page_class(text)
    if text != original:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def main() -> None:
    changed = []
    for path in sorted((ROOT / "stranice").glob("*.html")):
        if process_ostalo(path):
            changed.append(path.name)
    pocetna = ROOT / "index.html"
    if process_pocetna(pocetna):
        changed.append(pocetna.name)
    print("Updated:", ", ".join(changed) if changed else "(none)")


if __name__ == "__main__":
    main()
