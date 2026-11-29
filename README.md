# Nepal Online School

Public, low-bandwidth learning hub for the Nepal Online School nonprofit ecosystem. The site organizes school, college, exam-preparation, technical/vocational, language, professional and lifelong-learning pathways and connects them to the existing NOS video library.

Live site: https://nepal-online-school1.github.io/nepal-online-school-website/

## Product boundaries

- **Nepal Online School:** the nonprofit open-learning foundation.
- **NOS Academy:** structured practical and career-skill pathways.
- **Nepal Online University:** a long-term vision, not an accredited university unless formal approval is obtained and published.
- **Exam Nepal:** a separate exam platform. NOS links to it for full exams; the learning and examination products remain clearly separated.

## Launch features

- English/Nepali interface toggle and dark mode
- Searchable, filterable catalog with 28 launch pathways
- ECED–Grade 12, higher education, exam, TVET, IT, language and teacher learning
- Direct search into the Nepal Online School video library
- Video library: all 490 public playlists (29,565 videos) from the three channels, searchable and filterable by class, subject and channel (`data/playlists.js`, exported 28 Nov 2026; 39 entries have no direct link and open the channel Playlists tab)
- Five-question micro-assessment with instant feedback and local progress
- Founder section (#founder) summarising Nabin Bhattarai's role, experience, education and certifications, with a link to his full profile
- Story, mission/vision/goals and FAQ sections (English), with photos from the NOS media library
- Privacy, safeguarding, terms/content-policy and correction routes
- Responsive, keyboard-friendly, reduced-motion aware interface
- Lightweight installable web app shell and offline cache
- Sitemap, robots file, 404 page and automated repository checks

## Local verification

No build step or dependency installation is required.

```bash
node tests/site.test.mjs
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Content publishing standard

Every mapped course or playlist should state: title, level, subject, curriculum and version where relevant, language, resource type, instructor/source, review status, rights/licence, last-reviewed date and correction route. Public reach metrics must be refreshed and sourced before publication.

## Research and project material

- [100-platform global benchmark](docs/global-benchmark-100.md)
- [Product architecture, algorithms and roadmap](docs/project-blueprint.md)

## Contact

`info@nepalonlineschool.com` • `+977 984 959 5895`
