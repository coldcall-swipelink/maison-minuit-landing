#!/usr/bin/env python3
"""
Démarre Ta Caisse — fabrique le blog.

Lit les articles écrits en texte simple dans blog/articles/*.md et produit :
  - une page par article : blog/<slug>/index.html
  - la liste des articles : blog/index.html
  - blog/articles.json (les derniers articles affichés sur l'accueil)
  - sitemap.xml (plan du site pour Google)

Aucune installation nécessaire : python3 scripts/build_blog.py

Format d'un article (blog/articles/AAAA-MM-JJ-mon-sujet.md) :
---
titre: Batterie à plat : les 5 signes qui ne trompent pas
description: Une phrase de résumé (150 caractères environ) affichée sur Google.
date: 2026-12-05
---
Paragraphe d'introduction…

## Un intertitre
Texte… **gras** possible, liens [texte](https://…).

- une liste
- à puces
"""
import html
import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTICLES = os.path.join(ROOT, "blog", "articles")
OUT = os.path.join(ROOT, "blog")

# Adresse publique du site : à changer le jour où un nom de domaine est acheté.
SITE_URL = "https://demarre-ta-caisse.netlify.app"

MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
        "septembre", "octobre", "novembre", "décembre"]


def read_phone():
    cfg = open(os.path.join(ROOT, "assets", "js", "config.js"), encoding="utf-8").read()
    m = re.search(r'telephone:\s*"([^"]*)"', cfg)
    return m.group(1) if m else ""


def date_fr(d):
    return f"{d.day} {MOIS[d.month - 1]} {d.year}"


def inline(text):
    t = html.escape(text, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+|/[^)\s]*)\)", r'<a href="\2">\1</a>', t)
    return t


def markdown(body):
    out, para, items = [], [], []

    def flush():
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()
        if items:
            out.append("<ul>" + "".join(f"<li>{inline(i)}</li>" for i in items) + "</ul>")
            items.clear()

    for raw in body.splitlines():
        line = raw.strip()
        if not line:
            flush()
        elif line.startswith("### "):
            flush(); out.append(f"<h3>{inline(line[4:])}</h3>")
        elif line.startswith("## "):
            flush(); out.append(f"<h2>{inline(line[3:])}</h2>")
        elif line.startswith(("- ", "* ")):
            if para:
                out.append("<p>" + inline(" ".join(para)) + "</p>"); para.clear()
            items.append(line[2:])
        else:
            if items:
                flush()
            para.append(line)
    flush()
    return "\n".join(out)


def parse(path):
    txt = open(path, encoding="utf-8").read()
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", txt, re.S)
    if not m:
        raise ValueError(f"{os.path.basename(path)} : en-tête --- manquant")
    meta = {}
    for line in m.group(1).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    for k in ("titre", "description", "date"):
        if not meta.get(k):
            raise ValueError(f"{os.path.basename(path)} : champ « {k} » manquant")
    d = date.fromisoformat(meta["date"])
    name = os.path.splitext(os.path.basename(path))[0]
    slug = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", name)
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        raise ValueError(f"{name} : le nom du fichier doit être en minuscules, sans accents, avec des tirets")
    return {"titre": meta["titre"], "description": meta["description"], "date": d,
            "slug": slug, "html": markdown(m.group(2))}


HEAD = """<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="{ogtype}">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{site}/assets/video/intro-paysage-still.jpg">
  <meta name="theme-color" content="#1f1712">
  <meta name="color-scheme" content="dark">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/css/fonts.css">
  <link rel="stylesheet" href="/assets/css/style.css">
{extra}</head>
<body class="blog-page">
  <div class="grain" aria-hidden="true"></div>
  <header class="nav is-scrolled">
    <a class="nav__brand" href="/" aria-label="Démarre Ta Caisse, accueil">
      <svg viewBox="0 0 240 160" aria-hidden="true"><use href="#battery"/></svg>
      <span>Démarre ta caisse</span>
    </a>
    <nav class="nav__links" aria-label="Navigation">
      <a href="/#services">Services</a>
      <a href="/blog/">Conseils</a>
      <a href="/#contact">Contact</a>
    </nav>
    <a class="btn btn--jaune btn--sm nav__call" href="{tel}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-phone"/></svg><span>{phone}</span>
    </a>
  </header>
"""

FOOT = """
  <footer class="footer">
    <svg class="footer__battery" viewBox="0 0 240 160" aria-hidden="true"><use href="#battery"/></svg>
    <p class="footer__name">Démarre ta caisse</p>
    <p class="footer__tag">Dépannage batterie · Diagnostic auto · Région parisienne</p>
    <p class="footer__legal">© {year} Démarre Ta Caisse · <a href="/blog/">Conseils</a></p>
  </footer>
  <a class="callbar is-visible" href="{tel}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-phone"/></svg><span>Appeler · {phone}</span>
  </a>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <g id="battery" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
      <path d="M60 30V16a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v14M146 30V16a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v14" stroke-width="8"/>
      <rect x="14" y="30" width="212" height="120" rx="22" stroke-width="9"/>
      <rect x="32" y="47" width="176" height="86" rx="10" stroke-width="3"/>
      <path d="M131 58 104 96h19l-11 28 32-41h-19l10-25z" fill="currentColor" stroke="none"/>
    </g>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  </defs></svg>
</body>
</html>
"""


def page(title, desc, url, body, ogtype="website", extra=""):
    phone = read_phone()
    tel = "tel:" + re.sub(r"[^\d+]", "", phone) if phone else "/#contact"
    e = lambda s: html.escape(s, quote=True)
    return (HEAD.format(title=e(title), desc=e(desc), url=url, ogtype=ogtype, site=SITE_URL, extra=extra,
                        tel=tel, phone=e(phone or "Appeler"))
            + body + FOOT.format(year=date.today().year, tel=tel, phone=e(phone or "")))


def main():
    os.makedirs(ARTICLES, exist_ok=True)
    posts = []
    for f in sorted(os.listdir(ARTICLES)):
        if f.endswith(".md"):
            posts.append(parse(os.path.join(ARTICLES, f)))
    slugs = [p["slug"] for p in posts]
    dup = {s for s in slugs if slugs.count(s) > 1}
    if dup:
        sys.exit("Deux articles ont le même nom : " + ", ".join(sorted(dup)))
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    phone = read_phone()
    tel = "tel:" + re.sub(r"[^\d+]", "", phone) if phone else "/#contact"

    # nettoyer les pages d'articles supprimés
    for d in os.listdir(OUT):
        full = os.path.join(OUT, d)
        if os.path.isdir(full) and d != "articles" and d not in slugs and os.path.exists(os.path.join(full, "index.html")):
            os.remove(os.path.join(full, "index.html"))
            if not os.listdir(full):
                os.rmdir(full)

    for p in posts:
        url = f"{SITE_URL}/blog/{p['slug']}/"
        ld = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["titre"],
                         "description": p["description"], "datePublished": p["date"].isoformat(),
                         "author": {"@type": "Organization", "name": "Démarre Ta Caisse"}, "mainEntityOfPage": url},
                        ensure_ascii=False)
        body = f"""
  <main class="post">
    <article class="post__wrap">
      <p class="stencil-label"><a href="/blog/">// Conseils</a></p>
      <h1 class="post__title">{html.escape(p['titre'])}</h1>
      <p class="post__date"><time datetime="{p['date'].isoformat()}">{date_fr(p['date'])}</time></p>
      <div class="post__body">
{p['html']}
      </div>
      <aside class="post__cta">
        <p class="post__cta-title">Batterie à plat ou voyant allumé&nbsp;?</p>
        <p>On intervient sur place en région parisienne. Redémarrage au booster et diagnostic auto à 29,99&nbsp;€.</p>
        <a class="btn btn--jaune" href="{tel}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-phone"/></svg><span>Appeler · {html.escape(phone)}</span></a>
      </aside>
      <p class="post__back"><a href="/blog/">← Tous les conseils</a></p>
    </article>
  </main>"""
        os.makedirs(os.path.join(OUT, p["slug"]), exist_ok=True)
        with open(os.path.join(OUT, p["slug"], "index.html"), "w", encoding="utf-8") as fh:
            fh.write(page(f"{p['titre']} — Démarre Ta Caisse", p["description"], url, body, "article",
                          f'  <script type="application/ld+json">{ld}</script>\n'))

    cards = "\n".join(f"""      <li class="post-card">
        <a href="/blog/{p['slug']}/">
          <time datetime="{p['date'].isoformat()}">{date_fr(p['date'])}</time>
          <h2>{html.escape(p['titre'])}</h2>
          <p>{html.escape(p['description'])}</p>
          <span class="post-card__more">Lire le conseil →</span>
        </a>
      </li>""" for p in posts) or '      <li class="post-card post-card--empty"><p>Les premiers conseils arrivent bientôt.</p></li>'
    body = f"""
  <main class="post-list">
    <header class="heading">
      <p class="stencil-label">// Conseils & astuces</p>
      <h1 class="glow-title">Le coin du dépanneur</h1>
      <p class="post-list__lead">Batterie, démarrage, voyants : nos conseils pour comprendre votre voiture et éviter la panne.</p>
    </header>
    <ul class="post-grid">
{cards}
    </ul>
  </main>"""
    with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(page("Conseils batterie et diagnostic auto — Démarre Ta Caisse",
                      "Conseils de dépanneur : batterie à plat, démarrage, voyant moteur, entretien. Démarre Ta Caisse, région parisienne.",
                      f"{SITE_URL}/blog/", body))

    with open(os.path.join(OUT, "articles.json"), "w", encoding="utf-8") as fh:
        json.dump([{"titre": p["titre"], "description": p["description"], "date": p["date"].isoformat(),
                    "date_fr": date_fr(p["date"]), "url": f"/blog/{p['slug']}/"} for p in posts[:6]],
                  fh, ensure_ascii=False, indent=1)

    urls = [(f"{SITE_URL}/", None), (f"{SITE_URL}/blog/", posts[0]["date"] if posts else None)]
    urls += [(f"{SITE_URL}/blog/{p['slug']}/", p["date"]) for p in posts]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, d in urls:
        sm.append(f"  <url><loc>{u}</loc>" + (f"<lastmod>{d.isoformat()}</lastmod>" if d else "") + "</url>")
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(sm) + "\n")

    print(f"Blog fabriqué : {len(posts)} article(s).")


if __name__ == "__main__":
    try:
        main()
    except ValueError as err:
        sys.exit("Erreur : " + str(err))
